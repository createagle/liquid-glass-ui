import {
  archivePlugin,
  assetPlugin,
  audioPlugin,
  cadPlugin,
  drawingPlugin,
  emailPlugin,
  epubPlugin,
  fallbackPlugin,
  gisPlugin,
  imagePlugin,
  model3dPlugin,
  ofdPlugin,
  officePlugin,
  pdfPlugin,
  textPlugin,
  videoPlugin,
  xmindPlugin,
  xpsPlugin,
  type PreviewPlugin,
} from "@open-file-viewer/core"

import {
  FILE_PREVIEW_DEFAULT_CAD_ASSETS,
  type FilePreviewCadAssets,
  type FilePreviewPluginName,
} from "./plugin-names"

const pdf = {
  useFetchData: false,
  disableRange: false,
  disableStream: false,
} satisfies NonNullable<Parameters<typeof pdfPlugin>[0]>

export interface CreateFilePreviewPluginsOptions {
  /** Format families to leave out (they fall back to the download card). */
  exclude?: readonly FilePreviewPluginName[]
  /** LibreDWG assets for the CAD plugin; defaults to jsDelivr. */
  cadAssets?: FilePreviewCadAssets
}

/**
 * The full plugin registry, one instance per format family. Order matters:
 * structured formats must run before `text`, since several share JSON / XML
 * MIME types, and `fallback` must stay last.
 *
 * Every heavy library (pdf.js, three, xlsx, mermaid, leaflet, hls.js, the CAD
 * viewer…) is a dynamic `import()` inside its plugin, so it is downloaded only
 * when a file of that format is actually opened.
 */
export function createFilePreviewPlugins({
  exclude = [],
  cadAssets = FILE_PREVIEW_DEFAULT_CAD_ASSETS,
}: CreateFilePreviewPluginsOptions = {}): PreviewPlugin[] {
  const factories: Record<FilePreviewPluginName, () => PreviewPlugin> = {
    image: () => imagePlugin(),
    video: () => videoPlugin(),
    audio: () => audioPlugin(),
    pdf: () => pdfPlugin(pdf),
    office: () => officePlugin({ pdf }),
    ofd: () => ofdPlugin(),
    epub: () => epubPlugin(),
    xps: () => xpsPlugin(),
    archive: () => archivePlugin(),
    email: () => emailPlugin(),
    drawing: () => drawingPlugin(),
    xmind: () => xmindPlugin(),
    cad: () =>
      cadPlugin({
        libreDwg: {
          wasmBaseUrl: cadAssets.wasmBaseUrl,
          workerModuleUrl: cadAssets.workerModuleUrl,
          workerTimeoutMs: 120_000,
        },
      }),
    model3d: () => model3dPlugin(),
    gis: () => gisPlugin(),
    asset: () => assetPlugin(),
    text: () => textPlugin(),
    fallback: () => fallbackPlugin(),
  }
  return (Object.keys(factories) as FilePreviewPluginName[])
    .filter((name) => !exclude.includes(name))
    .map((name) => factories[name]())
}
