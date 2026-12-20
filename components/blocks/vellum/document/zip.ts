/**
 * Minimal zero-dependency STORE (uncompressed) PKZIP builder used when
 * exporting HTML or Markdown alongside local image attachments. PNG assets are
 * already compressed, so STORE keeps archives fast and standard across every
 * browser and OS archive utility.
 */

export interface ZipEntry {
  /** Forward-slash relative path inside the archive (e.g. "assets/mindmap-1.png"). */
  path: string
  data: Uint8Array | string
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[i] = c >>> 0
  }
  return table
})()

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function toDosTimeDate(date: Date): { time: number; date: number } {
  const year = Math.max(1980, date.getFullYear())
  const time =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f)
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f)
  return { time, date: dosDate }
}

export function createZipBlob(entries: readonly ZipEntry[]): Blob {
  const encoder = new TextEncoder()
  const now = toDosTimeDate(new Date())
  const parts: Uint8Array<ArrayBuffer>[] = []
  const central: Uint8Array<ArrayBuffer>[] = []
  let offset = 0

  for (const entry of entries) {
    const cleanPath = entry.path.replace(/^\/+/, "").replace(/\\/g, "/")
    const nameBytes = encoder.encode(cleanPath)
    const raw =
      typeof entry.data === "string" ? encoder.encode(entry.data) : entry.data
    const dataBytes = new Uint8Array(raw.byteLength)
    dataBytes.set(raw)
    const checksum = crc32(dataBytes)

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length)
    const lv = new DataView(localHeader.buffer)
    lv.setUint32(0, 0x04034b50, true) // signature
    lv.setUint16(4, 20, true) // version needed (2.0)
    lv.setUint16(6, 0x0800, true) // UTF-8 filename flag
    lv.setUint16(8, 0, true) // compression method: STORE
    lv.setUint16(10, now.time, true)
    lv.setUint16(12, now.date, true)
    lv.setUint32(14, checksum, true)
    lv.setUint32(18, dataBytes.length, true)
    lv.setUint32(22, dataBytes.length, true)
    lv.setUint16(26, nameBytes.length, true)
    lv.setUint16(28, 0, true)
    localHeader.set(nameBytes, 30)

    parts.push(localHeader, dataBytes)

    // Central directory header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length)
    const cv = new DataView(centralHeader.buffer)
    cv.setUint32(0, 0x02014b50, true) // signature
    cv.setUint16(4, 20, true) // version made by
    cv.setUint16(6, 20, true) // version needed
    cv.setUint16(8, 0x0800, true) // UTF-8 filename flag
    cv.setUint16(10, 0, true) // STORE
    cv.setUint16(12, now.time, true)
    cv.setUint16(14, now.date, true)
    cv.setUint32(16, checksum, true)
    cv.setUint32(20, dataBytes.length, true)
    cv.setUint32(24, dataBytes.length, true)
    cv.setUint16(28, nameBytes.length, true)
    cv.setUint16(30, 0, true)
    cv.setUint16(32, 0, true)
    cv.setUint16(34, 0, true)
    cv.setUint16(36, 0, true)
    cv.setUint32(38, 0, true)
    cv.setUint32(42, offset, true)
    centralHeader.set(nameBytes, 46)
    central.push(centralHeader)

    offset += localHeader.length + dataBytes.length
  }

  let centralSize = 0
  for (const header of central) {
    parts.push(header)
    centralSize += header.length
  }

  // End of central directory record (22 bytes)
  const eocd = new Uint8Array(22)
  const ev = new DataView(eocd.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(4, 0, true)
  ev.setUint16(6, 0, true)
  ev.setUint16(8, entries.length, true)
  ev.setUint16(10, entries.length, true)
  ev.setUint32(12, centralSize, true)
  ev.setUint32(16, offset, true)
  ev.setUint16(20, 0, true)
  parts.push(eocd)

  return new Blob(parts, { type: "application/zip" })
}

async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("DEFLATE decompression is not supported in this browser")
  }
  const bytes = new Uint8Array(compressed.byteLength)
  bytes.set(compressed)
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"))
  const buffer = await new Response(stream).arrayBuffer()
  return new Uint8Array(buffer)
}

/**
 * Read a standard PKZIP archive (supports STORE method 0 and DEFLATE method 8
 * via native `DecompressionStream`). Skips directory entries and macOS
 * `__MACOSX/` metadata.
 */
export async function readZipBlob(
  blob: Blob | ArrayBuffer | Uint8Array,
): Promise<Map<string, Uint8Array>> {
  const bytes =
    blob instanceof Uint8Array
      ? blob
      : blob instanceof ArrayBuffer
        ? new Uint8Array(blob)
        : new Uint8Array(await blob.arrayBuffer())
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)

  // Scan backwards for End of Central Directory record (0x06054b50).
  const minOffset = Math.max(0, bytes.byteLength - 65557)
  let eocdOffset = -1
  for (let i = bytes.byteLength - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i
      break
    }
  }
  if (eocdOffset < 0) {
    throw new Error("Invalid ZIP archive: missing end-of-central-directory")
  }

  const entryCount = view.getUint16(eocdOffset + 10, true)
  const centralOffset = view.getUint32(eocdOffset + 16, true)
  const decoder = new TextDecoder()
  const files = new Map<string, Uint8Array>()

  let pos = centralOffset
  for (let idx = 0; idx < entryCount; idx++) {
    if (pos + 46 > bytes.byteLength || view.getUint32(pos, true) !== 0x02014b50) {
      break
    }
    const method = view.getUint16(pos + 10, true)
    const compressedSize = view.getUint32(pos + 20, true)
    const nameLen = view.getUint16(pos + 28, true)
    const extraLen = view.getUint16(pos + 30, true)
    const commentLen = view.getUint16(pos + 32, true)
    const localOffset = view.getUint32(pos + 42, true)
    const rawName = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen))
    pos += 46 + nameLen + extraLen + commentLen

    const cleanName = rawName.replace(/\\/g, "/").replace(/^\/+/, "")
    if (
      !cleanName ||
      cleanName.endsWith("/") ||
      cleanName.startsWith("__MACOSX/") ||
      cleanName.split("/").some((part) => part === ".." || part.startsWith("._"))
    ) {
      continue
    }

    if (
      localOffset + 30 > bytes.byteLength ||
      view.getUint32(localOffset, true) !== 0x04034b50
    ) {
      continue
    }
    const localNameLen = view.getUint16(localOffset + 26, true)
    const localExtraLen = view.getUint16(localOffset + 28, true)
    const dataStart = localOffset + 30 + localNameLen + localExtraLen
    const dataEnd = dataStart + compressedSize
    if (dataEnd > bytes.byteLength) continue

    const slice = bytes.subarray(dataStart, dataEnd)
    if (method === 0) {
      files.set(cleanName, slice.slice())
    } else if (method === 8) {
      files.set(cleanName, await inflateRaw(slice))
    }
  }

  return files
}
