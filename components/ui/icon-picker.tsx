"use client"

import * as React from "react"
import { Icon } from "@iconify/react"
import { useVirtualizer } from "@tanstack/react-virtual"
import { cn } from "cn"
import { ChevronsUpDownIcon, SearchIcon, XIcon } from "lucide-react"
import { motion } from "motion/react"

import { useIsMobile } from "@/hooks/use-mobile"
import { LIQUID_PRESS_SCALE, LIQUID_SPRINGS } from "@/lib/liquid-motion"
import { Button } from "@/components/ui/button"
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"
import { DrawerPageChevron } from "@/components/ui/drawer"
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
import {
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"

export interface IconPickerMessages {
  placeholder: string
  label: string
  searchPlaceholder: string
  collection: string
  allCollections: string
  collectionSearchPlaceholder: string
  collectionEmpty: string
  searchTitle: string
  searchDescription: string
  loadFailedTitle: string
  loadFailedDescription: string
  retry: string
  emptyTitle: string
  emptyDescription: string
  clear: string
}

const ICON_PICKER_MESSAGES: Record<LiquidGlassLocale, IconPickerMessages> = {
  en: { placeholder: "Choose an icon", label: "Icon", searchPlaceholder: "Search icons", collection: "Icon set", allCollections: "All sets", collectionSearchPlaceholder: "Search icon sets", collectionEmpty: "No matching icon sets", searchTitle: "Search Iconify", searchDescription: "Type a keyword to search 200k+ open-source icons.", loadFailedTitle: "Couldn’t load icons", loadFailedDescription: "The Iconify API is unreachable. Check your connection and try again.", retry: "Retry", emptyTitle: "No matching icons", emptyDescription: "Try another keyword or search all sets.", clear: "Clear" },
  "zh-CN": { placeholder: "请选择图标", label: "图标", searchPlaceholder: "搜索图标", collection: "图标集", allCollections: "全部图标集", collectionSearchPlaceholder: "搜索图标集", collectionEmpty: "没有匹配的图标集", searchTitle: "搜索 Iconify 图标", searchDescription: "输入关键词，在 20 万+ 开源图标里搜索。", loadFailedTitle: "加载失败", loadFailedDescription: "连不上 Iconify，检查网络后重试。", retry: "重试", emptyTitle: "没有匹配的图标", emptyDescription: "换个关键词，或者在全部图标集里搜。", clear: "清除" },
  "zh-TW": { placeholder: "請選擇圖示", label: "圖示", searchPlaceholder: "搜尋圖示", collection: "圖示集", allCollections: "全部圖示集", collectionSearchPlaceholder: "搜尋圖示集", collectionEmpty: "沒有符合的圖示集", searchTitle: "搜尋 Iconify 圖示", searchDescription: "輸入關鍵字，在 20 萬+ 開源圖示中搜尋。", loadFailedTitle: "載入失敗", loadFailedDescription: "無法連線到 Iconify，請檢查網路後重試。", retry: "重試", emptyTitle: "沒有符合的圖示", emptyDescription: "換個關鍵字，或在全部圖示集中搜尋。", clear: "清除" },
  ja: { placeholder: "アイコンを選択", label: "アイコン", searchPlaceholder: "アイコンを検索", collection: "アイコンセット", allCollections: "すべてのセット", collectionSearchPlaceholder: "アイコンセットを検索", collectionEmpty: "一致するセットがありません", searchTitle: "Iconify を検索", searchDescription: "キーワードを入力して 20 万以上のオープンソースアイコンから検索します。", loadFailedTitle: "読み込めませんでした", loadFailedDescription: "Iconify に接続できません。ネットワークを確認して再試行してください。", retry: "再試行", emptyTitle: "一致するアイコンがありません", emptyDescription: "別のキーワードを試すか、すべてのセットで検索してください。", clear: "クリア" },
  ko: { placeholder: "아이콘 선택", label: "아이콘", searchPlaceholder: "아이콘 검색", collection: "아이콘 세트", allCollections: "모든 세트", collectionSearchPlaceholder: "아이콘 세트 검색", collectionEmpty: "일치하는 세트가 없습니다", searchTitle: "Iconify 검색", searchDescription: "키워드를 입력해 20만 개 이상의 오픈 소스 아이콘에서 검색합니다.", loadFailedTitle: "불러오지 못했습니다", loadFailedDescription: "Iconify에 연결할 수 없습니다. 네트워크를 확인하고 다시 시도하세요.", retry: "다시 시도", emptyTitle: "일치하는 아이콘이 없습니다", emptyDescription: "다른 키워드를 입력하거나 모든 세트에서 검색하세요.", clear: "지우기" },
  es: { placeholder: "Elegir un icono", label: "Icono", searchPlaceholder: "Buscar iconos", collection: "Colección", allCollections: "Todas", collectionSearchPlaceholder: "Buscar colecciones", collectionEmpty: "No hay colecciones que coincidan", searchTitle: "Buscar en Iconify", searchDescription: "Escribe una palabra clave para buscar entre más de 200 mil iconos.", loadFailedTitle: "No se pudieron cargar los iconos", loadFailedDescription: "No se puede conectar con Iconify. Comprueba tu conexión e inténtalo de nuevo.", retry: "Reintentar", emptyTitle: "No hay iconos coincidentes", emptyDescription: "Prueba otra palabra clave o busca en todas las colecciones.", clear: "Borrar" },
  fr: { placeholder: "Choisir une icône", label: "Icône", searchPlaceholder: "Rechercher des icônes", collection: "Pack d’icônes", allCollections: "Tous les packs", collectionSearchPlaceholder: "Rechercher un pack", collectionEmpty: "Aucun pack correspondant", searchTitle: "Rechercher sur Iconify", searchDescription: "Saisissez un mot-clé pour chercher parmi plus de 200 000 icônes.", loadFailedTitle: "Impossible de charger les icônes", loadFailedDescription: "L’API Iconify est inaccessible. Vérifiez votre connexion et réessayez.", retry: "Réessayer", emptyTitle: "Aucune icône correspondante", emptyDescription: "Essayez un autre mot-clé ou recherchez dans tous les packs.", clear: "Effacer" },
  de: { placeholder: "Symbol auswählen", label: "Symbol", searchPlaceholder: "Symbole suchen", collection: "Symbolpaket", allCollections: "Alle Pakete", collectionSearchPlaceholder: "Pakete suchen", collectionEmpty: "Keine passenden Pakete", searchTitle: "Iconify durchsuchen", searchDescription: "Gib einen Suchbegriff ein, um über 200.000 Open-Source-Symbole zu durchsuchen.", loadFailedTitle: "Symbole konnten nicht geladen werden", loadFailedDescription: "Die Iconify-API ist nicht erreichbar. Prüfe deine Verbindung und versuche es erneut.", retry: "Erneut versuchen", emptyTitle: "Keine passenden Symbole", emptyDescription: "Probiere einen anderen Begriff oder durchsuche alle Pakete.", clear: "Löschen" },
  pt: { placeholder: "Escolher ícone", label: "Ícone", searchPlaceholder: "Pesquisar ícones", collection: "Conjunto", allCollections: "Todos os conjuntos", collectionSearchPlaceholder: "Pesquisar conjuntos", collectionEmpty: "Nenhum conjunto encontrado", searchTitle: "Pesquisar no Iconify", searchDescription: "Digite uma palavra-chave para pesquisar mais de 200 mil ícones.", loadFailedTitle: "Não foi possível carregar os ícones", loadFailedDescription: "A API do Iconify está indisponível. Verifique sua conexão e tente novamente.", retry: "Tentar novamente", emptyTitle: "Nenhum ícone encontrado", emptyDescription: "Tente outra palavra-chave ou pesquise em todos os conjuntos.", clear: "Limpar" },
  ru: { placeholder: "Выберите значок", label: "Значок", searchPlaceholder: "Поиск значков", collection: "Набор значков", allCollections: "Все наборы", collectionSearchPlaceholder: "Поиск наборов", collectionEmpty: "Подходящих наборов нет", searchTitle: "Поиск в Iconify", searchDescription: "Введите ключевое слово для поиска среди 200 000+ значков.", loadFailedTitle: "Не удалось загрузить значки", loadFailedDescription: "API Iconify недоступен. Проверьте подключение и повторите попытку.", retry: "Повторить", emptyTitle: "Значки не найдены", emptyDescription: "Попробуйте другой запрос или поиск по всем наборам.", clear: "Очистить" },
  it: { placeholder: "Scegli un’icona", label: "Icona", searchPlaceholder: "Cerca icone", collection: "Set di icone", allCollections: "Tutti i set", collectionSearchPlaceholder: "Cerca set", collectionEmpty: "Nessun set corrispondente", searchTitle: "Cerca su Iconify", searchDescription: "Digita una parola chiave per cercare tra oltre 200.000 icone.", loadFailedTitle: "Impossibile caricare le icone", loadFailedDescription: "L’API Iconify non è raggiungibile. Controlla la connessione e riprova.", retry: "Riprova", emptyTitle: "Nessuna icona trovata", emptyDescription: "Prova un’altra parola chiave o cerca in tutti i set.", clear: "Cancella" },
  ar: { placeholder: "اختر أيقونة", label: "أيقونة", searchPlaceholder: "البحث عن الأيقونات", collection: "مجموعة الأيقونات", allCollections: "كل المجموعات", collectionSearchPlaceholder: "البحث عن المجموعات", collectionEmpty: "لا توجد مجموعات مطابقة", searchTitle: "البحث في Iconify", searchDescription: "اكتب كلمة للبحث في أكثر من 200 ألف أيقونة مفتوحة المصدر.", loadFailedTitle: "تعذر تحميل الأيقونات", loadFailedDescription: "تعذر الوصول إلى Iconify. تحقق من الاتصال وحاول مرة أخرى.", retry: "إعادة المحاولة", emptyTitle: "لا توجد أيقونات مطابقة", emptyDescription: "جرّب كلمة أخرى أو ابحث في جميع المجموعات.", clear: "مسح" },
}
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
import { selectTriggerVariants } from "@/components/ui/select"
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
  const reduceMotion = useLiquidReducedMotion()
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
              reduceMotion && "animate-none",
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
 * above and below) are rendered, by `@tanstack/react-virtual`. Cells are 32px
 * on macOS, 44pt on iOS, so every row has the same fixed height.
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
  // (Out of React Compiler: the virtualizer is one object whose methods return
  // new rows as it scrolls, which memoized output would never pick up)
  "use no memo"
  const columns = mobile ? 7 : 8
  const rowHeight = mobile ? 50 : 36
  const viewport = mobile ? 300 : 256
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({
    count: Math.ceil(icons.length / columns),
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    overscan: 3,
    paddingStart: 6,
    paddingEnd: 6,
    // The first render already knows the viewport (it has a fixed height)
    initialRect: { width: 0, height: viewport },
  })

  // Row heights are not measured but estimated, and the estimate is cached:
  // recompute when the layout switches between macOS and iOS sizes
  React.useLayoutEffect(() => {
    virtualizer.measure()
  }, [virtualizer, rowHeight])

  return (
    <div
      ref={scrollRef}
      data-slot="icon-picker-grid"
      role="listbox"
      className="overflow-y-auto overscroll-contain [scrollbar-width:thin]"
      style={{ height: viewport }}
    >
      <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((row) => {
          const rowIcons = icons.slice(
            row.index * columns,
            (row.index + 1) * columns
          )
          return (
            <div
              key={row.key}
              className="absolute inset-x-2 grid gap-1"
              style={{
                top: row.start,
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
                    "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
                    value === icon &&
                      "bg-(--liquid-blue)/14 text-(--liquid-blue) hover:bg-(--liquid-blue)/18 hover:text-(--liquid-blue) dark:bg-(--liquid-blue)/22"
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
/*                               Icon set picker                              */
/* -------------------------------------------------------------------------- */

interface CollectionGroup {
  /** Iconify category; empty for the "All sets" entry, which has no heading. */
  value: string
  /** Prefixes of the sets. */
  items: string[]
}

/**
 * Searchable list of icon sets, grouped by category. One request returns every
 * set, so searching is local: it matches the name, the prefix (`mdi`) and the category.
 */
function CollectionPicker({
  collections,
  loading,
  value,
  onValueChange,
}: {
  collections: IconCollection[] | undefined
  loading: boolean
  value: string
  onValueChange: (prefix: string) => void
}) {
  const mobile = usePopoverIsMobile()
  const onGlass = useOverGlass()
  const t = useLiquidGlassTranslation("iconPicker", ICON_PICKER_MESSAGES)
  const [query, setQuery] = React.useState("")

  const names = React.useMemo(
    () =>
      new Map([
        [ALL_COLLECTIONS, t.allCollections],
        ...(collections ?? []).map((item) => [item.prefix, item.name] as const),
      ]),
    [collections, t.allCollections]
  )
  const label = (prefix: string) => names.get(prefix) ?? prefix

  const groups = React.useMemo(() => {
    const keyword = query.trim().toLowerCase()
    const matches = (...texts: string[]) =>
      texts.some((text) => text.toLowerCase().includes(keyword))
    const byCategory = new Map<string, string[]>()
    if (matches(t.allCollections)) byCategory.set("", [ALL_COLLECTIONS])
    for (const { prefix, name, category } of collections ?? []) {
      if (!matches(name, prefix, category)) continue
      byCategory.set(category, [...(byCategory.get(category) ?? []), prefix])
    }
    return [...byCategory].map(
      ([category, items]): CollectionGroup => ({ value: category, items })
    )
  }, [collections, query, t.allCollections])

  return (
    <Combobox<string>
      items={groups}
      value={value}
      onValueChange={(next) => next && onValueChange(next)}
      itemToStringLabel={label}
      // `items` is already filtered; this only reports what is typed ("" on every
      // open, so the field is cleared together with the list)
      inputValue={query}
      onSearch={(next) => {
        setQuery(next)
      }}
      debounceMs={0}
      loading={loading}
      autoHighlight
      messages={{ searchPlaceholder: t.collectionSearchPlaceholder }}
    >
      <ComboboxTrigger
        data-size="sm"
        aria-label={`${t.collection}: ${label(value)}`}
        className={cn(
          selectTriggerVariants({
            variant: onGlass ? "over-glass" : "default",
            size: "sm",
          }),
          "w-32 shrink-0"
        )}
      >
        <span className="truncate">{label(value)}</span>
      </ComboboxTrigger>
      <ComboboxContent mobileTitle={t.collection} align="end" className="w-64">
        {/* The phone sheet brings its own search field */}
        {mobile ? null : (
          <div className="p-1.5 pb-0">
            <ComboboxInput
              showTrigger={false}
              placeholder={t.collectionSearchPlaceholder}
            />
          </div>
        )}
        <ComboboxEmpty>{t.collectionEmpty}</ComboboxEmpty>
        <ComboboxList>
          {(group: CollectionGroup) => (
            <ComboboxGroup key={group.value} items={group.items}>
              {group.value ? <ComboboxLabel>{group.value}</ComboboxLabel> : null}
              <ComboboxCollection>
                {(prefix: string) => (
                  <ComboboxItem key={prefix} value={prefix}>
                    <span className="truncate">{label(prefix)}</span>
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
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
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof IconPickerPanelRoot> & LiquidGlassTextProps<IconPickerMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="iconPicker"
      locale={locale}
      messages={messages}
    >
      <IconPickerPanelRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function IconPickerPanelRoot({
  value,
  onSelect,
  defaultPrefix,
}: IconPickerPanelProps) {
  const mobile = usePopoverIsMobile()
  const t = useLiquidGlassTranslation("iconPicker", ICON_PICKER_MESSAGES)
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
            placeholder={t.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {icons.loading ? (
            <InputGroupAddon align="inline-end">
              <Spinner className="size-3.5" />
            </InputGroupAddon>
          ) : null}
        </InputGroup>
        <CollectionPicker
          collections={collections.data}
          loading={collections.loading}
          value={prefix}
          onValueChange={setPrefix}
        />
      </div>

      {!browsable ? (
        <Empty className={cn(emptyBox, "rounded-none p-4")}>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>{t.searchTitle}</EmptyTitle>
            <EmptyDescription>{t.searchDescription}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : icons.error && !icons.data ? (
        <Empty className={cn(emptyBox, "rounded-none p-4")}>
          <EmptyHeader>
            <EmptyTitle>{t.loadFailedTitle}</EmptyTitle>
            <EmptyDescription>{t.loadFailedDescription}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="secondary" size="sm" onClick={icons.retry}>
              {t.retry}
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
            <EmptyTitle>{t.emptyTitle}</EmptyTitle>
            <EmptyDescription>{t.emptyDescription}</EmptyDescription>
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
            {t.clear}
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
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof IconPickerRoot> & LiquidGlassTextProps<IconPickerMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="iconPicker"
      locale={locale}
      messages={messages}
      disableMotion={props.disableMotion}
    >
      <IconPickerRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function IconPickerRoot({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  defaultPrefix = "lucide",
  title,
  placeholder,
  size = "default",
  glass: glassProp,
  name,
  disabled,
  disableMotion: disableMotionProp,
  className,
  ...triggerProps
}: IconPickerProps) {
  const t = useLiquidGlassTranslation("iconPicker", ICON_PICKER_MESSAGES)
  const isMobile = useIsMobile()
  const glass = useInheritedGlass(glassProp)
  const onGlass = useOverGlass()
  const reduceMotion = useLiquidReducedMotion(disableMotionProp)
  const [open, setOpen] = React.useState(false)
  const [internal, setInternal] = React.useState(defaultValue)
  const value = valueProp ?? internal
  const setValue = (next: string) => {
    if (valueProp === undefined) setInternal(next)
    onValueChange?.(next)
  }
  const variant = onGlass ? "over-glass" : glass ? "glass" : "default"
  const shouldAnimate = !reduceMotion && !disabled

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
          <LiquidSurfaceBackdrop size="small" />
        ) : null}
        <span className="flex min-w-0 flex-1 items-center gap-2 text-start">
          {value ? (
            <DynamicIcon name={value} className="size-[18px] shrink-0 md:size-4" />
          ) : null}
          <span className="truncate">
            {value || placeholder || t.placeholder}
          </span>
        </span>
        {value && !disabled ? (
          <span
            role="button"
            tabIndex={-1}
            aria-label={t.clear}
            data-slot="icon-picker-clear"
            className="relative -me-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors after:absolute after:-inset-1.5 hover:bg-black/[0.06] hover:text-foreground md:size-4 dark:hover:bg-white/[0.1]"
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
        <DrawerPageChevron>
          <ChevronsUpDownIcon className="pointer-events-none size-4 text-muted-foreground/80 md:size-3.5" />
        </DrawerPageChevron>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        glass={glass}
        mobileTitle={title ?? t.label}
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
