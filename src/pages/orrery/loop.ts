/**
 * Animation loop of the 3D page (task 0025, shared design decision 6):
 * `requestAnimationFrame` while something moves (time plays, the camera flies
 * to a preset, a drag or its inertia turns the view – task 0028), nothing
 * otherwise, while the tab is hidden or the figure is scrolled out of view. A resumed loop starts with a
 * zero step, so simulated time does not jump.
 */
export interface Loop {
  /** Re-check whether the loop should run (call after play / pause, camera input). */
  wake(): void;
}

/**
 * `step(dtMs)` is called once per frame while `shouldRun()` is true and the
 * canvas is visible; it advances and draws the scene.
 */
export function startLoop(
  canvas: HTMLCanvasElement,
  shouldRun: () => boolean,
  step: (dtRealMs: number) => void,
): Loop {
  let onScreen = true;
  let frame = 0;
  let last: number | null = null;

  const tick = (now: number): void => {
    frame = 0;
    if (!running()) {
      last = null;
      return;
    }
    step(last === null ? 0 : now - last);
    last = now;
    frame = requestAnimationFrame(tick);
  };
  const running = (): boolean => shouldRun() && onScreen && !document.hidden;
  const wake = (): void => {
    if (running() && frame === 0) frame = requestAnimationFrame(tick);
  };

  document.addEventListener("visibilitychange", wake);
  new IntersectionObserver((entries) => {
    onScreen = entries.some((e) => e.isIntersecting);
    wake();
  }).observe(canvas);
  wake();
  return { wake };
}
