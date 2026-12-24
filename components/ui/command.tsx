"use client"

import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { cn } from "cn"
import { CheckIcon, ChevronUpIcon, SearchIcon } from "lucide-react"

import { useDrawerPage } from "@/hooks/use-drawer-page"
import { useIsMobile, useIsMobileLayout } from "@/hooks/use-mobile"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerPage,
  DrawerPageChevron,
  DrawerPageTrigger,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"

export interface CommandMessages {
  title: string
  description: string
  mobileTriggerPlaceholder: string
}

const COMMAND_MESSAGES: Record<LiquidGlassLocale, CommandMessages> = {
  en: { title: "Command Palette", description: "Type a keyword to search or run a command…", mobileTriggerPlaceholder: "Search commands or apps…" },
  "zh-CN": { title: "命令面板", description: "输入关键词以快速搜索或执行命令…", mobileTriggerPlaceholder: "搜索命令或应用…" },
  "zh-TW": { title: "命令面板", description: "輸入關鍵字以快速搜尋或執行命令…", mobileTriggerPlaceholder: "搜尋命令或應用…" },
  ja: { title: "コマンドパレット", description: "キーワードを入力してコマンドを検索または実行…", mobileTriggerPlaceholder: "コマンドやアプリを検索…" },
  ko: { title: "명령 팔레트", description: "키워드를 입력하여 명령을 검색하거나 실행하세요…", mobileTriggerPlaceholder: "명령 또는 앱 검색…" },
  es: { title: "Paleta de comandos", description: "Escribe una palabra clave para buscar o ejecutar un comando…", mobileTriggerPlaceholder: "Buscar comandos o aplicaciones…" },
  fr: { title: "Palette de commandes", description: "Saisissez un mot-clé pour rechercher ou exécuter une commande…", mobileTriggerPlaceholder: "Rechercher des commandes ou apps…" },
  de: { title: "Befehlspalette", description: "Suchbegriff eingeben, um Befehle zu suchen oder auszuführen…", mobileTriggerPlaceholder: "Befehle oder Apps suchen…" },
  pt: { title: "Paleta de comandos", description: "Digite uma palavra-chave para pesquisar ou executar um comando…", mobileTriggerPlaceholder: "Pesquisar comandos ou apps…" },
  ru: { title: "Палитра команд", description: "Введите ключевое слово для поиска или запуска команды…", mobileTriggerPlaceholder: "Поиск команд или приложений…" },
  it: { title: "Riquadro comandi", description: "Digita una parola chiave per cercare o eseguire un comando…", mobileTriggerPlaceholder: "Cerca comandi o app…" },
  ar: { title: "لوحة الأوامر", description: "اكتب كلمة للبحث عن أمر أو تنفيذه…", mobileTriggerPlaceholder: "البحث عن الأوامر أو التطبيقات…" },
}
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  liquidFieldGlassClassName,
  useLiquidFieldRefraction,
  useOverGlass,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import { Spinner } from "@/components/ui/spinner"

interface CommandContextValue {
  inDialog: boolean
  isMobileSheet: boolean
  closeMobileSheet?: () => void
  loading?: boolean
  notifySearch?: (query: string) => void
}

const CommandContext = React.createContext<CommandContextValue>({
  inDialog: false,
  isMobileSheet: false,
})

function useCommandContext() {
  return React.useContext(CommandContext)
}

export interface CommandProps
  extends React.ComponentProps<typeof CommandPrimitive> {
  /**
   * Enable Apple 27 Liquid Glass optical refraction backdrop for standalone Command panels.
   * Automatically disabled inside `<CommandDialog>` (which already hosts a `LiquidSurfaceBackdrop`).
   * @default true
   */
  glass?: boolean
  /**
   * On mobile viewports (`< 768px`), collapse standalone `<Command>` into an iOS 27 Liquid Glass
   * search trigger that opens the command palette inside a bottom swipeable Drawer.
   * @default true
   */
  mobileDrawer?: boolean
  /**
   * Placeholder text shown on the mobile search bar trigger when `mobileDrawer` is active.
   * @default "搜索命令或应用…"
   */
  mobileTriggerPlaceholder?: string
  /**
   * Centered title shown at the top of the mobile bottom Drawer.
   * @default "命令面板"
   */
  mobileTitle?: React.ReactNode
  /**
   * Async or sync remote search callback invoked when the input value changes (debounced).
   * Automatically tracks loading state, discards stale requests, and sets `shouldFilter={false}`
   * unless `shouldFilter` is explicitly specified.
   */
  onSearch?: (query: string) => Promise<void> | void
  /** External loading state override (merged with pending async `onSearch`). */
  loading?: boolean
  /** Debounce delay in ms before calling `onSearch`. @default 250 */
  debounceMs?: number
  /** Minimum characters required before calling `onSearch`. @default 0 */
  minChars?: number
}

function Command({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof CommandRoot> & LiquidGlassTextProps<CommandMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="command"
      locale={locale}
      messages={messages}
    >
      <CommandRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function CommandRoot({
  className,
  glass: glassProp,
  mobileDrawer = true,
  mobileTriggerPlaceholder,
  mobileTitle,
  onSearch,
  loading: externalLoading = false,
  debounceMs = 250,
  minChars = 0,
  shouldFilter,
  children,
  ...props
}: CommandProps) {
  const glass = useInheritedGlass(glassProp)
  const t = useLiquidGlassTranslation("command", COMMAND_MESSAGES)
  const resolvedTriggerPlaceholder =
    mobileTriggerPlaceholder ?? t.mobileTriggerPlaceholder
  const resolvedMobileTitle = mobileTitle ?? t.title
  const isMobileLayout = useIsMobileLayout()
  const parentCtx = useCommandContext()
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [internalLoading, setInternalLoading] = React.useState(false)
  const loading = Boolean(externalLoading || internalLoading || parentCtx.loading)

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

  const notifySearch = React.useCallback(
    (query: string) => {
      parentCtx.notifySearch?.(query)
      const fn = onSearchRef.current
      if (!fn) return
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
      if (minChars > 0 && query.trim().length < minChars) {
        requestIdRef.current++
        setInternalLoading(false)
        return
      }
      const run = () => {
        const reqId = ++requestIdRef.current
        const outcome = fn(query)
        if (outcome && typeof (outcome as Promise<unknown>).then === "function") {
          setInternalLoading(true)
          Promise.resolve(outcome)
            .catch(() => {})
            .finally(() => {
              if (mountedRef.current && requestIdRef.current === reqId) {
                setInternalLoading(false)
              }
            })
        }
      }
      if (debounceMs <= 0) {
        run()
      } else {
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null
          run()
        }, debounceMs)
      }
    },
    [debounceMs, minChars, parentCtx]
  )

  const resolvedShouldFilter =
    shouldFilter !== undefined ? shouldFilter : onSearch ? false : undefined

  const canWrapMobileDrawer = !parentCtx.inDialog && mobileDrawer
  const layoutPending = canWrapMobileDrawer && isMobileLayout === null
  const shouldWrapMobileDrawer = canWrapMobileDrawer && isMobileLayout === true
  // The mobile search-bar trigger is glass when standalone and the kit's flat
  // Over-Glass well on a Liquid Glass surface (no glass on glass)
  const onGlass = useOverGlass()
  const glassTrigger = glass && !onGlass
  const refraction = useLiquidFieldRefraction<HTMLButtonElement>(
    shouldWrapMobileDrawer && glassTrigger
  )

  // Inside a bottom drawer the palette is its next page
  const page = useDrawerPage({
    enabled: shouldWrapMobileDrawer,
    open: drawerOpen,
    onOpenChange: setDrawerOpen,
  })

  const mobileSheetCtx = React.useMemo<CommandContextValue>(
    () => ({
      inDialog: true,
      isMobileSheet: true,
      closeMobileSheet: () => setDrawerOpen(false),
      loading,
      notifySearch,
    }),
    [loading, notifySearch]
  )

  const desktopCtx = React.useMemo<CommandContextValue>(
    () => ({
      ...parentCtx,
      loading,
      notifySearch,
    }),
    [loading, notifySearch, parentCtx]
  )

  const mobileTriggerClassName = cn(
    "flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-full px-4 text-start text-[15px] text-muted-foreground/85 outline-none transition-colors",
    glassTrigger
      ? liquidFieldGlassClassName
      : onGlass
        ? "bg-(--liquid-fill-over-glass) active:bg-(--liquid-fill-over-glass-pressed)"
        : "bg-white shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1e1e1e] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.34),0_0_0_0.5px_rgba(255,255,255,0.12)]",
    className
  )
  const mobileTriggerChildren = (
    <>
      <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
      <span className="flex-1 truncate">{resolvedTriggerPlaceholder}</span>
      <DrawerPageChevron>
        <ChevronUpIcon className="size-4 shrink-0 text-muted-foreground/70" />
      </DrawerPageChevron>
    </>
  )

  if (shouldWrapMobileDrawer) {
    const triggerProps = {
      ref: refraction.ref,
      type: "button",
      "data-slot": "command-mobile-trigger",
      "data-surface": onGlass ? "over-glass" : "default",
      style: glassTrigger ? refraction.style : undefined,
      className: mobileTriggerClassName,
      children: mobileTriggerChildren,
    } as const
    const palette = (
      <CommandContext.Provider value={mobileSheetCtx}>
        <CommandPrimitive
          data-slot="command"
          data-mobile-sheet="true"
          shouldFilter={resolvedShouldFilter}
          className="flex size-full flex-col overflow-hidden bg-transparent text-inherit outline-none"
          {...props}
        >
          {children}
        </CommandPrimitive>
      </CommandContext.Provider>
    )

    if (page) {
      return (
        <>
          <DrawerPageTrigger page={page} {...triggerProps} />
          {glassTrigger ? refraction.portal : null}
          <DrawerPage
            data-slot="command-mobile-content"
            page={page}
            title={resolvedMobileTitle}
          >
            {palette}
          </DrawerPage>
        </>
      )
    }

    return (
      <Drawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        swipeDirection="down"
        showSwipeHandle
      >
        <DrawerTrigger {...triggerProps} />
        {glassTrigger ? refraction.portal : null}
        <DrawerContent
          data-slot="command-mobile-content"
          glass={glass}
          backdrop={<LiquidSurfaceBackdrop size="medium" radius={32} bezel={24} openBottom />}
          className={cn(
            "[--drawer-inset:0px] [--drawer-bleed-background:transparent]",
            "rounded-t-[32px]! rounded-b-none! border-0! bg-transparent! text-neutral-900",
            "shadow-[0_-16px_48px_-12px_rgba(0,0,0,0.22),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]",
            "dark:text-white dark:shadow-[0_-20px_56px_-12px_rgba(0,0,0,0.68),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]",
            "after:hidden"
          )}
        >
          <DrawerHeader className="items-center px-5 pt-3 pb-1 text-center">
            <DrawerTitle className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
              {resolvedMobileTitle}
            </DrawerTitle>
          </DrawerHeader>
          {palette}
        </DrawerContent>
      </Drawer>
    )
  }

  // Standalone palettes are a surface (opaque with `glass={false}`); in
  // `CommandDialog` or a Popover the host already is one
  const useBackdrop = !parentCtx.inDialog && !onGlass
  const opaque = useBackdrop && !glass

  return (
    <>
      {layoutPending ? (
        <button
          type="button"
          data-slot="command-mobile-trigger"
          data-surface={onGlass ? "over-glass" : "default"}
          className={cn(mobileTriggerClassName, "md:hidden")}
        >
          {mobileTriggerChildren}
        </button>
      ) : null}
      <CommandContext.Provider value={desktopCtx}>
        <CommandPrimitive
          data-slot="command"
          data-glass={useBackdrop && glass ? "true" : "false"}
          {...liquidOpaqueSurfaceProps(opaque)}
          data-mobile-sheet={parentCtx.isMobileSheet ? "true" : undefined}
          shouldFilter={resolvedShouldFilter}
          className={cn(
            "relative isolate flex size-full min-h-0 min-w-0 flex-col overflow-clip outline-none",
            !useBackdrop
              ? "rounded-none bg-transparent text-inherit"
              : [
                  "rounded-[22px] bg-transparent text-neutral-900 dark:text-white",
                  "shadow-[0_18px_46px_-8px_var(--liquid-panel-shadow),0_4px_14px_-2px_var(--liquid-panel-shadow-contact),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92),inset_0_-0.5px_0_rgba(255,255,255,0.35)]",
                  "dark:shadow-[0_22px_54px_-8px_rgba(0,0,0,0.65),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(255,255,255,0.06)]",
                ],
            className,
            layoutPending && "max-md:hidden"
          )}
          {...props}
        >
          <LiquidOpaqueSurface enabled={opaque}>
            {useBackdrop && (
              <LiquidSurfaceBackdrop radius={22} bezel={20} size="medium" />
            )}
          </LiquidOpaqueSurface>
          <OverGlass enabled={Boolean(useBackdrop)} opaque={opaque}>{children}</OverGlass>
        </CommandPrimitive>
      </CommandContext.Provider>
    </>
  )
}

function CommandDialog({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof CommandDialogRoot> & LiquidGlassTextProps<CommandMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="command"
      locale={locale}
      messages={messages}
    >
      <CommandDialogRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function CommandDialogRoot({
  title,
  description,
  children,
  className,
  showCloseButton = false,
  shortcut,
  open,
  defaultOpen = false,
  onOpenChange,
  glass,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  /**
   * Liquid Glass panel; `glass={false}` renders it opaque. Inherits the
   * enclosing surface's material when unset.
   * @default true
   */
  glass?: boolean
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  /**
   * Optional global `⌘ / Ctrl + <key>` shortcut to toggle the command dialog
   * (e.g. `"l"` for `⌘L / Ctrl+L`, or `false` to disable).
   */
  shortcut?: string | false
  children: React.ReactNode
}) {
  const isMobile = useIsMobile()
  const t = useLiquidGlassTranslation("command", COMMAND_MESSAGES)
  const resolvedTitle = title ?? t.title
  const resolvedDescription = description ?? t.description
  const isControlled = open !== undefined
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const currentOpen = isControlled ? Boolean(open) : uncontrolledOpen

  const handleOpenChange = React.useCallback(
    (next: boolean, eventDetails?: unknown) => {
      if (!isControlled) {
        setUncontrolledOpen(next)
      }
      ;(
        onOpenChange as
          | ((open: boolean, eventDetails?: unknown) => void)
          | undefined
      )?.(next, eventDetails)
    },
    [isControlled, onOpenChange]
  )

  React.useEffect(() => {
    if (!shortcut) return
    const parts = shortcut
      .toLowerCase()
      .split("+")
      .map((p) => p.trim())
      .filter(Boolean)
    const targetKey = parts[parts.length - 1]
    if (!targetKey) return

    const needShift = parts.includes("shift")
    const needAlt = parts.includes("alt") || parts.includes("option")

    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return
      if (e.shiftKey !== needShift || e.altKey !== needAlt) return

      const keyMatch =
        e.key.toLowerCase() === targetKey ||
        (targetKey.length === 1 &&
          /^[a-z]$/.test(targetKey) &&
          e.code.toLowerCase() === `key${targetKey}`)

      if (keyMatch) {
        e.preventDefault()
        e.stopPropagation()
        handleOpenChange(!currentOpen)
      }
    }
    window.addEventListener("keydown", onKeyDown, true)
    return () => window.removeEventListener("keydown", onKeyDown, true)
  }, [currentOpen, handleOpenChange, shortcut])

  const ctxValue = React.useMemo<CommandContextValue>(
    () => ({
      inDialog: true,
      isMobileSheet: isMobile,
      closeMobileSheet: () => handleOpenChange(false),
    }),
    [handleOpenChange, isMobile]
  )

  // Inside a bottom drawer the palette is its next page
  const page = useDrawerPage({
    enabled: isMobile,
    open: currentOpen,
    onOpenChange: handleOpenChange,
  })

  if (page) {
    return (
      <CommandContext.Provider value={ctxValue}>
        <DrawerPage
          data-slot="command-dialog-content"
          page={page}
          title={resolvedTitle}
        >
          {children}
        </DrawerPage>
      </CommandContext.Provider>
    )
  }

  if (isMobile) {
    return (
      <CommandContext.Provider value={ctxValue}>
        <Drawer
          open={currentOpen}
          onOpenChange={handleOpenChange}
          swipeDirection="down"
          showSwipeHandle
        >
          <DrawerContent
            data-slot="command-dialog-content"
            glass={glass}
            backdrop={<LiquidSurfaceBackdrop size="medium" radius={32} bezel={24} openBottom />}
            className={cn(
              "[--drawer-inset:0px] [--drawer-bleed-background:transparent]",
              "rounded-t-[32px]! rounded-b-none! border-0! bg-transparent! text-neutral-900",
              "shadow-[0_-16px_48px_-12px_rgba(0,0,0,0.22),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]",
              "dark:text-white dark:shadow-[0_-20px_56px_-12px_rgba(0,0,0,0.68),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]",
              "after:hidden",
              className
            )}
          >
            <DrawerHeader className="items-center px-5 pt-3 pb-1 text-center">
              <DrawerTitle className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
                {resolvedTitle}
              </DrawerTitle>
            </DrawerHeader>
            {children}
          </DrawerContent>
        </Drawer>
      </CommandContext.Provider>
    )
  }

  return (
    <CommandContext.Provider value={ctxValue}>
      <Dialog
        open={currentOpen}
        onOpenChange={handleOpenChange}
        {...props}
      >
        <DialogContent
          glass={glass}
          className={cn(
            "top-[16vh] translate-y-0 origin-top overflow-hidden p-0! md:max-w-[540px] md:gap-0",
            className
          )}
          showCloseButton={showCloseButton}
          showMaximizeButton={false}
        >
          <DialogHeader className="sr-only">
            <DialogTitle>{resolvedTitle}</DialogTitle>
            <DialogDescription>{resolvedDescription}</DialogDescription>
          </DialogHeader>
          {children}
        </DialogContent>
      </Dialog>
    </CommandContext.Provider>
  )
}

function CommandInput({
  className,
  endAdornment,
  loading: loadingProp,
  onValueChange,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input> & {
  endAdornment?: React.ReactNode
  loading?: boolean
}) {
  const { isMobileSheet, loading: ctxLoading, notifySearch } = useCommandContext()
  const loading = Boolean(loadingProp || ctxLoading)
  const handleValueChange = (val: string) => {
    onValueChange?.(val)
    notifySearch?.(val)
  }

  if (isMobileSheet) {
    return (
      <div data-slot="command-input-wrapper" className="px-4 pt-1 pb-2.5">
        <div className="flex h-10 items-center gap-2 rounded-full bg-black/[0.06] px-3.5 dark:bg-white/[0.1]">
          {loading ? (
            <Spinner className="size-4 shrink-0 text-muted-foreground" />
          ) : (
            <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
          )}
          <CommandPrimitive.Input
            data-slot="command-input"
            data-page-search=""
            onValueChange={handleValueChange}
            className={cn(
              "h-full w-full bg-transparent text-[16px] text-foreground caret-(--liquid-blue) outline-hidden placeholder:text-muted-foreground/80 disabled:cursor-not-allowed disabled:opacity-50",
              className
            )}
            {...props}
          />
          {endAdornment}
        </div>
      </div>
    )
  }

  return (
    <div
      data-slot="command-input-wrapper"
      className="flex items-center gap-2.5 border-b border-black/[0.07] px-4 dark:border-white/[0.1]"
    >
      {loading ? (
        <Spinner className="size-4.5 shrink-0 text-muted-foreground/80" />
      ) : (
        <SearchIcon className="size-4.5 shrink-0 text-muted-foreground/80" />
      )}
      <CommandPrimitive.Input
        data-slot="command-input"
        onValueChange={handleValueChange}
        className={cn(
          "flex h-12 w-full bg-transparent text-[16px] text-foreground caret-(--liquid-blue) outline-hidden placeholder:text-muted-foreground/75 disabled:cursor-not-allowed disabled:opacity-50 md:h-11 md:text-[14px]",
          className
        )}
        {...props}
      />
      {endAdornment}
    </div>
  )
}

function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  const { isMobileSheet } = useCommandContext()

  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        isMobileSheet
          ? "no-scrollbar min-h-0 scroll-py-2 overflow-x-hidden overflow-y-auto px-4 pt-0.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] outline-none"
          : "no-scrollbar max-h-80 scroll-py-1.5 overflow-x-hidden overflow-y-auto p-1.5 outline-none",
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  const { loading } = useCommandContext()
  if (loading) return null
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn(
        "py-8 text-center text-[13.5px] text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function CommandLoading({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Loading>) {
  return (
    <CommandPrimitive.Loading
      data-slot="command-loading"
      className={cn(
        "flex items-center justify-center gap-2 py-8 text-center text-[13.5px] text-muted-foreground",
        className
      )}
      {...props}
    >
      <Spinner className="size-4" />
      {children}
    </CommandPrimitive.Loading>
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  const { isMobileSheet } = useCommandContext()

  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        isMobileSheet
          ? [
              "mb-3 overflow-visible text-foreground last:mb-0",
              "**:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:pb-1.5 **:[[cmdk-group-heading]]:text-[13px] **:[[cmdk-group-heading]]:font-semibold **:[[cmdk-group-heading]]:tracking-[-0.01em] **:[[cmdk-group-heading]]:text-foreground/85",
              "**:[[cmdk-group-items]]:overflow-hidden **:[[cmdk-group-items]]:rounded-2xl **:[[cmdk-group-items]]:bg-black/[0.04] **:[[cmdk-group-items]]:divide-y **:[[cmdk-group-items]]:divide-black/[0.06] dark:**:[[cmdk-group-items]]:bg-white/[0.07] dark:**:[[cmdk-group-items]]:divide-white/[0.08]",
            ]
          : "overflow-hidden p-0.5 text-foreground **:[[cmdk-group-heading]]:px-2.5 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-[11px] **:[[cmdk-group-heading]]:font-semibold **:[[cmdk-group-heading]]:tracking-wide **:[[cmdk-group-heading]]:text-muted-foreground/85",
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  const { isMobileSheet } = useCommandContext()

  if (isMobileSheet) {
    return null
  }

  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn(
        "mx-2 my-1 h-px bg-black/[0.07] dark:bg-white/[0.1]",
        className
      )}
      {...props}
    />
  )
}

function CommandItem({
  className,
  children,
  onSelect,
  selectionTone = "accent",
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item> & {
  /**
   * Visual tone for keyboard/hover selection on desktop:
   * - `"accent"` (default): macOS Spotlight solid Apple Accent highlight.
   * - `"subtle"`: Soft translucent wash that preserves contrast for multi-line rich content,
   *   inline code, breadcrumbs, and CSS `::highlight()` search matches.
   */
  selectionTone?: "accent" | "subtle"
}) {
  const { isMobileSheet, closeMobileSheet } = useCommandContext()

  const handleSelect = React.useCallback(
    (value: string) => {
      onSelect?.(value)
      if (isMobileSheet) {
        closeMobileSheet?.()
      }
    },
    [closeMobileSheet, isMobileSheet, onSelect]
  )

  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      data-selection-tone={selectionTone}
      onSelect={handleSelect}
      className={cn(
        isMobileSheet
          ? [
              "group/command-item relative flex min-h-[50px] cursor-pointer items-center gap-3 px-4 py-3 text-[16px] text-foreground outline-hidden select-none transition-colors",
              "active:bg-black/[0.06] dark:active:bg-white/[0.1]",
              "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-40",
              "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 [&_svg]:text-muted-foreground",
            ]
          : [
              "group/command-item relative flex min-h-8.5 cursor-default items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-[13.5px] outline-hidden select-none transition-colors duration-120",
              "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-45",
              selectionTone === "subtle"
                ? [
                    "data-selected:bg-black/[0.065] data-selected:text-foreground",
                    "dark:data-selected:bg-white/[0.11] dark:data-selected:text-white",
                    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:text-muted-foreground",
                    "data-selected:**:data-[slot=command-shortcut]:text-foreground/75 dark:data-selected:**:data-[slot=command-shortcut]:text-white/75",
                  ]
                : [
                    "data-selected:bg-(--liquid-blue) data-selected:text-white",
                    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:text-muted-foreground data-selected:[&_svg]:text-white",
                    "data-selected:**:data-[slot=command-shortcut]:text-white/85",
                  ],
            ],
        className
      )}
      {...props}
    >
      {children}
      <CheckIcon className="ms-auto hidden size-4 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:block" />
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  const { isMobileSheet } = useCommandContext()

  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        isMobileSheet
          ? "ms-auto font-mono text-[12px] tracking-wider [unicode-bidi:plaintext] text-muted-foreground/75"
          : "ms-auto font-mono text-[11px] tracking-wider [unicode-bidi:plaintext] text-muted-foreground/80",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandLoading,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
