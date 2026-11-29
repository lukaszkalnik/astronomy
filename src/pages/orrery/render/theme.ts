/**
 * Colours of the 3D scene. The CSS custom properties in ../style.css are the
 * single source of truth; this reads them once at start-up (as on the sunset page).
 */
const TOKENS = {
  background: "--scene-bg",
  sun: "--scene-sun",
  sunGlow: "--scene-sun-glow",
  moon: "--scene-moon",
  earthAxis: "--scene-earth-axis",
  earthOrbit: "--scene-earth-orbit",
  moonOrbit: "--scene-moon-orbit",
} as const;

export type SceneTheme = Readonly<Record<keyof typeof TOKENS, string>>;

export function readSceneTheme(root: Element = document.documentElement): SceneTheme {
  const style = getComputedStyle(root);
  const entries = Object.entries(TOKENS).map(([key, prop]) => {
    const value = style.getPropertyValue(prop).trim();
    if (!value) throw new Error(`CSS custom property ${prop} is not set`);
    return [key, value];
  });
  return Object.fromEntries(entries) as SceneTheme;
}
