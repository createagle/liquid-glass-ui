/**
 * Every format family of the open-file-viewer core, in registration order.
 * Kept free of runtime imports so the light entry can reference the names
 * without pulling the viewer into the page bundle.
 */
export const FILE_PREVIEW_PLUGIN_NAMES = [
  "image",
  "video",
  "audio",
  "pdf",
  "office",
  "ofd",
  "epub",
  "xps",
  "archive",
  "email",
  "drawing",
  "xmind",
  "cad",
  "model3d",
  "gis",
  "asset",
  "text",
  "fallback",
] as const

export type FilePreviewPluginName = (typeof FILE_PREVIEW_PLUGIN_NAMES)[number]

/** Where the CAD plugin loads LibreDWG (WASM + worker) from. */
export interface FilePreviewCadAssets {
  wasmBaseUrl: string
  workerModuleUrl: string
}

export const FILE_PREVIEW_DEFAULT_CAD_ASSETS: FilePreviewCadAssets = {
  wasmBaseUrl: "https://cdn.jsdelivr.net/npm/@mlightcad/libredwg-web@0.7.4/wasm",
  workerModuleUrl:
    "https://cdn.jsdelivr.net/npm/@mlightcad/libredwg-web@0.7.4/dist/libredwg-web.js",
}
