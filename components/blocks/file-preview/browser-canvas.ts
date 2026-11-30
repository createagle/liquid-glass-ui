/**
 * Stand-in for `@napi-rs/canvas`, which pdfjs-dist installs as an optional
 * dependency: emf-converter (EMF / WMF drawings) imports it as a Node-only
 * fallback, and its native addon breaks browser bundles. The preview always
 * uses the browser's Canvas / OffscreenCanvas. Alias it in `next.config`:
 *
 *   turbopack: { resolveAlias: { "@napi-rs/canvas": "./components/blocks/file-preview/browser-canvas.ts" } }
 */
export function createCanvas(): never {
  throw new Error("Native canvas is unavailable; file previews use the browser Canvas")
}
