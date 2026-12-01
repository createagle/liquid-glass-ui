/**
 * Color validation shared by anything in the editor that persists an
 * arbitrary CSS color into a `style` attribute — inline icons, selected-text
 * color, selected-text background. Mirrors the hex format accepted by the
 * shared `ColorPicker` UI (`@/components/ui/color-picker`); anything else
 * collapses to `""`, so a persisted document can never inject unexpected
 * `style` rules.
 */
const HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i

export function normalizeColor(value: unknown): string {
  if (typeof value !== "string") return ""
  const trimmed = value.trim()
  if (!trimmed) return ""
  return HEX_COLOR_PATTERN.test(trimmed) ? trimmed.toLowerCase() : ""
}
