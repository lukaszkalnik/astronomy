/**
 * Keeping the address bar in step with the page state (task 0010) and
 * copying the link. Browser objects are passed in, so the logic is testable
 * without a DOM.
 */

/** The parts of `window` the URL sync needs. */
export interface UrlWindow {
  location: { pathname: string; search: string; hash: string };
  history: { replaceState(data: unknown, unused: string, url?: string): void };
}

/** Replace the query string without a new history entry; no-op if it is unchanged. */
export function replaceSearch(win: UrlWindow, search: string): void {
  if (win.location.search === search) return;
  win.history.replaceState(null, "", `${win.location.pathname}${search}${win.location.hash}`);
}

export interface Timers {
  setTimeout(fn: () => void, ms: number): number;
  clearTimeout(id: number): void;
}

export interface ThrottledWriter {
  /** Write within `delayMs` (at most one write per `delayMs`, however often it is called). */
  schedule(): void;
  /** Write now and cancel a pending write. */
  flush(): void;
}

/**
 * Calls `write` at most once per `delayMs`: the first `schedule()` starts a
 * timer, later calls until it fires change nothing (so "play" running every
 * 160 ms still updates the URL, but not on every frame – no history spam,
 * since `replaceState` is used anyway).
 */
export function createThrottledWriter(
  write: () => void,
  delayMs: number,
  timers: Timers,
): ThrottledWriter {
  let pending: number | null = null;
  return {
    schedule() {
      if (pending !== null) return;
      pending = timers.setTimeout(() => {
        pending = null;
        write();
      }, delayMs);
    },
    flush() {
      if (pending !== null) timers.clearTimeout(pending);
      pending = null;
      write();
    },
  };
}

/** Minimal clipboard interface (`navigator.clipboard`). */
export interface ClipboardLike {
  writeText(text: string): Promise<void>;
}

/**
 * Copy `text`; false when there is no Clipboard API (insecure context, old
 * browser) or the browser refused. The caller then points to the address bar.
 */
export async function copyText(
  text: string,
  clipboard: ClipboardLike | undefined,
): Promise<boolean> {
  if (!clipboard) return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
