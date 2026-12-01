/**
 * Normalize an embed aspect ratio before it reaches inline CSS. Embed attrs
 * can come from imported documents, so never copy an arbitrary string into a
 * style declaration.
 */
export function normalizeEmbedAspectRatio(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null

  const raw = String(value).trim()
  if (!raw) return null

  const parts = raw.split(/[/:]/).map((part) => Number(part.trim()))
  const ratio =
    parts.length === 2
      ? parts[0] / parts[1]
      : parts.length === 1
        ? parts[0]
        : Number.NaN

  // Keep the accepted range broad enough for portrait videos and common
  // widescreen embeds, while rejecting zero, negative, and unreasonable data.
  if (!Number.isFinite(ratio) || ratio < 0.2 || ratio > 5) return null
  return String(Number(ratio.toFixed(4)))
}
