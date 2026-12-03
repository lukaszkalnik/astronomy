import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { i18nPages, pageInputs } from "./build/i18nPages.ts";

const root = fileURLToPath(new URL(".", import.meta.url));

/**
 * Public base path of the site. Local dev and preview use "/"; the GitHub Pages
 * deploy (.github/workflows/deploy.yml) builds with BASE_PATH=/astronomy/.
 */
const base = process.env["BASE_PATH"] ?? "/";

/**
 * The pages carry a strict CSP `<meta>` (no inline scripts or styles). The dev
 * server injects imported CSS as `<style>` elements for hot reload, so in dev
 * only, `style-src` also allows inline styles. Production builds keep the
 * policy exactly as written in the HTML.
 */
function relaxCspInDev(): Plugin {
  return {
    name: "relax-csp-in-dev",
    apply: "serve",
    transformIndexHtml(html) {
      return html.replace("style-src 'self'", "style-src 'self' 'unsafe-inline'");
    },
  };
}

export default defineConfig({
  base,
  // Localized pages are generated from src/pages/*/page.html (task 0014).
  plugins: [i18nPages(root), relaxCspInDev()],
  build: {
    // The 3D page (the start page /{lang}/, task 0044) loads three.js: ~540 kB minified, ~135 kB
    // gzip, by that page only (task 0025). It is its own chunk (task 0030), so
    // the page's code (~65 kB) can change without a new download of three.js;
    // the limit is the performance budget of that chunk (task 0030 notes). The
    // other pages stay far below Vite's default 500 kB warning.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: (id) => (id.includes("/node_modules/three/") ? "three" : undefined),
      },
      // index.html (language choice), 404.html (served by GitHub Pages for
      // every missing path) and /{lang}/index.html (3D model),
      // /{lang}/moon-path.html, /{lang}/sunset.html, /{lang}/privacy.html.
      input: pageInputs(root),
    },
  },
});
