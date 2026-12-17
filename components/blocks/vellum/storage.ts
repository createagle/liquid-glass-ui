/**
 * File storage contract shared by the editor and the reader.
 *
 * The document only ever stores the durable `value` returned by `upload`
 * (a storage key, or a plain URL). Display URLs — often short-lived signed
 * links — come from `resolve` at render time and are never written back.
 */
/** Node that owns the file a storage callback is about. */
export type StorageNodeType = "image" | "file" | "excalidraw" | "drawio" | "mindMap"

/** Passed to every adapter callback so storage can be split per node type. */
export interface StorageContext {
  /**
   * The node the file belongs to. Diagram nodes upload one JSON file with
   * the whole diagram (`{ type, data, svg }`); a pasted link to a file
   * becomes a `file` node when saved.
   */
  nodeType: StorageNodeType
}

export interface FileUploadOptions extends StorageContext {
  onProgress?: (percent: number) => void
  signal?: AbortSignal
}

export interface FileUploadResult {
  /** Durable value saved in the document (storage key or URL). */
  value: string
  /** Temporary display URL for the freshly uploaded file. */
  url: string
}

export interface FileResolveOptions extends StorageContext {
  signal?: AbortSignal
}

export interface FileFetchRemoteOptions extends StorageContext {
  signal: AbortSignal
}

export interface FileStorageAdapter {
  upload: (file: File, options: FileUploadOptions) => Promise<FileUploadResult>
  /** Turns a durable value into a display URL. */
  resolve: (value: string, options: FileResolveOptions) => Promise<string>
  /**
   * Checks a file before upload. Return an error message to reject it
   * (e.g. size or type limits); return nothing to accept.
   */
  validate?: (file: File, context: StorageContext) => string | null | undefined
  /**
   * Downloads an external file for re-hosting when the browser cannot read it
   * directly (no CORS headers). Typically calls your own server-side proxy.
   * Without it, such files keep their original links.
   */
  fetchRemote?: (url: string, options: FileFetchRemoteOptions) => Promise<Blob>
  /**
   * URLs that already belong to your storage (e.g. a public bucket domain),
   * so they are not offered for re-hosting. Same-origin URLs always count.
   */
  isOwnUrl?: (url: URL, context: StorageContext) => boolean
}

/**
 * Throw from any adapter callback (`upload`, `resolve`, `fetchRemote`) to show
 * `message` to the user as-is — e.g. "You don't have permission to view this
 * file". Any other error shows the editor's own localized text, so network
 * and SDK internals never reach the UI. A string returned from `validate` is
 * shown as-is too.
 */
export class VellumStorageError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = "VellumStorageError"
  }
}

/** The text to show for a storage failure, or `undefined` to use the built-in one. */
export function storageErrorMessage(error: unknown): string | undefined {
  return error instanceof VellumStorageError && error.message ? error.message : undefined
}

/** Values that can be displayed as-is, without asking the adapter. */
export function isDirectUrl(value: string): boolean {
  return /^(https?:\/\/|blob:|data:image\/|\/(?!\/))/i.test(value)
}
