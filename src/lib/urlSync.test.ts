import { describe, expect, it, vi } from "vitest";
import {
  copyText,
  createThrottledWriter,
  replaceSearch,
  type Timers,
  type UrlWindow,
} from "./urlSync";

function fakeWindow(search: string): UrlWindow & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    location: { pathname: "/de/", search, hash: "#x" },
    history: {
      replaceState(_data, _unused, url) {
        calls.push(url ?? "");
      },
    },
  };
}

function fakeTimers(): Timers & { run(): void; count(): number } {
  let next = 1;
  const pending = new Map<number, () => void>();
  return {
    setTimeout(fn) {
      const id = next++;
      pending.set(id, fn);
      return id;
    },
    clearTimeout(id) {
      pending.delete(id);
    },
    run() {
      const fns = [...pending.values()];
      pending.clear();
      for (const fn of fns) fn();
    },
    count: () => pending.size,
  };
}

describe("replaceSearch", () => {
  it("keeps path and hash and skips unchanged queries", () => {
    const win = fakeWindow("?lat=1");
    replaceSearch(win, "?lat=1");
    expect(win.calls).toEqual([]);
    replaceSearch(win, "?lat=2");
    expect(win.calls).toEqual(["/de/?lat=2#x"]);
    replaceSearch(win, "");
    expect(win.calls).toEqual(["/de/?lat=2#x", "/de/#x"]);
  });
});

describe("createThrottledWriter", () => {
  it("writes once per period however often it is scheduled", () => {
    const timers = fakeTimers();
    const write = vi.fn();
    const w = createThrottledWriter(write, 400, timers);
    w.schedule();
    w.schedule();
    w.schedule();
    expect(timers.count()).toBe(1);
    expect(write).not.toHaveBeenCalled();
    timers.run();
    expect(write).toHaveBeenCalledTimes(1);
    w.schedule();
    timers.run();
    expect(write).toHaveBeenCalledTimes(2);
  });

  it("flush writes at once and cancels the pending write", () => {
    const timers = fakeTimers();
    const write = vi.fn();
    const w = createThrottledWriter(write, 400, timers);
    w.schedule();
    w.flush();
    expect(write).toHaveBeenCalledTimes(1);
    expect(timers.count()).toBe(0);
    w.flush();
    expect(write).toHaveBeenCalledTimes(2);
  });
});

describe("copyText", () => {
  it("reports success, refusal and a missing Clipboard API", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    expect(await copyText("x", { writeText })).toBe(true);
    expect(writeText).toHaveBeenCalledWith("x");
    expect(await copyText("x", { writeText: () => Promise.reject(new Error("denied")) })).toBe(
      false,
    );
    expect(await copyText("x", undefined)).toBe(false);
  });
});
