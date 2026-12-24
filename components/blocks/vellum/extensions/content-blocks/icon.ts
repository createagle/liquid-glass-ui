/**
 * Shared primitives for the generic content blocks (card + columns).
 *
 * Icons are stored as an Iconify *name* only (never SVG markup): the editor
 * renders them live via <DynamicIcon>, the static renderer inlines them from
 * the Iconify API (see enhance-icons.ts). Names are validated to a strict
 * `prefix:name` shape so a persisted document can never carry an arbitrary
 * string into the icon pipeline.
 */

import { normalizeColor } from "../../controls/color"

/** Accent colors for a card's icon chip. Closed set keeps styling consistent
 *  and lets Tailwind statically detect every class literal below. */
export const CARD_VARIANT_KEYS = [
  "blue",
  "green",
  "purple",
  "orange",
  "pink",
  "teal",
  "neutral",
] as const

export type CardVariantKey = (typeof CARD_VARIANT_KEYS)[number]

/** Stable hex values used when migrating the legacy variant-only picker to
 * the shared full color picker. */
export const CARD_VARIANT_COLOR: Record<CardVariantKey, string> = {
  blue: "#0A82FF",
  green: "#3FD077",
  purple: "#AB4BDC",
  orange: "#F99100",
  pink: "#F72A70",
  teal: "#4BB3CA",
  neutral: "",
}

export function normalizeCardVariant(value: unknown): CardVariantKey {
  return CARD_VARIANT_KEYS.includes(value as CardVariantKey)
    ? (value as CardVariantKey)
    : "neutral"
}

export function colorForCardVariant(value: unknown): string {
  return CARD_VARIANT_COLOR[normalizeCardVariant(value)]
}

export function normalizeBlockColor(value: unknown): string {
  return normalizeColor(value)
}

export function cardCustomColor(attrs: Record<string, unknown>): string {
  return normalizeBlockColor(attrs.color)
}

export function cardAccentClass(attrs: Record<string, unknown>): string {
  const color = cardCustomColor(attrs)
  return color
    ? "border-border/40 border-s-[3px]"
    : CARD_VARIANT_ACCENT_CLASS[normalizeCardVariant(attrs.variant)]
}

export function cardAccentStyle(attrs: Record<string, unknown>): string {
  const color = cardCustomColor(attrs)
  if (!color) return ""
  return `border-inline-start-color:${color};background-color:color-mix(in oklch, ${color} 4%, transparent)`
}

/** Card accent per variant: a colored left border + faint tint. `neutral` is
 *  a plain card. Written as full literals so Tailwind keeps every class. */
export const CARD_VARIANT_ACCENT_CLASS: Record<CardVariantKey, string> = {
  neutral: "border-border/40",
  blue: "border-border/40 border-s-[3px] border-s-(--vellum-blue) bg-(--vellum-blue)/[0.04]",
  green:
    "border-border/40 border-s-[3px] border-s-(--vellum-green) bg-(--vellum-green)/[0.04]",
  purple:
    "border-border/40 border-s-[3px] border-s-(--vellum-purple) bg-(--vellum-purple)/[0.04]",
  orange:
    "border-border/40 border-s-[3px] border-s-(--vellum-orange) bg-(--vellum-orange)/[0.04]",
  pink: "border-border/40 border-s-[3px] border-s-(--vellum-pink) bg-(--vellum-pink)/[0.04]",
  teal: "border-border/40 border-s-[3px] border-s-(--vellum-teal) bg-(--vellum-teal)/[0.04]",
}

/** Icon-chip classes per variant (tinted background + icon color). Written as
 *  full literals so Tailwind's source scanner keeps them in the build. */
export const CARD_VARIANT_CHIP_CLASS: Record<CardVariantKey, string> = {
  blue: "bg-(--vellum-blue)/10 text-(--vellum-blue)",
  green: "bg-(--vellum-green)/15 text-(--vellum-green)",
  purple: "bg-(--vellum-purple)/10 text-(--vellum-purple)",
  orange: "bg-(--vellum-orange)/10 text-(--vellum-orange)",
  pink: "bg-(--vellum-pink)/10 text-(--vellum-pink)",
  teal: "bg-(--vellum-teal)/10 text-(--vellum-teal)",
  neutral: "bg-foreground/5 text-muted-foreground",
}

/** Solid swatch classes for the variant picker dots. */
export const CARD_VARIANT_DOT_CLASS: Record<CardVariantKey, string> = {
  blue: "bg-(--vellum-blue)",
  green: "bg-(--vellum-green)",
  purple: "bg-(--vellum-purple)",
  orange: "bg-(--vellum-orange)",
  pink: "bg-(--vellum-pink)",
  teal: "bg-(--vellum-teal)",
  neutral: "bg-muted-foreground",
}

/** The columns grid. `.vellum-columns` (styles.css) reads its tracks from
 *  `--vellum-tracks`; the tablet and desktop values are set through Tailwind's
 *  `md:` / `lg:` so they follow the project's own breakpoints. `--vellum-device`
 *  tells the node view which of them is rendered. */
export const COLUMNS_GRID_CLASS =
  "vellum-columns [--vellum-device:mobile] md:[--vellum-device:tablet] md:[--vellum-tracks:var(--tpl-t,repeat(var(--cols-t,2),minmax(0,1fr)))] lg:[--vellum-device:desktop] lg:[--vellum-tracks:var(--tpl-d,repeat(var(--cols-d,3),minmax(0,1fr)))]"

/** Full-section background tint for a Columns container — same accent
 *  palette as Card, but a plain wash (no left border) since it wraps a whole
 *  grid of children rather than framing a single block. `neutral` keeps the
 *  block invisible (bare grid, no bg/padding), matching the original look. */
export const COLUMNS_VARIANT_CLASS: Record<CardVariantKey, string> = {
  neutral: "",
  blue: "rounded-2xl bg-(--vellum-blue)/[0.04] p-4",
  green: "rounded-2xl bg-(--vellum-green)/[0.04] p-4",
  purple: "rounded-2xl bg-(--vellum-purple)/[0.04] p-4",
  orange: "rounded-2xl bg-(--vellum-orange)/[0.04] p-4",
  pink: "rounded-2xl bg-(--vellum-pink)/[0.04] p-4",
  teal: "rounded-2xl bg-(--vellum-teal)/[0.04] p-4",
}

/** Card body wrapper. The card imposes no typography — the user composes it
 *  freely (icon, heading, text, lists…); this only tidies the outer margins so
 *  the first/last child sit flush with the card padding. */
export const CARD_BODY_CLASS =
  "flex flex-1 flex-col gap-2 [&>*:first-child]:!mt-0 [&>*:last-child]:!mb-0"

const ICON_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*:[a-z0-9]+(?:-[a-z0-9]+)*$/
const DEFAULT_ICON = "lucide:sparkles"

/** Inline-icon sizing bounds (px). */
export const ICON_MIN_SIZE = 12
export const ICON_MAX_SIZE = 96
export const ICON_DEFAULT_SIZE = 20

export function normalizeIconSize(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(n)) return ICON_DEFAULT_SIZE
  return Math.min(ICON_MAX_SIZE, Math.max(ICON_MIN_SIZE, Math.round(n)))
}

/**
 * Validates a stored icon color to a value that's safe to drop into a `style`
 * (a hex color, or `""` meaning currentColor). Anything else — including
 * attempts to smuggle extra CSS — collapses to `""`.
 */
export const normalizeIconColor = normalizeColor

/**
 * Normalizes a stored/selected icon name. A bare name (no ":") defaults to the
 * Lucide set, mirroring DynamicIcon; an empty string means "no icon"; anything
 * that isn't a valid `prefix:name` falls back to the default.
 */
export function normalizeIconName(value: unknown): string {
  if (typeof value !== "string") return DEFAULT_ICON
  const trimmed = value.trim().toLowerCase()
  if (!trimmed) return ""
  const full = trimmed.includes(":") ? trimmed : `lucide:${trimmed}`
  return ICON_NAME_PATTERN.test(full) ? full : DEFAULT_ICON
}
