/**
 * Shareable page state (task 0010): keeps the address bar in step with the
 * page (throttled `history.replaceState`, no new history entries) and wires
 * the "copy link" button with its status line.
 */

import {
  copyText,
  createThrottledWriter,
  replaceSearch,
  type ClipboardLike,
  type ThrottledWriter,
} from "../../lib/urlSync";

/** At most one address-bar update per this many milliseconds. */
const URL_WRITE_DELAY_MS = 400;
/** The "copied" note disappears after this long. */
const STATUS_CLEAR_MS = 4000;

/** Rewrites the address bar to `search()` after state changes (call `schedule()`). */
export function createUrlSync(search: () => string): ThrottledWriter {
  return createThrottledWriter(() => replaceSearch(window, search()), URL_WRITE_DELAY_MS, window);
}

export interface ShareLinkText {
  copied: string;
  /** Shown when the browser does not allow copying; the address bar has the link. */
  failed: string;
}

/**
 * On click, put the page's link with the query `search()` into the address
 * bar and copy it; report the result in `status` (a `role="status"` region).
 */
export function wireShareLink(
  button: HTMLButtonElement,
  status: HTMLElement,
  search: () => string,
  text: ShareLinkText,
): void {
  let clearTimer: number | undefined;
  button.addEventListener("click", () => {
    const query = search();
    // The address bar shows the same link, for the fallback message.
    replaceSearch(window, query);
    const href = new URL(`${location.pathname}${query}${location.hash}`, location.href).href;
    // Undefined outside secure contexts, although the DOM types say otherwise.
    const clipboard: ClipboardLike | undefined = navigator.clipboard;
    void copyText(href, clipboard).then((ok) => {
      window.clearTimeout(clearTimer);
      status.textContent = ok ? text.copied : text.failed;
      if (ok) clearTimer = window.setTimeout(() => (status.textContent = ""), STATUS_CLEAR_MS);
    });
  });
}
