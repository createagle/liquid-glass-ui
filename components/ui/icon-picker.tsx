"use client"

import * as React from "react"
import { Icon } from "@iconify/react"
import { cn } from "cn"
import { ChevronsUpDownIcon, SearchIcon, XIcon } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { useIsMobile } from "@/hooks/use-mobile"
import { LIQUID_PRESS_SCALE, LIQUID_SPRINGS } from "@/lib/liquid-motion"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { useLiquidGlassLocales } from "@/components/ui/liquid-glass-provider"
import {
  LiquidSurfaceBackdrop,
  useInheritedGlass,
  useOverGlass,
} from "@/components/ui/liquid-surface"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  usePopoverIsMobile,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  selectTriggerVariants,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"

/* -------------------------------------------------------------------------- */
/*                                 DynamicIcon                                */
/* -------------------------------------------------------------------------- */

type IconifyProps = React.ComponentProps<typeof Icon>

export interface DynamicIconProps extends Omit<IconifyProps, "icon"> {
  /**
   * Icon name. Without a prefix it is a Lucide icon — `"book-open"` and the
   * lucide-react component name `"BookOpen"` both become `"lucide:book-open"`;
   * other sets use the full name, e.g. `"mdi:home"` or `"sf-symbols:…"`-style
   * Iconify ids.
   */
  name: string
}

/** `LayoutDashboard` → `layout-dashboard`: Iconify only knows kebab-case names. */
function toKebabCase(name: string) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase()
}

/** Iconify id for a `DynamicIcon` name (bare names are Lucide icons). */
function toIconifyId(name: string) {
  return name.includes(":") ? name : `lucide:${toKebabCase(name)}`
}

/**
 * Renders any Iconify icon by name. Its SVG data is fetched from the Iconify
 * API the first time it is needed and cached, so names stored in a database
 * render without bundling whole icon sets.
 */
function DynamicIcon({ name, ...props }: DynamicIconProps) {
  return (
    <Icon
      icon={toIconifyId(name)}
      {...props}
      // An SVG placeholder keeps the caller's icon sizing rules, so labels don't jump while loading.
      fallback={
        props.fallback ?? (
          <svg
            aria-hidden="true"
            data-slot="skeleton"
            width={props.width ?? props.height ?? "1em"}
            height={props.height ?? props.width ?? "1em"}
            className={cn(
              "shrink-0 animate-pulse rounded-[4px] bg-black/[0.08] motion-reduce:animate-none dark:bg-white/[0.12]",
              props.className
            )}
            style={{
              ...(props.inline ? { verticalAlign: "-0.125em" } : {}),
              ...props.style,
            }}
          />
        )
      }
    />
  )
}

/* -------------------------------------------------------------------------- */
/*                               Iconify fetching                             */
/* -------------------------------------------------------------------------- */

const ICONIFY_API = "https://api.iconify.design"
const ALL_COLLECTIONS = "all"
// The Iconify search endpoint returns at most 999 results.
const SEARCH_LIMIT = 999

interface IconCollection {
  prefix: string
  name: string
  category: string
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Iconify ${response.status}`)
  return (await response.json()) as T
}

async function fetchCollections(): Promise<IconCollection[]> {
  const data = await fetchJson<
    Record<string, { name: string; category?: string }>
  >(`${ICONIFY_API}/collections`)
  return Object.entries(data).map(([prefix, meta]) => ({
    prefix,
    name: meta.name,
    category: meta.category ?? "Other",
  }))
}

/** Searches when there is a keyword, otherwise lists the whole set. Returns full names like `mdi:home`. */
async function fetchIcons(query: string, prefix: string): Promise<string[]> {
  if (query) {
    const params = new URLSearchParams({ query, limit: String(SEARCH_LIMIT) })
    if (prefix !== ALL_COLLECTIONS) params.set("prefix", prefix)
    return (
      await fetchJson<{ icons: string[] }>(`${ICONIFY_API}/search?${params}`)
    ).icons
  }
  const data = await fetchJson<{
    uncategorized?: string[]
    categories?: Record<string, string[]>
  }>(`${ICONIFY_API}/collection?prefix=${encodeURIComponent(prefix)}`)
  const names = new Set([
    ...(data.uncategorized ?? []),
    ...Object.values(data.categories ?? {}).flat(),
  ])
  return [...names].map((name) => `${prefix}:${name}`)
}

/** Requests shared by every picker on the page; failed ones are dropped so Retry refetches. */
const requestCache = new Map<string, Promise<unknown>>()

function cachedRequest<T>(key: string, load: () => Promise<T>) {
  let request = requestCache.get(key) as Promise<T> | undefined
  if (!request) {
    request = load().catch((error: unknown) => {
      requestCache.delete(key)
      throw error
    })
    requestCache.set(key, request)
  }
  return request
}

/**
 * Minimal async state for one cache key. While a new key loads, the previous
 * data stays on screen (no flash back to the skeleton on every keystroke).
 */
function useIconifyRequest<T>(key: string | null, load: () => Promise<T>) {
  const [state, setState] = React.useState<{
    key: string | null
    data?: T
    error?: unknown
    loading: boolean
  }>({ key: null, loading: false })
  const [attempt, setAttempt] = React.useState(0)
  const loadRef = React.useRef(load)
  loadRef.current = load

  React.useEffect(() => {
    if (!key) return
    let cancelled = false
    setState((current) => ({ ...current, loading: true, error: undefined }))
    cachedRequest(key, () => loadRef.current()).then(
      (data) => {
        if (!cancelled) setState({ key, data, loading: false })
      },
      (error: unknown) => {
        if (!cancelled)
          setState((current) => ({ ...current, error, loading: false }))
      }
    )
    return () => {
      cancelled = true
    }
  }, [key, attempt])

  return {
    data: state.data,
    error: state.error,
    loading: state.loading,
    retry: () => setAttempt((value) => value + 1),
  }
}

function useDebouncedValue<T>(value: T, delay: number) {
  const [debounced, setDebounced] = React.useState(value)
  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

/* -------------------------------------------------------------------------- */
/*                               Icon grid                                    */
/* -------------------------------------------------------------------------- */

/**
 * A set easily holds thousands of icons: only the visible rows (plus a few
 * above and below) are rendered. Cells are 32px on macOS, 44pt on iOS.
 */
function VirtualizedIconGrid({
  icons,
  value,
  onSelect,
  mobile,
}: {
  icons: string[]
  value?: string
  onSelect: (icon: string) => void
  mobile: boolean
}) {
  const columns = mobile ? 7 : 8
  const rowHeight = mobile ? 50 : 36
  const viewport = mobile ? 300 : 256
  const overscan = 3
  const [scrollTop, setScrollTop] = React.useState(0)
  const totalRows = Math.ceil(icons.length / columns)
  const firstVisible = Math.floor(scrollTop / rowHeight)
  const startRow = Math.max(0, firstVisible - overscan)
  const endRow = Math.min(
    totalRows,
    firstVisible + Math.ceil(viewport / rowHeight) + overscan
  )

  return (
    <div
      data-slot="icon-picker-grid"
      role="listbox"
      className="overflow-y-auto overscroll-contain [scrollbar-width:thin]"
      style={{ height: viewport }}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
    >
      <div className="relative" style={{ height: totalRows * rowHeight + 12 }}>
        {Array.from({ length: endRow - startRow }, (_, offset) => {
          const rowIndex = startRow + offset
          const rowIcons = icons.slice(
            rowIndex * columns,
            (rowIndex + 1) * columns
          )
          return (
            <div
              key={rowIndex}
              className="absolute inset-x-2 grid gap-1"
              style={{
                top: 6 + rowIndex * rowHeight,
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              }}
            >
              {rowIcons.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  role="option"
                  aria-selected={value === icon}
                  title={icon}
                  aria-label={icon}
                  onClick={() => onSelect(icon)}
                  className={cn(
                    "flex h-11 items-center justify-center rounded-[10px] text-foreground/75 outline-none md:h-8 md:rounded-[8px]",
                    "transition-colors hover:bg-black/[0.05] hover:text-foreground active:bg-black/[0.08] dark:hover:bg-white/[0.08] dark:active:bg-white/[0.12]",
                    "focus-visible:ring-3 focus-visible:ring-(--apple-blue)/40",
                    value === icon &&
                      "bg-(--apple-blue)/14 text-(--apple-blue) hover:bg-(--apple-blue)/18 hover:text-(--apple-blue) dark:bg-(--apple-blue)/22"
                  )}
                >
                  <DynamicIcon name={icon} className="size-6 md:size-5" />
                </button>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 IconPicker                                 */
/* -------------------------------------------------------------------------- */

interface IconPickerPanelProps {
  value: string
  onSelect: (icon: string) => void
  defaultPrefix: string
}

/** Search field, icon set picker, grid and footer; lives inside the popover so it only fetches while open. */
function IconPickerPanel({
  value,
  onSelect,
  defaultPrefix,
}: IconPickerPanelProps) {
  const mobile = usePopoverIsMobile()
  const t = useLiquidGlassLocales()?.iconPicker
  const [query, setQuery] = React.useState("")
  const [prefix, setPrefix] = React.useState(defaultPrefix)
  const keyword = useDebouncedValue(query.trim(), 300)

  const collections = useIconifyRequest("collections", fetchCollections)
  // "All sets" without a keyword has nothing to list: ask for a keyword first.
  const browsable = Boolean(keyword) || prefix !== ALL_COLLECTIONS
  const icons = useIconifyRequest(
    browsable ? `icons:${prefix}:${keyword}` : null,
    () => fetchIcons(keyword, prefix)
  )

  const allLabel = t?.allCollections ?? "All sets"
  const selectItems = React.useMemo(() => {
    const record: Record<string, React.ReactNode> = {
      [ALL_COLLECTIONS]: allLabel,
    }
    for (const item of collections.data ?? []) record[item.prefix] = item.name
    return record
  }, [collections.data, allLabel])

  const groupedCollections = React.useMemo(() => {
    const groups = new Map<string, IconCollection[]>()
    for (const item of collections.data ?? []) {
      groups.set(item.category, [...(groups.get(item.category) ?? []), item])
    }
    return [...groups.entries()]
  }, [collections.data])

  const emptyBox = mobile ? "h-[300px]" : "h-64"

  return (
    <div data-slot="icon-picker-panel" className="flex flex-col">
      <div className="flex gap-2 border-b border-black/[0.06] p-2 max-md:px-0 max-md:pt-0 max-md:pb-3 dark:border-white/[0.08]">
        <InputGroup size="sm" className="min-w-0 flex-1">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            // The phone keyboard would cover half the sheet: only focus on desktop.
            autoFocus={!mobile}
            enterKeyHint="search"
            placeholder={t?.searchPlaceholder ?? "Search icons"}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {icons.loading ? (
            <InputGroupAddon align="inline-end">
              <Spinner className="size-3.5" />
            </InputGroupAddon>
          ) : null}
        </InputGroup>
        <Select
          items={selectItems}
          value={prefix}
          onValueChange={(next) => next && setPrefix(next)}
        >
          <SelectTrigger
            size="sm"
            className="w-32 shrink-0"
            aria-label={t?.collection ?? "Icon set"}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent title={t?.collection ?? "Icon set"}>
            <SelectGroup>
              <SelectItem value={ALL_COLLECTIONS}>{allLabel}</SelectItem>
            </SelectGroup>
            {groupedCollections.map(([category, items]) => (
              <SelectGroup key={category}>
                <SelectLabel>{category}</SelectLabel>
                {items.map((item) => (
                  <SelectItem key={item.prefix} value={item.prefix}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!browsable ? (
        <Empty className={cn(emptyBox, "rounded-none p-4")}>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>{t?.searchTitle ?? "Search Iconify"}</EmptyTitle>
            <EmptyDescription>
              {t?.searchDescription ??
                "Type a keyword to search 200k+ open-source icons."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : icons.error && !icons.data ? (
        <Empty className={cn(emptyBox, "rounded-none p-4")}>
          <EmptyHeader>
            <EmptyTitle>{t?.loadFailedTitle ?? "Couldn’t load icons"}</EmptyTitle>
            <EmptyDescription>
              {t?.loadFailedDescription ??
                "The Iconify API is unreachable. Check your connection and try again."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="secondary" size="sm" onClick={icons.retry}>
              {t?.retry ?? "Retry"}
            </Button>
          </EmptyContent>
        </Empty>
      ) : !icons.data ? (
        <div
          aria-busy
          className={cn(
            emptyBox,
            "grid content-start gap-1 overflow-hidden p-2",
            mobile ? "grid-cols-7" : "grid-cols-8"
          )}
        >
          {Array.from({ length: mobile ? 42 : 56 }, (_, index) => (
            <Skeleton
              key={index}
              className="h-11 rounded-[10px] md:h-8 md:rounded-[8px]"
            />
          ))}
        </div>
      ) : icons.data.length === 0 ? (
        <Empty className={cn(emptyBox, "rounded-none p-4")}>
          <EmptyHeader>
            <EmptyTitle>{t?.emptyTitle ?? "No matching icons"}</EmptyTitle>
            <EmptyDescription>
              {t?.emptyDescription ?? "Try another keyword or search all sets."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <VirtualizedIconGrid
          key={`${prefix}:${keyword}`}
          icons={icons.data}
          value={value}
          onSelect={onSelect}
          mobile={mobile}
        />
      )}

      {value ? (
        <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] px-3 py-1.5 max-md:px-1 max-md:pt-3 dark:border-white/[0.08]">
          <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground md:text-[12px]">
            <DynamicIcon name={value} className="size-4 shrink-0" />
            <span className="truncate font-mono">{value}</span>
          </span>
          <Button variant="ghost" size="xs" onClick={() => onSelect("")}>
            {t?.clear ?? "Clear"}
          </Button>
        </div>
      ) : null}
    </div>
  )
}

export interface IconPickerProps
  extends Omit<
    React.ComponentProps<"button">,
    "value" | "defaultValue" | "onChange" | "title"
  > {
  /** Selected icon as a full Iconify name, e.g. `"lucide:book-open"`; `""` means none. */
  value?: string
  defaultValue?: string
  /** Receives the full name, or `""` when cleared. */
  onValueChange?: (icon: string) => void
  /** Icon set listed while the search field is empty. @default "lucide" */
  defaultPrefix?: string
  /** Title of the iOS 27 bottom Drawer on mobile; pass the field label. */
  title?: React.ReactNode
  /** Trigger text while nothing is selected. */
  placeholder?: string
  /** Same steps as `SelectTrigger`. */
  size?: "default" | "sm"
  /**
   * Trigger material and popover surface, same as `Select`: `true` is the
   * shared Liquid Glass control + glass popover, `false` the opaque Bordered
   * trigger and an opaque popover. Unset, it is inherited from the surface.
   * @default true
   */
  glass?: boolean
  /** SDF edge refraction of the glass. @default true */
  refract?: boolean
  /** Form field name; the value is submitted through a hidden input. */
  name?: string
  disableMotion?: boolean
}

/**
 * Picks an icon from the whole Iconify library (200k+ icons): search by
 * keyword or browse a set. The trigger looks like `SelectTrigger`; desktop
 * opens a Liquid Glass popover, mobile an iOS 27 bottom Drawer.
 *
 * Other props (`id`, `aria-invalid`, `onBlur`, `disabled`…) land on the
 * trigger, so it drops into a `Field` like any form control.
 */
function IconPicker({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  defaultPrefix = "lucide",
  title,
  placeholder,
  size = "default",
  glass: glassProp,
  refract = true,
  name,
  disabled,
  disableMotion = false,
  className,
  ...triggerProps
}: IconPickerProps) {
  const t = useLiquidGlassLocales()?.iconPicker
  const isMobile = useIsMobile()
  const glass = useInheritedGlass(glassProp)
  const onGlass = useOverGlass()
  const prefersReducedMotion = useReducedMotion()
  const [open, setOpen] = React.useState(false)
  const [internal, setInternal] = React.useState(defaultValue)
  const value = valueProp ?? internal
  const setValue = (next: string) => {
    if (valueProp === undefined) setInternal(next)
    onValueChange?.(next)
  }
  const variant = onGlass ? "over-glass" : glass ? "glass" : "default"
  const shouldAnimate = !disableMotion && !prefersReducedMotion && !disabled

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {name ? (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      ) : null}
      <PopoverTrigger
        disabled={disabled}
        render={
          <motion.button
            type="button"
            data-slot="icon-picker-trigger"
            data-variant={variant}
            data-size={size}
            data-placeholder={!value ? "" : undefined}
            whileTap={
              shouldAnimate
                ? {
                    scale: isMobile
                      ? LIQUID_PRESS_SCALE.ios
                      : LIQUID_PRESS_SCALE.macos,
                  }
                : undefined
            }
            transition={
              isMobile ? LIQUID_SPRINGS.iosPress : LIQUID_SPRINGS.macosPress
            }
            className={cn(selectTriggerVariants({ variant, size }), className)}
            {...(triggerProps as React.ComponentProps<typeof motion.button>)}
          />
        }
      >
        {variant === "glass" ? (
          <LiquidSurfaceBackdrop refract={refract} size="small" />
        ) : null}
        <span className="flex min-w-0 flex-1 items-center gap-2 text-left">
          {value ? (
            <DynamicIcon name={value} className="size-[18px] shrink-0 md:size-4" />
          ) : null}
          <span className="truncate">
            {value || placeholder || t?.placeholder || "Choose an icon"}
          </span>
        </span>
        {value && !disabled ? (
          <span
            role="button"
            tabIndex={-1}
            aria-label={t?.clear ?? "Clear"}
            data-slot="icon-picker-clear"
            className="relative -mr-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors after:absolute after:-inset-1.5 hover:bg-black/[0.06] hover:text-foreground md:size-4 dark:hover:bg-white/[0.1]"
            onPointerDown={(event) => {
              event.stopPropagation()
              event.preventDefault()
            }}
            onClick={(event) => {
              event.stopPropagation()
              event.preventDefault()
              setValue("")
            }}
          >
            <XIcon className="size-3.5 md:size-3" />
          </span>
        ) : null}
        <ChevronsUpDownIcon className="pointer-events-none size-4 text-muted-foreground/80 md:size-3.5" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        glass={glass}
        refract={refract}
        mobileTitle={title ?? t?.label ?? "Icon"}
        className="w-80 gap-0 overflow-hidden p-0"
      >
        <IconPickerPanel
          value={value}
          defaultPrefix={defaultPrefix}
          onSelect={(icon) => {
            setValue(icon)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export { DynamicIcon, IconPicker }
