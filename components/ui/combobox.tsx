"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react"
import { cn } from "cn"
import { CheckIcon, ChevronDownIcon, SearchIcon, XIcon } from "lucide-react"

import { useDrawerPage, type DrawerPageHandle } from "@/hooks/use-drawer-page"
import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import {
  LiquidGlassConfig,
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
  useLiquidGlassPortalProps,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"

export interface ComboboxMessages {
  searchPlaceholder: string
  selectPlaceholder: string
  multiplePlaceholder: string
  addMorePlaceholder: string
  mobileTitleSingle: string
  mobileTitleMultiple: string
  clearSelection: string
  clearSearch: string
  removeTag: string
  done: string
  loading: string
}

const COMBOBOX_MESSAGES: Record<LiquidGlassLocale, ComboboxMessages> = {
  en: { searchPlaceholder: "Search options…", selectPlaceholder: "Select…", multiplePlaceholder: "Tap to select…", addMorePlaceholder: "Add…", mobileTitleSingle: "Search & select", mobileTitleMultiple: "Select items", clearSelection: "Clear selection", clearSearch: "Clear search", removeTag: "Remove tag", done: "Done", loading: "Loading…" },
  "zh-CN": { searchPlaceholder: "搜索选项…", selectPlaceholder: "请选择…", multiplePlaceholder: "点击选择…", addMorePlaceholder: "添加…", mobileTitleSingle: "搜索并选择", mobileTitleMultiple: "选择多项", clearSelection: "清除已选", clearSearch: "清空搜索", removeTag: "移除标签", done: "完成", loading: "加载中…" },
  "zh-TW": { searchPlaceholder: "搜尋選項…", selectPlaceholder: "請選擇…", multiplePlaceholder: "點擊選擇…", addMorePlaceholder: "新增…", mobileTitleSingle: "搜尋並選擇", mobileTitleMultiple: "選擇多項", clearSelection: "清除已選", clearSearch: "清除搜尋", removeTag: "移除標籤", done: "完成", loading: "載入中…" },
  ja: { searchPlaceholder: "選択肢を検索…", selectPlaceholder: "選択してください…", multiplePlaceholder: "タップして選択…", addMorePlaceholder: "追加…", mobileTitleSingle: "検索して選択", mobileTitleMultiple: "複数選択", clearSelection: "選択をクリア", clearSearch: "検索をクリア", removeTag: "タグを削除", done: "完了", loading: "読み込み中…" },
  ko: { searchPlaceholder: "옵션 검색…", selectPlaceholder: "선택하세요…", multiplePlaceholder: "탭하여 선택…", addMorePlaceholder: "추가…", mobileTitleSingle: "검색 및 선택", mobileTitleMultiple: "다중 선택", clearSelection: "선택 지우기", clearSearch: "검색어 지우기", removeTag: "태그 제거", done: "완료", loading: "불러오는 중…" },
  es: { searchPlaceholder: "Buscar opciones…", selectPlaceholder: "Seleccionar…", multiplePlaceholder: "Toca para seleccionar…", addMorePlaceholder: "Añadir…", mobileTitleSingle: "Buscar y seleccionar", mobileTitleMultiple: "Seleccionar elementos", clearSelection: "Borrar selección", clearSearch: "Borrar búsqueda", removeTag: "Eliminar etiqueta", done: "Listo", loading: "Cargando…" },
  fr: { searchPlaceholder: "Rechercher…", selectPlaceholder: "Sélectionner…", multiplePlaceholder: "Appuyer pour choisir…", addMorePlaceholder: "Ajouter…", mobileTitleSingle: "Rechercher et choisir", mobileTitleMultiple: "Sélectionner", clearSelection: "Effacer la sélection", clearSearch: "Effacer la recherche", removeTag: "Supprimer l’étiquette", done: "Terminé", loading: "Chargement…" },
  de: { searchPlaceholder: "Optionen suchen…", selectPlaceholder: "Auswählen…", multiplePlaceholder: "Zum Auswählen tippen…", addMorePlaceholder: "Hinzufügen…", mobileTitleSingle: "Suchen & auswählen", mobileTitleMultiple: "Elemente auswählen", clearSelection: "Auswahl löschen", clearSearch: "Suche löschen", removeTag: "Tag entfernen", done: "Fertig", loading: "Wird geladen…" },
  pt: { searchPlaceholder: "Pesquisar opções…", selectPlaceholder: "Selecionar…", multiplePlaceholder: "Toque para selecionar…", addMorePlaceholder: "Adicionar…", mobileTitleSingle: "Pesquisar e selecionar", mobileTitleMultiple: "Selecionar itens", clearSelection: "Limpar seleção", clearSearch: "Limpar pesquisa", removeTag: "Remover etiqueta", done: "Concluir", loading: "Carregando…" },
  ru: { searchPlaceholder: "Поиск вариантов…", selectPlaceholder: "Выберите…", multiplePlaceholder: "Нажмите для выбора…", addMorePlaceholder: "Добавить…", mobileTitleSingle: "Поиск и выбор", mobileTitleMultiple: "Выбор элементов", clearSelection: "Очистить выбор", clearSearch: "Очистить поиск", removeTag: "Удалить тег", done: "Готово", loading: "Загрузка…" },
  it: { searchPlaceholder: "Cerca opzioni…", selectPlaceholder: "Seleziona…", multiplePlaceholder: "Tocca per selezionare…", addMorePlaceholder: "Aggiungi…", mobileTitleSingle: "Cerca e seleziona", mobileTitleMultiple: "Seleziona elementi", clearSelection: "Cancella selezione", clearSearch: "Cancella ricerca", removeTag: "Rimuovi tag", done: "Fine", loading: "Caricamento…" },
  ar: { searchPlaceholder: "ابحث في الخيارات…", selectPlaceholder: "اختر…", multiplePlaceholder: "انقر للاختيار…", addMorePlaceholder: "إضافة…", mobileTitleSingle: "البحث والاختيار", mobileTitleMultiple: "تحديد عناصر", clearSelection: "مسح التحديد", clearSearch: "مسح البحث", removeTag: "إزالة الوسم", done: "تم", loading: "جارٍ التحميل…" },
}
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerPage,
  DrawerPageChevron,
  DrawerPageTrigger,
  DrawerTitle,
  DrawerTrigger,
  scrollToSelected,
} from "@/components/ui/drawer"
import { FormValue } from "@/components/ui/form-value"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import {
  liquidFieldGlassClassName,
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
  useLiquidFieldRefraction,
  useOverGlass,
} from "@/components/ui/liquid-surface"

/** Same as Base UI, so a form gets the same value on phones and desktop. */
function toFormValue(
  item: unknown,
  itemToStringValue?: (item: never) => string
): string {
  if (item === null || item === undefined) return ""
  if (itemToStringValue) return itemToStringValue(item as never) ?? ""
  const value =
    typeof item === "object" && "value" in item && "label" in item
      ? item.value
      : item
  if (value === null || value === undefined) return ""
  if (typeof value === "string") return value
  try {
    return JSON.stringify(value) ?? String(value)
  } catch {
    // Circular, such as an item holding a React element
    return String(value)
  }
}

/** The second argument of `onValueChange`, which Base UI creates on desktop. */
function createChangeDetails(
  reason: "item-press" | "chip-remove-press" | "clear-press"
) {
  let canceled = false
  let propagationAllowed = false
  return {
    reason,
    event: new Event(reason),
    trigger: undefined,
    cancel() {
      canceled = true
    },
    allowPropagation() {
      propagationAllowed = true
    },
    get isCanceled() {
      return canceled
    },
    get isPropagationAllowed() {
      return propagationAllowed
    },
  }
}

interface ComboboxMobileContextValue {
  isMobile: boolean
  /** Set when the list is a page of the bottom drawer the field sits in. */
  page: DrawerPageHandle | null
  open: boolean
  setOpen: (next: boolean) => void
  multiple: boolean
  disabled: boolean
  value: unknown
  selectItem: (itemValue: unknown) => void
  removeItem: (itemValue: unknown) => void
  clearValue: () => void
  search: string
  setSearch: (next: string) => void
  items: readonly unknown[] | undefined
  filteredItems: readonly unknown[]
  getLabel: (item: unknown) => string
  isSelected: (itemValue: unknown) => boolean
  placeholder: string
  setPlaceholder: (text: string) => void
  loading: boolean
}

const ComboboxMobileContext =
  React.createContext<ComboboxMobileContextValue | null>(null)

function useComboboxMobile() {
  return React.useContext(ComboboxMobileContext)
}

/** Opens the list in its own drawer, or as a page of the drawer around the field. */
function ComboboxMobileTrigger(props: React.ComponentProps<typeof DrawerTrigger>) {
  const page = useComboboxMobile()?.page
  return page ? (
    <DrawerPageTrigger
      page={page}
      {...(props as Omit<React.ComponentProps<typeof DrawerPageTrigger>, "page">)}
    />
  ) : (
    <DrawerTrigger {...props} />
  )
}

function getItemSearchText(item: unknown): string {
  if (typeof item === "string" || typeof item === "number") {
    return String(item)
  }
  if (item && typeof item === "object") {
    const obj = item as Record<string, unknown>
    if (typeof obj.label === "string") return obj.label
    if (typeof obj.name === "string") return obj.name
    if (typeof obj.title === "string") return obj.title
    if (typeof obj.value === "string") return obj.value
  }
  return ""
}

function isGroupObject(
  item: unknown
): item is { value?: unknown; label?: unknown; items: readonly unknown[] } {
  return (
    Boolean(item) &&
    typeof item === "object" &&
    Array.isArray((item as { items?: unknown }).items)
  )
}

function filterItemsByQuery(
  items: readonly unknown[] | undefined,
  query: string,
  getLabel: (item: unknown) => string
): readonly unknown[] {
  if (!items) return []
  const q = query.trim().toLowerCase()
  if (!q) return items

  const result: unknown[] = []
  for (const entry of items) {
    if (isGroupObject(entry)) {
      const groupTitle = getItemSearchText(entry).toLowerCase()
      const matchedChildren = groupTitle.includes(q)
        ? entry.items
        : entry.items.filter((child) =>
            getLabel(child).toLowerCase().includes(q)
          )
      if (matchedChildren.length > 0) {
        result.push({ ...entry, items: matchedChildren })
      }
    } else if (getLabel(entry).toLowerCase().includes(q)) {
      result.push(entry)
    }
  }
  return result
}

function extractItemValue(
  item: unknown,
  valueKey?: string | ((item: unknown) => string)
): string {
  if (typeof valueKey === "function") return valueKey(item)
  if (typeof item === "string" || typeof item === "number") return String(item)
  if (item && typeof item === "object") {
    const obj = item as Record<string, unknown>
    const key = valueKey ?? "id"
    if (obj[key] !== undefined && obj[key] !== null) return String(obj[key])
    if (valueKey === undefined) {
      if (obj.value !== undefined && obj.value !== null) return String(obj.value)
      if (obj.key !== undefined && obj.key !== null) return String(obj.key)
    }
  }
  return ""
}

function extractItemLabel(
  item: unknown,
  labelKey?: string | ((item: unknown) => string),
  valueKey?: string | ((item: unknown) => string)
): string {
  if (typeof labelKey === "function") return labelKey(item)
  if (typeof item === "string" || typeof item === "number") return String(item)
  if (item && typeof item === "object") {
    const obj = item as Record<string, unknown>
    if (labelKey !== undefined && obj[labelKey] !== undefined && obj[labelKey] !== null) {
      return String(obj[labelKey])
    }
    if (typeof obj.label === "string" || typeof obj.label === "number") {
      return String(obj.label)
    }
    if (typeof obj.name === "string" || typeof obj.name === "number") {
      return String(obj.name)
    }
    if (typeof obj.title === "string" || typeof obj.title === "number") {
      return String(obj.title)
    }
  }
  return extractItemValue(item, valueKey)
}

function resolveFallbackText(
  key: string,
  fallbackLabel?:
    | string
    | Record<string, string>
    | ((value: string) => string)
): string | undefined {
  if (fallbackLabel === undefined) return undefined
  if (typeof fallbackLabel === "function") return fallbackLabel(key)
  if (typeof fallbackLabel === "object" && fallbackLabel !== null) {
    return fallbackLabel[key]
  }
  return fallbackLabel
}

export interface ComboboxAsyncProps<Item = unknown> {
  /**
   * Async or sync remote search handler (debounced by `debounceMs`, with automatic
   * stale-request cancellation). Returning an array (or `Promise<Item[]>`) lets
   * `Combobox` manage fetched items and loading state automatically; returning `void`
   * lets you drive `items` and `loading` externally.
   */
  onSearch?: (
    query: string
  ) => Promise<readonly Item[] | void> | readonly Item[] | void
  /** External loading state override (merged with internal async `onSearch` pending state). */
  loading?: boolean
  /** Debounce delay in ms before calling `onSearch`. @default 250 */
  debounceMs?: number
  /** Minimum characters required before calling `onSearch`. @default 0 */
  minChars?: number
  /** Automatically call `onSearch("")` when opening the popup (when `minChars === 0`). @default true */
  searchOnOpen?: boolean
  /**
   * Field name or getter extracting the unique string key from each object item
   * (e.g. `"id"`, `"key"`, `"code"`). Defaults to `"id"` (falling back to `"value"` / `"key"`).
   */
  valueKey?: string | ((item: Item) => string)
  /**
   * Field name or getter extracting the display label from each object item.
   * Defaults to `"label"` → `"name"` → `"title"` → `valueKey`.
   */
  labelKey?: string | ((item: Item) => string)
  /**
   * Fallback display text when `value` is not yet present in `items` (e.g. edit forms
   * initialized with only an ID before any search request has fired). Accepts a string,
   * lookup map (`Record<string, string>`), or `(value: string) => string`.
   */
  fallbackLabel?:
    | string
    | Record<string, string>
    | ((value: string) => string)
  /**
   * Pre-loaded item object(s) seeded into the internal label cache before searching.
   */
  fallbackItems?: readonly Item[]
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function Combobox<Value, Multiple extends boolean | undefined = false, Item = any>({
  locale,
  messages,
  ...props
}: ComboboxPrimitive.Root.Props<Value, Multiple> &
  ComboboxAsyncProps<Item> &
  LiquidGlassTextProps<ComboboxMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="combobox"
      locale={locale}
      messages={messages}
    >
      <ComboboxRoot<Value, Multiple, Item> {...props} />
    </LiquidGlassComponentConfig>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ComboboxRoot<Value, Multiple extends boolean | undefined = false, Item = any>({
  children,
  items,
  value: controlledValue,
  defaultValue,
  onValueChange,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  onInputValueChange,
  filter,
  onSearch,
  loading: externalLoading = false,
  debounceMs = 250,
  minChars = 0,
  searchOnOpen = true,
  valueKey,
  labelKey,
  fallbackLabel,
  fallbackItems,
  multiple,
  disabled = false,
  name,
  form,
  required,
  itemToStringLabel,
  itemToStringValue,
  isItemEqualToValue,
  ...props
}: ComboboxPrimitive.Root.Props<Value, Multiple> & ComboboxAsyncProps<Item>) {
  const isMobile = useIsMobile()
  const isMultiple = Boolean(multiple)
  const hasAsyncSearch = Boolean(onSearch)

  const isValueControlled = controlledValue !== undefined
  const [uncontrolledValue, setUncontrolledValue] = React.useState<unknown>(
    defaultValue ?? (isMultiple ? [] : null)
  )
  const currentValue = isValueControlled ? controlledValue : uncontrolledValue

  const isOpenControlled = controlledOpen !== undefined
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const currentOpen = isOpenControlled ? Boolean(controlledOpen) : uncontrolledOpen

  const [search, setSearchState] = React.useState("")
  const [placeholder, setPlaceholder] = React.useState("")
  const [asyncItems, setAsyncItems] = React.useState<readonly Item[] | null>(
    null
  )
  const [internalLoading, setInternalLoading] = React.useState(false)
  const loading = externalLoading || internalLoading

  const onSearchRef = React.useRef(onSearch)
  onSearchRef.current = onSearch
  const requestIdRef = React.useRef(0)
  const timerRef = React.useRef<number | null>(null)
  const mountedRef = React.useRef(true)

  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const runAsyncSearch = React.useCallback(
    (query: string) => {
      const fn = onSearchRef.current
      if (!fn) return
      if (minChars > 0 && query.trim().length < minChars) {
        requestIdRef.current++
        setInternalLoading(false)
        setAsyncItems([])
        return
      }
      const reqId = ++requestIdRef.current
      const outcome = fn(query)
      if (outcome && typeof (outcome as Promise<unknown>).then === "function") {
        setInternalLoading(true)
        Promise.resolve(outcome)
          .then((result) => {
            if (!mountedRef.current || requestIdRef.current !== reqId) return
            if (Array.isArray(result)) setAsyncItems(result)
            setInternalLoading(false)
          })
          .catch(() => {
            if (!mountedRef.current || requestIdRef.current !== reqId) return
            setInternalLoading(false)
          })
      } else if (Array.isArray(outcome)) {
        setAsyncItems(outcome)
      }
    },
    [minChars]
  )

  const scheduleAsyncSearch = React.useCallback(
    (query: string, immediate = false) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
      if (!onSearchRef.current) return
      if (immediate || debounceMs <= 0) {
        runAsyncSearch(query)
        return
      }
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null
        runAsyncSearch(query)
      }, debounceMs)
    },
    [debounceMs, runAsyncSearch]
  )

  const setSearch = React.useCallback(
    (next: string) => {
      setSearchState(next)
      if (onSearchRef.current) scheduleAsyncSearch(next)
    },
    [scheduleAsyncSearch]
  )

  const setOpen = React.useCallback(
    (next: boolean, eventDetails?: unknown) => {
      if (disabled && next) return
      if (!isOpenControlled) {
        setUncontrolledOpen(next)
      }
      if (next) {
        if (onSearchRef.current && searchOnOpen && minChars === 0) {
          scheduleAsyncSearch("", true)
        }
      } else {
        setSearchState("")
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current)
          timerRef.current = null
        }
      }
      ;(
        onOpenChange as
          | ((open: boolean, details?: unknown) => void)
          | undefined
      )?.(next, eventDetails)
    },
    [disabled, isOpenControlled, minChars, onOpenChange, scheduleAsyncSearch, searchOnOpen]
  )

  const resolvedItems = (asyncItems ?? items) as
    | ComboboxPrimitive.Root.Props<Value, Multiple>["items"]
    | undefined

  const valueKeyFn = valueKey as string | ((item: unknown) => string) | undefined
  const labelKeyFn = labelKey as string | ((item: unknown) => string) | undefined

  // Cache `key -> label` across searches so already-selected values retain their
  // human-readable label even after a subsequent search replaces `items`.
  const labelCacheRef = React.useRef<Map<string, string>>(new Map())

  React.useMemo(() => {
    const ingestList = (list: readonly unknown[] | undefined) => {
      if (!list) return
      for (const entry of list) {
        if (isGroupObject(entry)) {
          ingestList(entry.items)
          continue
        }
        if (entry && typeof entry === "object") {
          const key = extractItemValue(entry, valueKeyFn)
          const label = extractItemLabel(entry, labelKeyFn, valueKeyFn)
          if (key && label) labelCacheRef.current.set(key, label)
        }
      }
    }
    ingestList(fallbackItems as readonly unknown[] | undefined)
    ingestList(items as readonly unknown[] | undefined)
    ingestList(asyncItems as readonly unknown[] | undefined)
  }, [asyncItems, fallbackItems, items, labelKeyFn, valueKeyFn])

  const hasKeyOrFallback = Boolean(
    valueKey !== undefined ||
      labelKey !== undefined ||
      fallbackLabel !== undefined ||
      (fallbackItems && fallbackItems.length > 0)
  )

  const commitValue = React.useCallback(
    (next: unknown, details: { isCanceled: boolean }) => {
      ;(
        onValueChange as
          | ((val: unknown, details: { isCanceled: boolean }) => void)
          | undefined
      )?.(next, details)
      if (!isValueControlled && !details.isCanceled) {
        setUncontrolledValue(next)
      }
    },
    [isValueControlled, onValueChange]
  )

  const getLabel = React.useCallback(
    (item: unknown) => {
      if (item === null || item === undefined) return ""
      if (itemToStringLabel) return itemToStringLabel(item as never)
      if (typeof item === "string" || typeof item === "number") {
        const key = String(item)
        const cached = labelCacheRef.current.get(key)
        if (cached !== undefined) return cached
        const fb = resolveFallbackText(key, fallbackLabel)
        if (fb !== undefined) return fb
        return key
      }
      if (labelKeyFn || valueKeyFn) {
        return extractItemLabel(item, labelKeyFn, valueKeyFn)
      }
      return getItemSearchText(item)
    },
    [fallbackLabel, itemToStringLabel, labelKeyFn, valueKeyFn]
  )

  const effectiveItemToStringLabel = React.useMemo(() => {
    if (itemToStringLabel) return itemToStringLabel
    if (!hasKeyOrFallback) return undefined
    return (item: unknown) => getLabel(item)
  }, [getLabel, hasKeyOrFallback, itemToStringLabel])

  const effectiveItemToStringValue = React.useMemo(() => {
    if (itemToStringValue) return itemToStringValue
    if (!valueKeyFn) return undefined
    return (item: unknown) => extractItemValue(item, valueKeyFn)
  }, [itemToStringValue, valueKeyFn])

  const effectiveIsItemEqualToValue = React.useMemo(() => {
    if (isItemEqualToValue) return isItemEqualToValue
    if (!valueKeyFn) return undefined
    return (item: unknown, selected: unknown) =>
      Object.is(item, selected) ||
      (item != null &&
        selected != null &&
        extractItemValue(item, valueKeyFn) ===
          extractItemValue(selected, valueKeyFn))
  }, [isItemEqualToValue, valueKeyFn])

  const isSameItem = React.useCallback(
    (item: unknown, selected: unknown) =>
      Object.is(item, selected) ||
      Boolean(
        effectiveIsItemEqualToValue &&
          item != null &&
          selected != null &&
          effectiveIsItemEqualToValue(item as never, selected as never)
      ),
    [effectiveIsItemEqualToValue]
  )

  const isSelected = React.useCallback(
    (itemValue: unknown) =>
      isMultiple
        ? Array.isArray(currentValue) &&
          currentValue.some((v) => isSameItem(itemValue, v))
        : isSameItem(itemValue, currentValue),
    [currentValue, isMultiple, isSameItem]
  )

  const selectItem = React.useCallback(
    (itemValue: unknown) => {
      if (disabled) return
      if (isMultiple) {
        const list = Array.isArray(currentValue) ? [...currentValue] : []
        const idx = list.findIndex((v) => isSameItem(itemValue, v))
        if (idx >= 0) {
          list.splice(idx, 1)
        } else {
          list.push(itemValue)
        }
        commitValue(list, createChangeDetails("item-press"))
      } else {
        commitValue(itemValue, createChangeDetails("item-press"))
        setOpen(false)
      }
    },
    [commitValue, currentValue, disabled, isMultiple, isSameItem, setOpen]
  )

  const removeItem = React.useCallback(
    (itemValue: unknown) => {
      if (disabled) return
      if (isMultiple) {
        const list = Array.isArray(currentValue)
          ? currentValue.filter((v) => !isSameItem(itemValue, v))
          : []
        commitValue(list, createChangeDetails("chip-remove-press"))
      } else {
        commitValue(null, createChangeDetails("chip-remove-press"))
      }
    },
    [commitValue, currentValue, disabled, isMultiple, isSameItem]
  )

  const clearValue = React.useCallback(() => {
    if (disabled) return
    commitValue(isMultiple ? [] : null, createChangeDetails("clear-press"))
  }, [commitValue, disabled, isMultiple])

  const filteredItems = React.useMemo(
    () =>
      hasAsyncSearch
        ? ((resolvedItems as readonly unknown[] | undefined) ?? [])
        : filterItemsByQuery(
            resolvedItems as readonly unknown[] | undefined,
            search,
            getLabel
          ),
    [getLabel, hasAsyncSearch, resolvedItems, search]
  )

  const page = useDrawerPage({
    enabled: isMobile,
    open: currentOpen,
    onOpenChange: setOpen,
  })

  const ctxValue = React.useMemo<ComboboxMobileContextValue>(
    () => ({
      isMobile,
      page,
      open: currentOpen,
      setOpen,
      multiple: isMultiple,
      disabled,
      value: currentValue,
      selectItem,
      removeItem,
      clearValue,
      search,
      setSearch,
      items: resolvedItems as readonly unknown[] | undefined,
      filteredItems,
      getLabel,
      isSelected,
      placeholder,
      setPlaceholder,
      loading,
    }),
    [
      clearValue,
      currentOpen,
      currentValue,
      disabled,
      filteredItems,
      getLabel,
      isMobile,
      isMultiple,
      isSelected,
      loading,
      page,
      placeholder,
      removeItem,
      resolvedItems,
      search,
      selectItem,
      setOpen,
      setSearch,
    ]
  )

  if (isMobile) {
    return (
      <ComboboxMobileContext.Provider value={ctxValue}>
        <FormValue
          name={name}
          value={
            isMultiple
              ? (Array.isArray(currentValue) ? currentValue : []).map((item) =>
                  toFormValue(item, effectiveItemToStringValue as ((item: never) => string) | undefined)
                )
              : toFormValue(currentValue, effectiveItemToStringValue as ((item: never) => string) | undefined)
          }
          required={required}
          disabled={disabled}
          form={form}
        />
        {page ? (
          children
        ) : (
          <Drawer
            open={currentOpen}
            onOpenChange={setOpen}
            swipeDirection="down"
            showSwipeHandle
          >
            {children}
          </Drawer>
        )}
      </ComboboxMobileContext.Provider>
    )
  }

  return (
    <ComboboxMobileContext.Provider value={ctxValue}>
      <ComboboxPrimitive.Root
        items={resolvedItems}
        // One value for both layouts, so it survives a change of window width
        value={currentValue as typeof controlledValue}
        onValueChange={commitValue as typeof onValueChange}
        open={controlledOpen}
        defaultOpen={defaultOpen}
        onOpenChange={(next, details) => setOpen(next, details)}
        filter={filter !== undefined ? filter : hasAsyncSearch ? null : undefined}
        onInputValueChange={(nextInput, details) => {
          onInputValueChange?.(nextInput, details)
          if (
            hasAsyncSearch &&
            details.reason !== "item-press" &&
            details.reason !== "none"
          ) {
            scheduleAsyncSearch(nextInput)
          }
        }}
        multiple={multiple}
        disabled={disabled}
        name={name}
        form={form}
        required={required}
        itemToStringLabel={
          effectiveItemToStringLabel as ComboboxPrimitive.Root.Props<
            Value,
            Multiple
          >["itemToStringLabel"]
        }
        itemToStringValue={
          effectiveItemToStringValue as ComboboxPrimitive.Root.Props<
            Value,
            Multiple
          >["itemToStringValue"]
        }
        isItemEqualToValue={
          effectiveIsItemEqualToValue as ComboboxPrimitive.Root.Props<
            Value,
            Multiple
          >["isItemEqualToValue"]
        }
        {...props}
      >
        {children}
      </ComboboxPrimitive.Root>
    </ComboboxMobileContext.Provider>
  )
}

function ComboboxValue({ children, ...props }: ComboboxPrimitive.Value.Props) {
  const ctx = useComboboxMobile()

  if (ctx?.isMobile) {
    if (typeof children === "function") {
      return <>{children(ctx.value as never)}</>
    }
    return (
      <>
        {children ??
          (Array.isArray(ctx.value) ? ctx.value : [ctx.value])
            .map(ctx.getLabel)
            .filter(Boolean)
            .join(", ")}
      </>
    )
  }

  return (
    <ComboboxPrimitive.Value data-slot="combobox-value" {...props}>
      {children}
    </ComboboxPrimitive.Value>
  )
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  const ctx = useComboboxMobile()

  if (ctx?.isMobile) {
    return (
      <ComboboxMobileTrigger
        data-slot="combobox-trigger"
        className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
        {...(props as React.ComponentProps<typeof DrawerTrigger>)}
      >
        {children}
        <DrawerPageChevron>
          <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
        </DrawerPageChevron>
      </ComboboxMobileTrigger>
    )
  }

  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </ComboboxPrimitive.Trigger>
  )
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  const ctx = useComboboxMobile()
  const t = useLiquidGlassTranslation("combobox", COMBOBOX_MESSAGES)

  if (ctx?.isMobile) {
    return (
      <Button
        glass={false}
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={t.clearSelection}
        data-slot="combobox-clear"
        className={cn("size-6 rounded-full p-0", className)}
        onClick={(e) => {
          e.stopPropagation()
          ctx.clearValue()
        }}
      >
        <XIcon className="pointer-events-none size-3.5" />
      </Button>
    )
  }

  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn("rounded-full", className)}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  )
}

export interface ComboboxInputProps extends ComboboxPrimitive.Input.Props {
  showTrigger?: boolean
  showClear?: boolean
  /**
   * Enable Apple 27 Liquid Glass field surface.
   * @default true
   */
  glass?: boolean
  /**
   * Placement context; detected automatically inside Liquid Glass surfaces
   * (`over-glass` renders the kit's flat Over-Glass well instead of glass).
   */
  surface?: "default" | "over-glass"
}

function ComboboxInput(props: React.ComponentProps<typeof ComboboxInputImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <ComboboxInputImpl {...props} />
    </LiquidGlassConfig>
  )
}

function ComboboxInputImpl({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  glass,
  surface: surfaceProp,
  placeholder,
  ...props
}: ComboboxInputProps) {
  const ctx = useComboboxMobile()
  const onGlass = useOverGlass()
  const surface = surfaceProp ?? (onGlass ? "over-glass" : "default")
  const resolvedGlass = useInheritedGlass(glass)
  const isGlass = surface !== "over-glass" && resolvedGlass
  const refraction = useLiquidFieldRefraction<HTMLDivElement>(isGlass, undefined)

  React.useEffect(() => {
    if (ctx?.isMobile && placeholder) {
      ctx.setPlaceholder(placeholder)
    }
  }, [ctx, placeholder])

  const t = useLiquidGlassTranslation("combobox", COMBOBOX_MESSAGES)

  if (ctx?.isMobile) {
    const hasValue =
      ctx.value !== null &&
      ctx.value !== undefined &&
      ctx.value !== "" &&
      (!Array.isArray(ctx.value) || ctx.value.length > 0)
    const displayLabel = hasValue
      ? Array.isArray(ctx.value)
        ? ctx.value.map(ctx.getLabel).join(", ")
        : ctx.getLabel(ctx.value)
      : (placeholder ?? t.selectPlaceholder)

    return (
      <>
        <div
          ref={refraction.ref}
          data-slot="combobox-input-shell"
          data-glass={isGlass ? "true" : undefined}
          style={isGlass ? refraction.style : undefined}
          className={cn(
            "relative flex h-11 w-full items-center rounded-full pe-2 ps-4 transition-[background-color,border-color,box-shadow] duration-180 ease-out",
            isGlass
              ? liquidFieldGlassClassName
              : surface === "over-glass"
                ? "bg-black/[0.05] shadow-[inset_0_1px_1px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.08)] dark:bg-white/[0.08] dark:shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.28),0_0_0_0.5px_rgba(255,255,255,0.1)]"
                : "bg-white shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.12)] dark:bg-[#1e1e1e] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.34),0_0_0_0.5px_rgba(255,255,255,0.12)]",
            (disabled || ctx.disabled) && "pointer-events-none opacity-45",
            className
          )}
        >
          <ComboboxMobileTrigger
            type="button"
            // Keeps `<Label htmlFor>` and descriptions of the field working
            id={props.id}
            aria-label={props["aria-label"]}
            aria-labelledby={props["aria-labelledby"]}
            aria-describedby={props["aria-describedby"]}
            aria-invalid={props["aria-invalid"]}
            disabled={disabled || ctx.disabled}
            className={cn(
              "flex h-full min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-start text-[16px] outline-none",
              hasValue ? "text-foreground" : "text-muted-foreground/80"
            )}
          >
            <span className="truncate">{displayLabel}</span>
            {showTrigger && (!showClear || !hasValue) && (
              <span className="me-1.5 shrink-0">
                <DrawerPageChevron>
                  <ChevronDownIcon className="size-4 text-muted-foreground" />
                </DrawerPageChevron>
              </span>
            )}
          </ComboboxMobileTrigger>
          {showClear && hasValue && <ComboboxClear />}
        </div>
        {isGlass ? refraction.portal : null}
      </>
    )
  }

  return (
    <>
      <div
        ref={refraction.ref}
        data-slot="combobox-input-shell"
        data-glass={isGlass ? "true" : undefined}
        style={isGlass ? refraction.style : undefined}
        className={cn(
          "relative w-full rounded-full transition-[background-color,border-color,box-shadow] duration-180 ease-out",
          "has-[[data-slot=input-group-control]:focus-visible]:ring-[3.5px] has-[[data-slot=input-group-control]:focus-visible]:ring-(--liquid-blue)/30",
          isGlass
            ? liquidFieldGlassClassName
            : surface === "over-glass"
              ? "bg-black/[0.05] shadow-[inset_0_1px_1px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.08)] dark:bg-white/[0.08] dark:shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.28),0_0_0_0.5px_rgba(255,255,255,0.1)]"
              : "bg-white shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.12)] dark:bg-[#1e1e1e] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.34),0_0_0_0.5px_rgba(255,255,255,0.12)]",
          className
        )}
      >
        <InputGroup
          glass={false}
          surface="default"
          className="h-11 w-full rounded-full border-transparent bg-transparent shadow-none hover:bg-transparent has-[[data-slot=input-group-control]:focus-visible]:border-transparent has-[[data-slot=input-group-control]:focus-visible]:ring-0 md:h-8.5 dark:bg-transparent dark:shadow-none dark:hover:bg-transparent"
        >
          <ComboboxPrimitive.Input
            placeholder={placeholder}
            render={
              <InputGroupInput
                disabled={disabled}
                className="h-full px-4 text-[16px] md:px-3.5 md:text-[13px]"
              />
            }
            {...props}
          />
          <InputGroupAddon align="inline-end" className="pe-2">
            {ctx?.loading && (
              <Spinner className="me-0.5 size-3.5 text-muted-foreground" />
            )}
            {showTrigger && (
              <InputGroupButton
                size="icon-xs"
                variant="ghost"
                render={<ComboboxTrigger />}
                data-slot="input-group-button"
                className="rounded-full group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
                disabled={disabled}
              />
            )}
            {showClear && <ComboboxClear disabled={disabled} />}
          </InputGroupAddon>
          {children}
        </InputGroup>
      </div>
      {isGlass ? refraction.portal : null}
    </>
  )
}

export interface ComboboxContentProps
  extends Omit<ComboboxPrimitive.Popup.Props, "title">,
    Pick<
      ComboboxPrimitive.Positioner.Props,
      "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
    > {
  /**
   * Enable Apple 27 Liquid Glass optical refraction backdrop.
   * @default true
   */
  glass?: boolean
  /**
   * Optional centered header title displayed inside the iOS 27 bottom drawer on mobile viewports.
   */
  mobileTitle?: React.ReactNode
}

function ComboboxContent(props: React.ComponentProps<typeof ComboboxContentImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <ComboboxContentImpl {...props} />
    </LiquidGlassConfig>
  )
}

function ComboboxContentImpl({
  className,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  anchor,
  glass: glassProp,
  mobileTitle,
  children,
  ...props
}: ComboboxContentProps) {
  const reduceMotion = useLiquidReducedMotion()
  const portalProps = useLiquidGlassPortalProps()
  const glass = useInheritedGlass(glassProp)
  const ctx = useComboboxMobile()
  const page = ctx?.page
  const t = useLiquidGlassTranslation("combobox", COMBOBOX_MESSAGES)

  const mobileList = ctx?.isMobile ? (
    <>
      {/* iOS 27 Integrated Search Field inside Bottom Sheet */}
      <div className="px-4 pb-2.5">
        <div className="flex h-10 items-center gap-2 rounded-full bg-black/[0.06] px-3.5 dark:bg-white/[0.1]">
          {ctx.loading ? (
            <Spinner className="size-4 shrink-0 text-muted-foreground" />
          ) : (
            <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
          )}
          <input
            type="text"
            data-page-search=""
            value={ctx.search}
            onChange={(e) => ctx.setSearch(e.target.value)}
            placeholder={ctx.placeholder || t.searchPlaceholder}
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-foreground caret-(--liquid-blue) outline-none placeholder:text-muted-foreground/80"
          />
          {ctx.search && (
            <button
              type="button"
              aria-label={t.clearSearch}
              onClick={() => ctx.setSearch("")}
              className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-black/[0.12] text-foreground/75 dark:bg-white/[0.18] dark:text-white/80"
            >
              <XIcon className="size-3" />
            </button>
          )}
        </div>
      </div>

      <div
        ref={scrollToSelected}
        role="listbox"
        className={cn(
          // The cards clip their content, so they would shrink instead of letting the list scroll
          "flex flex-col gap-3 overflow-y-auto *:shrink-0 px-4 pt-0.5",
          ctx.multiple
            ? "pb-3"
            : "pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        )}
      >
        {children}
      </div>

      {ctx.multiple && (
        <DrawerFooter className="px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {page ? (
            <Button variant="default" onClick={page.close}>
              {t.done}
            </Button>
          ) : (
            <DrawerClose
              render={<Button variant="default">{t.done}</Button>}
            />
          )}
        </DrawerFooter>
      )}
    </>
  ) : null

  if (ctx && page) {
    return (
      <DrawerPage
        data-slot="combobox-content"
        page={page}
        title={
          mobileTitle ??
          (ctx.multiple ? t.mobileTitleMultiple : t.mobileTitleSingle)
        }
      >
        {mobileList}
      </DrawerPage>
    )
  }

  if (ctx?.isMobile) {
    return (
      <DrawerContent
        data-slot="combobox-content"
        glass={glass}
        backdrop={<LiquidSurfaceBackdrop size="medium" radius={32} bezel={24} openBottom />}
        className={cn(
          "[--drawer-inset:0px] [--drawer-bleed-background:transparent]",
          "rounded-t-[32px]! rounded-b-none! border-0! bg-transparent! text-neutral-900",
          "shadow-[0_-16px_48px_-12px_rgba(0,0,0,0.22),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]",
          "dark:text-white dark:shadow-[0_-20px_56px_-12px_rgba(0,0,0,0.68),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]",
          "after:hidden",
          className,
          // Sizes of the floating desktop menu do not apply to the sheet
          "w-auto! max-w-none! max-h-(--drawer-content-max-height)"
        )}
      >
        <DrawerHeader className="items-center px-5 pt-3 pb-2 text-center">
          <DrawerTitle className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
            {mobileTitle ??
              (ctx.multiple ? t.mobileTitleMultiple : t.mobileTitleSingle)}
          </DrawerTitle>
        </DrawerHeader>

        {mobileList}
      </DrawerContent>
    )
  }

  return (
    <ComboboxPrimitive.Portal {...portalProps}>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50 outline-none"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          data-glass={glass ? "true" : "false"}
          {...liquidOpaqueSurfaceProps(!glass)}
          className={cn(
            "group/combobox-content relative isolate max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(6))] origin-(--transform-origin) overflow-hidden rounded-[22px] outline-none md:rounded-[18px]",
            "data-[chips=true]:min-w-(--anchor-width)",
            "bg-transparent text-neutral-900 dark:text-white",
            "shadow-[0_18px_46px_-8px_rgba(0,0,0,0.22),0_4px_14px_-2px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92),inset_0_-0.5px_0_rgba(255,255,255,0.35)]",
            "dark:shadow-[0_20px_52px_-8px_rgba(0,0,0,0.62),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(255,255,255,0.06)]",
            "duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] data-starting-style:opacity-0 data-ending-style:opacity-0",
            reduceMotion
              ? "transition-opacity"
              : "transition-[transform,opacity] data-starting-style:scale-[0.96] data-ending-style:scale-[0.97]",
            className
          )}
          {...props}
        >
          <LiquidOpaqueSurface enabled={!glass}>
            <LiquidSurfaceBackdrop radius={20} bezel={16} size="menu" />
          </LiquidOpaqueSurface>
          <OverGlass opaque={!glass}>{children}</OverGlass>
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

function ComboboxList({
  className,
  children,
  ...props
}: ComboboxPrimitive.List.Props) {
  const ctx = useComboboxMobile()

  if (ctx?.isMobile) {
    const rendered =
      typeof children === "function"
        ? ctx.filteredItems.map((item, idx) =>
            (children as (item: unknown, index: number) => React.ReactNode)(
              item,
              idx
            )
          )
        : children

    const childArray = React.Children.toArray(rendered)
    if (childArray.length === 0) return null

    const hasGroups = childArray.some(
      (child) =>
        React.isValidElement(child) &&
        (child.type as { displayName?: string } | null)?.displayName ===
          "ComboboxGroup"
    )

    if (hasGroups) {
      return (
        <div
          data-slot="combobox-list"
          className={cn("flex flex-col gap-3", className)}
        >
          {rendered}
        </div>
      )
    }

    return (
      <div
        data-slot="combobox-list"
        className={cn(
          "overflow-hidden rounded-2xl bg-black/[0.04] divide-y divide-black/[0.06] dark:bg-white/[0.07] dark:divide-white/[0.08]",
          className
        )}
      >
        {rendered}
      </div>
    )
  }

  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 data-empty:p-0",
        className
      )}
      {...props}
    >
      {children}
    </ComboboxPrimitive.List>
  )
}

function ComboboxItem({
  className,
  children,
  value,
  disabled,
  ...props
}: ComboboxPrimitive.Item.Props) {
  const ctx = useComboboxMobile()

  if (ctx?.isMobile) {
    const isSelected = ctx.isSelected(value)

    return (
      <button
        type="button"
        role="option"
        aria-selected={isSelected}
        disabled={disabled}
        data-slot="combobox-item"
        data-selected={isSelected ? "" : undefined}
        onClick={() => ctx.selectItem(value)}
        className={cn(
          "flex min-h-[50px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start text-[16px] font-normal text-foreground transition-colors outline-none select-none",
          "active:bg-black/[0.06] dark:active:bg-white/[0.1]",
          isSelected && "font-medium text-(--liquid-blue)",
          "disabled:pointer-events-none disabled:opacity-40",
          className
        )}
      >
        <span className="flex flex-1 items-center gap-2.5 truncate">
          {children}
        </span>
        {isSelected ? (
          <CheckIcon className="size-[18px] shrink-0 text-(--liquid-blue) stroke-[2.25]" />
        ) : null}
      </button>
    )
  }

  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      value={value}
      disabled={disabled}
      className={cn(
        "relative flex min-h-10 w-full cursor-default items-center gap-2 rounded-[12px] py-2 pe-9 ps-3 text-[15px] outline-hidden select-none transition-colors duration-120 md:min-h-7.5 md:rounded-[9px] md:py-1.5 md:pe-8 md:ps-2.5 md:text-[13px]",
        "data-highlighted:bg-(--liquid-blue) data-highlighted:text-white",
        "data-disabled:pointer-events-none data-disabled:opacity-45",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute end-2.5 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none size-4 stroke-[2.2]" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

const ComboboxGroupItemsContext = React.createContext<readonly unknown[] | null>(
  null
)

function ComboboxGroup({
  className,
  items,
  children,
  ...props
}: ComboboxPrimitive.Group.Props) {
  const ctx = useComboboxMobile()

  if (ctx?.isMobile) {
    const labelNodes: React.ReactNode[] = []
    const bodyNodes: React.ReactNode[] = []

    React.Children.forEach(children, (child) => {
      if (
        React.isValidElement(child) &&
        (child.type as { displayName?: string } | null)?.displayName ===
          "ComboboxLabel"
      ) {
        labelNodes.push(child)
      } else {
        bodyNodes.push(child)
      }
    })

    return (
      <ComboboxGroupItemsContext.Provider
        value={(items as readonly unknown[] | undefined) ?? null}
      >
        <div
          data-slot="combobox-group"
          role="group"
          className={cn("flex flex-col gap-1.5", className)}
        >
          {labelNodes}
          <div className="overflow-hidden rounded-2xl bg-black/[0.04] divide-y divide-black/[0.06] dark:bg-white/[0.07] dark:divide-white/[0.08]">
            {bodyNodes}
          </div>
        </div>
      </ComboboxGroupItemsContext.Provider>
    )
  }

  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      items={items}
      className={cn(className)}
      {...props}
    >
      {children}
    </ComboboxPrimitive.Group>
  )
}
ComboboxGroup.displayName = "ComboboxGroup"

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  const ctx = useComboboxMobile()

  if (ctx?.isMobile) {
    return (
      <div
        data-slot="combobox-label"
        className={cn(
          "px-2 pt-0.5 text-[13px] font-semibold tracking-[-0.01em] text-foreground/85",
          className
        )}
        {...(props as React.ComponentProps<"div">)}
      />
    )
  }

  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn(
        "px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground/85",
        className
      )}
      {...props}
    />
  )
}
ComboboxLabel.displayName = "ComboboxLabel"

function ComboboxCollection({
  children,
  ...props
}: ComboboxPrimitive.Collection.Props) {
  const ctx = useComboboxMobile()
  const groupItems = React.useContext(ComboboxGroupItemsContext)

  if (ctx?.isMobile) {
    if (typeof children === "function" && groupItems) {
      return (
        <>
          {groupItems.map((item, idx) =>
            (children as (item: unknown, index: number) => React.ReactNode)(
              item,
              idx
            )
          )}
        </>
      )
    }
    return <>{typeof children === "function" ? null : children}</>
  }

  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props}>
      {children}
    </ComboboxPrimitive.Collection>
  )
}

function ComboboxEmpty({
  className,
  children,
  ...props
}: ComboboxPrimitive.Empty.Props) {
  const ctx = useComboboxMobile()
  const t = useLiquidGlassTranslation("combobox", COMBOBOX_MESSAGES)

  if (ctx?.isMobile) {
    if (ctx.loading && ctx.filteredItems.length === 0) {
      return (
        <div
          data-slot="combobox-loading"
          className={cn(
            "flex w-full items-center justify-center gap-2 py-8 text-center text-[14px] text-muted-foreground",
            className
          )}
        >
          <Spinner className="size-4" />
          <span>{t.loading}</span>
        </div>
      )
    }
    if (ctx.filteredItems.length > 0) return null
    return (
      <div
        data-slot="combobox-empty"
        className={cn(
          "w-full py-8 text-center text-[14px] text-muted-foreground",
          className
        )}
      >
        {children}
      </div>
    )
  }

  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "hidden w-full justify-center py-6 text-center text-[13px] text-muted-foreground group-data-empty/combobox-content:flex",
        className
      )}
      {...props}
    >
      {ctx?.loading ? (
        <span className="inline-flex items-center gap-2">
          <Spinner className="size-3.5" />
          <span>{t.loading}</span>
        </span>
      ) : (
        children
      )}
    </ComboboxPrimitive.Empty>
  )
}

function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props) {
  const ctx = useComboboxMobile()

  if (ctx?.isMobile) {
    return (
      <div
        data-slot="combobox-separator"
        role="separator"
        className={cn("h-px bg-black/[0.06] dark:bg-white/[0.08]", className)}
      />
    )
  }

  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn(
        "mx-2 my-1 h-px bg-black/[0.07] dark:bg-white/[0.1]",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChips(props: React.ComponentProps<typeof ComboboxChipsImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <ComboboxChipsImpl {...props} />
    </LiquidGlassConfig>
  )
}

function ComboboxChipsImpl({
  className,
  glass: glassProp,
  surface: surfaceProp,
  ref,
  style,
  children,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> &
  ComboboxPrimitive.Chips.Props & {
    /**
     * Shared Liquid Glass `Regular - Small` field material (same as glass
     * `Input` / `ComboboxInput`); never stacked on an Over-Glass surface.
     * @default true
     */
    glass?: boolean
    /** Placement context; detected automatically inside glass surfaces. */
    surface?: "default" | "over-glass"
  }) {
  const ctx = useComboboxMobile()
  const onGlass = useOverGlass()
  const surface = surfaceProp ?? (onGlass ? "over-glass" : "default")
  const resolvedGlass = useInheritedGlass(glassProp)
  const glass = surface !== "over-glass" && resolvedGlass
  const refraction = useLiquidFieldRefraction<HTMLDivElement>(glass,
    ref as React.Ref<HTMLDivElement> | undefined)
  const glassStyle = glass ? { ...refraction.style, ...style } : style

  if (ctx?.isMobile) {
    const openList = (trigger: HTMLElement) => {
      if (ctx.disabled) return
      if (ctx.page) ctx.page.show(trigger)
      else ctx.setOpen(true)
    }
    return (
      <>
        <div
          ref={refraction.ref}
          style={glassStyle as React.CSSProperties | undefined}
          role="button"
          tabIndex={ctx.disabled ? -1 : 0}
          data-slot="combobox-chips"
          data-glass={glass ? "true" : "false"}
          data-surface={surface}
          onClick={(e) => openList(e.currentTarget)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              openList(e.currentTarget)
            }
          }}
          className={cn(
            "flex min-h-11 w-full cursor-pointer flex-wrap items-center gap-1.5 rounded-[22px] px-3 py-1.5 text-[15px] transition-[background-color,border-color,box-shadow] duration-180",
            glass
              ? liquidFieldGlassClassName
              : surface === "over-glass"
                ? "bg-black/[0.05] shadow-[inset_0_1px_1px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.08)] dark:bg-white/[0.08] dark:shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.28),0_0_0_0.5px_rgba(255,255,255,0.1)]"
                : "bg-white shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1e1e1e] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.34),0_0_0_0.5px_rgba(255,255,255,0.12)]",
            className
          )}
        >
          {children}
        </div>
        {glass ? refraction.portal : null}
      </>
    )
  }

  return (
    <>
      <ComboboxPrimitive.Chips
        ref={refraction.ref}
        style={glassStyle}
        data-slot="combobox-chips"
        data-glass={glass ? "true" : "false"}
        data-surface={surface}
        className={cn(
          "flex min-h-11 flex-wrap items-center gap-1.5 rounded-[22px] px-3 py-1.5 text-[15px] transition-[background-color,border-color,box-shadow] duration-180 md:min-h-9 md:rounded-[18px] md:px-2.5 md:text-[13px]",
          "focus-within:ring-[3.5px] focus-within:ring-(--liquid-blue)/30",
          "has-aria-invalid:ring-[3px] has-aria-invalid:ring-(--liquid-red)/25",
          glass
            ? liquidFieldGlassClassName
            : surface === "over-glass"
              ? "bg-black/[0.05] shadow-[inset_0_1px_1px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.08)] dark:bg-white/[0.08] dark:shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.28),0_0_0_0.5px_rgba(255,255,255,0.1)]"
              : "bg-white shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1e1e1e] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.34),0_0_0_0.5px_rgba(255,255,255,0.12)]",
          className
        )}
        {...props}
      >
        {children}
      </ComboboxPrimitive.Chips>
      {glass ? refraction.portal : null}
    </>
  )
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean
}) {
  const ctx = useComboboxMobile()

  const t = useLiquidGlassTranslation("combobox", COMBOBOX_MESSAGES)

  if (ctx?.isMobile) {
    return (
      <span
        data-slot="combobox-chip"
        className={cn(
          "inline-flex h-7 w-fit items-center justify-center gap-1 rounded-full bg-black/[0.07] px-2.5 text-[13px] font-medium whitespace-nowrap text-foreground dark:bg-white/[0.14]",
          showRemove && "pe-1",
          className
        )}
      >
        {children}
        {showRemove && (
          <button
            type="button"
            aria-label={t.removeTag}
            data-slot="combobox-chip-remove"
            onClick={(e) => {
              e.stopPropagation()
              ctx.removeItem(children)
            }}
            className="inline-flex size-5 items-center justify-center rounded-full opacity-65 hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/15"
          >
            <XIcon className="pointer-events-none size-3" />
          </button>
        )}
      </span>
    )
  }

  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        "inline-flex h-6.5 w-fit items-center justify-center gap-1 rounded-full bg-black/[0.07] px-2.5 text-[12px] font-medium whitespace-nowrap text-foreground dark:bg-white/[0.14]",
        "has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50",
        "has-data-[slot=combobox-chip-remove]:pe-1",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          render={<Button glass={false} variant="ghost" size="icon-xs" />}
          className="size-4.5 rounded-full opacity-60 hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/15"
          data-slot="combobox-chip-remove"
        >
          <XIcon className="pointer-events-none size-3" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  )
}

function ComboboxChipsInput({
  className,
  placeholder,
  ...props
}: ComboboxPrimitive.Input.Props) {
  const ctx = useComboboxMobile()

  React.useEffect(() => {
    if (ctx?.isMobile && placeholder) {
      ctx.setPlaceholder(placeholder)
    }
  }, [ctx, placeholder])

  const t = useLiquidGlassTranslation("combobox", COMBOBOX_MESSAGES)

  if (ctx?.isMobile) {
    const isEmpty = !Array.isArray(ctx.value) || ctx.value.length === 0
    return (
      <span
        data-slot="combobox-chip-input"
        className={cn(
          "min-w-16 flex-1 px-1 text-[15px] text-muted-foreground/80",
          className
        )}
      >
        {isEmpty ? placeholder || t.multiplePlaceholder : t.addMorePlaceholder}
      </span>
    )
  }

  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      placeholder={placeholder}
      className={cn(
        "min-w-20 flex-1 bg-transparent caret-(--liquid-blue) outline-none placeholder:text-muted-foreground/75",
        className
      )}
      {...props}
    />
  )
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

/**
 * Resolves the display label for a selected Combobox value inside `<Combobox>`
 * (checking the internal async label cache and `fallbackLabel` automatically).
 */
function useComboboxLabel() {
  const ctx = useComboboxMobile()
  return React.useCallback(
    (item: unknown) => (ctx ? ctx.getLabel(item) : getItemSearchText(item)),
    [ctx]
  )
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  ComboboxClear,
  useComboboxAnchor,
  useComboboxLabel,
}
