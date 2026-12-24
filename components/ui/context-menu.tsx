"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EllipsisIcon,
} from "lucide-react"

import { useDrawerPage, type DrawerPageHandle } from "@/hooks/use-drawer-page"
import { useIsMobile } from "@/hooks/use-mobile"
import { useSubmenuFocus } from "@/hooks/use-submenu-focus"
import {
  LiquidGlassConfig,
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
  useLiquidReducedMotion,
  useLiquidGlassPortalProps,
} from "@/components/ui/liquid-glass-provider"

export interface ContextMenuMessages {
  back: string
  title: string
  /** Name of `<ContextMenuButton>`. */
  more: string
}

const CONTEXT_MENU_MESSAGES: Record<LiquidGlassLocale, ContextMenuMessages> = {
  en: { back: "Back", title: "Context menu", more: "More actions" },
  "zh-CN": { back: "返回", title: "上下文菜单", more: "更多操作" },
  "zh-TW": { back: "返回", title: "內容選單", more: "更多動作" },
  ja: { back: "戻る", title: "コンテキストメニュー", more: "その他の操作" },
  ko: { back: "뒤로", title: "컨텍스트 메뉴", more: "추가 작업" },
  es: { back: "Atrás", title: "Menú contextual", more: "Más acciones" },
  fr: { back: "Retour", title: "Menu contextuel", more: "Plus d’actions" },
  de: { back: "Zurück", title: "Kontextmenü", more: "Weitere Aktionen" },
  pt: { back: "Voltar", title: "Menu de contexto", more: "Mais ações" },
  ru: { back: "Назад", title: "Контекстное меню", more: "Другие действия" },
  it: { back: "Indietro", title: "Menu contestuale", more: "Altre azioni" },
  ar: { back: "رجوع", title: "قائمة السياق", more: "إجراءات أخرى" },
}
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerPage,
  DrawerPush,
  DrawerTitle,
} from "@/components/ui/drawer"

interface SubmenuEntry {
  id: string
  title: React.ReactNode
}

interface ContextMenuContextValue {
  isMobile: boolean
  /** Set when the menu is a page of the bottom drawer it sits in. */
  page: DrawerPageHandle | null
  open: boolean
  setOpen: (next: boolean) => void
  /** Opens on phones; the trigger gets the focus back. */
  openFrom: (trigger: HTMLElement) => void
  subStack: SubmenuEntry[]
  pushSub: (id: string, title: React.ReactNode) => void
  popSub: () => void
  subSlotEl: HTMLDivElement | null
  setSubSlotEl: React.Dispatch<React.SetStateAction<HTMLDivElement | null>>
}

const ContextMenuContext = React.createContext<ContextMenuContextValue | null>(
  null
)

function useContextMenuContext() {
  const ctx = React.useContext(ContextMenuContext)
  if (!ctx) {
    throw new Error("ContextMenu components must be used within <ContextMenu>.")
  }
  return ctx
}

const MobileSubContext = React.createContext<{ subId: string } | null>(null)

interface MobileRadioGroupContextValue {
  value: unknown
  onValueChange: (next: unknown) => void
  disabled?: boolean
}

const MobileRadioGroupContext =
  React.createContext<MobileRadioGroupContextValue | null>(null)

function extractPlainTitle(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainTitle).join("").trim()
  }
  if (
    React.isValidElement<{ children?: React.ReactNode; "aria-hidden"?: unknown }>(node)
  ) {
    // Decorative marks next to the label (state icons, counts) aren't part of the title.
    const hidden = node.props["aria-hidden"]
    if (hidden === true || hidden === "true") return ""
    return extractPlainTitle(node.props.children)
  }
  return ""
}

function flattenChildren(nodes: React.ReactNode): React.ReactNode[] {
  const out: React.ReactNode[] = []
  React.Children.forEach(nodes, (child) => {
    if (child === null || child === undefined || typeof child === "boolean") {
      return
    }
    if (
      React.isValidElement<{ children?: React.ReactNode }>(child) &&
      child.type === React.Fragment
    ) {
      out.push(...flattenChildren(child.props.children))
    } else {
      out.push(child)
    }
  })
  return out
}

function renderMobileGroupedNodes(children: React.ReactNode): React.ReactNode[] {
  const flat = flattenChildren(children)
  const result: React.ReactNode[] = []
  let buffer: React.ReactNode[] = []
  let cardIndex = 0

  const flush = () => {
    if (buffer.length === 0) return
    result.push(
      <div
        key={`context-card-${cardIndex++}`}
        className="overflow-hidden rounded-2xl bg-black/[0.04] divide-y divide-black/[0.06] dark:bg-white/[0.07] dark:divide-white/[0.08]"
      >
        {buffer}
      </div>
    )
    buffer = []
  }

  for (const child of flat) {
    const displayName = React.isValidElement(child)
      ? ((child.type as { displayName?: string } | null)?.displayName ?? "")
      : ""

    if (displayName === "ContextMenuGroup") {
      flush()
      result.push(child)
    } else if (displayName === "ContextMenuLabel") {
      flush()
      result.push(child)
    } else if (displayName === "ContextMenuSeparator") {
      flush()
    } else {
      buffer.push(child)
    }
  }

  flush()
  return result
}

function ContextMenu({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof ContextMenuRoot> & LiquidGlassTextProps<ContextMenuMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="contextMenu"
      locale={locale}
      messages={messages}
    >
      <ContextMenuRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function ContextMenuRoot({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: ContextMenuPrimitive.Root.Props) {
  const isMobile = useIsMobile()
  const isControlled = controlledOpen !== undefined
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const currentOpen = isControlled ? Boolean(controlledOpen) : uncontrolledOpen

  const [subStack, setSubStack] = React.useState<SubmenuEntry[]>([])
  const [subSlotEl, setSubSlotEl] = React.useState<HTMLDivElement | null>(null)

  const handleOpenChange = React.useCallback(
    (next: boolean, eventDetails?: unknown) => {
      if (next) {
        setSubStack([])
      }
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

  const setOpen = React.useCallback(
    (next: boolean) => {
      handleOpenChange(next, undefined)
    },
    [handleOpenChange]
  )

  const pushSub = React.useCallback((id: string, title: React.ReactNode) => {
    setSubStack((prev) => [...prev, { id, title }])
  }, [])

  const popSub = React.useCallback(() => {
    setSubStack((prev) => prev.slice(0, -1))
  }, [])

  const page = useDrawerPage({
    enabled: isMobile,
    open: currentOpen,
    onOpenChange: setOpen,
    onBack: () => {
      if (subStack.length === 0) return false
      popSub()
      return true
    },
  })

  const openFrom = React.useCallback(
    (trigger: HTMLElement) => {
      if (page) page.show(trigger)
      else setOpen(true)
    },
    [page, setOpen]
  )

  const ctxValue = React.useMemo<ContextMenuContextValue>(
    () => ({
      isMobile,
      page,
      open: currentOpen,
      setOpen,
      openFrom,
      subStack,
      pushSub,
      popSub,
      subSlotEl,
      setSubSlotEl,
    }),
    [
      currentOpen,
      isMobile,
      openFrom,
      page,
      popSub,
      pushSub,
      setOpen,
      subSlotEl,
      subStack,
    ]
  )

  if (page) {
    return (
      <ContextMenuContext.Provider value={ctxValue}>
        {children as React.ReactNode}
      </ContextMenuContext.Provider>
    )
  }

  if (isMobile) {
    return (
      <ContextMenuContext.Provider value={ctxValue}>
        <Drawer
          open={currentOpen}
          onOpenChange={handleOpenChange}
          swipeDirection="down"
          showSwipeHandle
        >
          {children}
        </Drawer>
      </ContextMenuContext.Provider>
    )
  }

  return (
    <ContextMenuContext.Provider value={ctxValue}>
      <ContextMenuPrimitive.Root
        data-slot="context-menu"
        open={currentOpen}
        onOpenChange={handleOpenChange}
        {...props}
      >
        {children}
      </ContextMenuPrimitive.Root>
    </ContextMenuContext.Provider>
  )
}

function ContextMenuPortal({
  children,
  ...props
}: ContextMenuPrimitive.Portal.Props) {
  const portalProps = useLiquidGlassPortalProps()
  const { isMobile } = useContextMenuContext()
  if (isMobile) {
    return <>{children}</>
  }
  return (
    <ContextMenuPrimitive.Portal {...portalProps} data-slot="context-menu-portal" {...props}>
      {children}
    </ContextMenuPrimitive.Portal>
  )
}

/** Plain long-press target for the mobile trigger; honours `render`. */
function ContextMenuTouchTarget({
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({ defaultTagName: "div", render, props })
}

/** Time until a held finger opens the menu; the press starts to show after `delay`. */
const LONG_PRESS = { total: 450, delay: 150 }

/** Controls inside the trigger keep their own tap. */
const TAP_TARGETS =
  "a, button, input, select, textarea, label, [role=button], [role=switch], [role=checkbox]"

export interface ContextMenuTriggerProps
  extends ContextMenuPrimitive.Trigger.Props {
  /**
   * Phones: a tap opens the menu as well as a long press. For areas that do
   * nothing else when tapped, such as an image or a canvas.
   * @default false
   */
  openOnTap?: boolean
}

function ContextMenuTrigger({
  className,
  render,
  openOnTap = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
  onTouchEnd,
  onClick,
  onClickCapture,
  onContextMenu,
  onKeyDown,
  children,
  ...props
}: ContextMenuTriggerProps) {
  const { isMobile, open, openFrom } = useContextMenuContext()
  const reduceMotion = useLiquidReducedMotion()
  const timerRef = React.useRef<number | null>(null)
  const startPosRef = React.useRef<{ x: number; y: number } | null>(null)
  const longPressedRef = React.useRef(false)
  const pressRef = React.useRef<Animation | null>(null)

  const endPress = React.useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    startPosRef.current = null

    const press = pressRef.current
    const element = (press?.effect as KeyframeEffect | null)?.target
    pressRef.current = null
    if (!press || !element) return
    const { scale } = getComputedStyle(element)
    press.cancel()
    if (scale !== getComputedStyle(element).scale) {
      element.animate(
        { scale: [scale, "1"] },
        { duration: 220, easing: "cubic-bezier(0.22,1,0.36,1)" }
      )
    }
  }, [])

  React.useEffect(() => endPress, [endPress])

  if (isMobile) {
    const openMenu = (trigger: HTMLElement) => {
      // The area itself usually cannot take the focus back, its "⋯" button can
      openFrom(
        trigger.tabIndex >= 0
          ? trigger
          : (trigger.querySelector<HTMLElement>(
              "[data-slot=context-menu-button]"
            ) ?? trigger)
      )
    }

    return (
      <ContextMenuTouchTarget
        render={render as useRender.ComponentProps<"div">["render"]}
        data-slot="context-menu-trigger"
        className={cn("select-none [-webkit-touch-callout:none]", className as string)}
        {...(openOnTap && {
          role: "button",
          tabIndex: 0,
          "aria-haspopup": "menu",
          "aria-expanded": open,
        })}
        onPointerDown={(e) => {
          ;(
            onPointerDown as
              | React.PointerEventHandler<HTMLDivElement>
              | undefined
          )?.(e)
          if (e.button !== 0 && e.pointerType === "mouse") return
          endPress()
          longPressedRef.current = false
          startPosRef.current = { x: e.clientX, y: e.clientY }
          const trigger = e.currentTarget
          if (!reduceMotion) {
            // Gives way while held: something is about to open
            pressRef.current = trigger.animate(
              { scale: ["1", "0.97"] },
              {
                delay: LONG_PRESS.delay,
                duration: LONG_PRESS.total - LONG_PRESS.delay,
                easing: "ease-out",
                fill: "forwards",
              }
            )
          }
          timerRef.current = window.setTimeout(() => {
            longPressedRef.current = true
            endPress()
            // Android; browsers block it before the first tap on the page
            if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(10)
            openMenu(trigger)
          }, LONG_PRESS.total)
        }}
        onPointerMove={(e) => {
          ;(
            onPointerMove as
              | React.PointerEventHandler<HTMLDivElement>
              | undefined
          )?.(e)
          if (timerRef.current !== null && startPosRef.current) {
            const dist = Math.hypot(
              e.clientX - startPosRef.current.x,
              e.clientY - startPosRef.current.y
            )
            if (dist > 10) {
              endPress()
            }
          }
        }}
        onPointerUp={(e) => {
          ;(
            onPointerUp as React.PointerEventHandler<HTMLDivElement> | undefined
          )?.(e)
          endPress()
        }}
        onPointerCancel={(e) => {
          ;(
            onPointerCancel as
              | React.PointerEventHandler<HTMLDivElement>
              | undefined
          )?.(e)
          endPress()
        }}
        onPointerLeave={(e) => {
          ;(
            onPointerLeave as
              | React.PointerEventHandler<HTMLDivElement>
              | undefined
          )?.(e)
          endPress()
        }}
        onTouchEnd={(e) => {
          ;(onTouchEnd as React.TouchEventHandler<HTMLDivElement> | undefined)?.(
            e
          )
          if (longPressedRef.current) {
            // Or the tap that follows lands on the menu, now under the finger
            if (e.cancelable) e.preventDefault()
            longPressedRef.current = false
          }
        }}
        onClickCapture={(e) => {
          ;(
            onClickCapture as
              | React.MouseEventHandler<HTMLDivElement>
              | undefined
          )?.(e)
          if (longPressedRef.current) {
            e.preventDefault()
            e.stopPropagation()
            longPressedRef.current = false
          }
        }}
        onClick={(e) => {
          ;(onClick as React.MouseEventHandler<HTMLDivElement> | undefined)?.(e)
          if (!openOnTap || e.defaultPrevented) return
          const control = (e.target as Element).closest(TAP_TARGETS)
          if (
            control &&
            control !== e.currentTarget &&
            e.currentTarget.contains(control)
          ) {
            return
          }
          openMenu(e.currentTarget)
        }}
        onKeyDown={(e) => {
          ;(onKeyDown as React.KeyboardEventHandler<HTMLDivElement> | undefined)?.(
            e
          )
          if (
            openOnTap &&
            !e.defaultPrevented &&
            e.target === e.currentTarget &&
            // Native buttons already turn these keys into a click
            !e.currentTarget.matches("button, a[href]") &&
            (e.key === "Enter" || e.key === " ")
          ) {
            e.preventDefault()
            openMenu(e.currentTarget)
          }
        }}
        onContextMenu={(e) => {
          ;(
            onContextMenu as React.MouseEventHandler<HTMLDivElement> | undefined
          )?.(e)
          if (!e.defaultPrevented) {
            e.preventDefault()
            // Android also sends this event for the long press handled above
            if (longPressedRef.current) return
            endPress()
            openMenu(e.currentTarget)
          }
        }}
        {...(props as React.HTMLAttributes<HTMLDivElement>)}
      >
        {children}
      </ContextMenuTouchTarget>
    )
  }

  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      className={cn("select-none [-webkit-touch-callout:none]", className)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerLeave={onPointerLeave}
      onTouchEnd={onTouchEnd}
      onClick={onClick}
      onClickCapture={onClickCapture}
      onContextMenu={onContextMenu}
      onKeyDown={onKeyDown}
      render={render}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.Trigger>
  )
}

/**
 * Visible way in for phones, where nothing hints at a long press: a "⋯" button
 * that opens the same menu on tap. Place it inside `<ContextMenuTrigger>`.
 * Hidden on desktop; `className="md:inline-flex"` shows it there too.
 */
function ContextMenuButton({
  className,
  children,
  onClick,
  onPointerDown,
  ...props
}: React.ComponentProps<"button">) {
  const { isMobile, open, openFrom } = useContextMenuContext()
  const t = useLiquidGlassTranslation("contextMenu", CONTEXT_MENU_MESSAGES)

  return (
    <button
      type="button"
      aria-label={t.more}
      aria-haspopup="menu"
      aria-expanded={open}
      data-slot="context-menu-button"
      onPointerDown={(event) => {
        onPointerDown?.(event)
        // Not a long press on the area around it
        event.stopPropagation()
      }}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        // The row may be a link or open something when tapped
        event.preventDefault()
        event.stopPropagation()
        const button = event.currentTarget
        if (isMobile) {
          openFrom(button)
          return
        }
        const { left, bottom } = button.getBoundingClientRect()
        button.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            clientX: left,
            clientY: bottom,
          })
        )
      }}
      className={cn(
        "relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none select-none md:hidden",
        "transition-colors after:absolute after:-inset-1.5 hover:bg-black/[0.06] focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45 active:bg-black/[0.1] dark:hover:bg-white/[0.1] dark:active:bg-white/[0.16]",
        "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    >
      {children ?? <EllipsisIcon aria-hidden="true" />}
    </button>
  )
}

export interface ContextMenuContentProps
  extends Omit<ContextMenuPrimitive.Popup.Props, "title">,
    Pick<
      ContextMenuPrimitive.Positioner.Props,
      "align" | "alignOffset" | "side" | "sideOffset"
    > {
  /**
   * Optional sheet header title displayed inside the iOS 27 bottom drawer on mobile viewports.
   */
  title?: React.ReactNode
  /**
   * Apple 27 Liquid Glass surface. `false` renders the same surface opaque
   * (Tinted-end colors at 100% opacity, no refraction).
   * @default true
   */
  glass?: boolean
}

function ContextMenuContent(props: React.ComponentProps<typeof ContextMenuContentImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <ContextMenuContentImpl {...props} />
    </LiquidGlassConfig>
  )
}

function ContextMenuContentImpl({
  className,
  align = "start",
  alignOffset = 4,
  side = "inline-end",
  sideOffset = 2,
  title,
  children,
  glass: glassProp,
  ...props
}: ContextMenuContentProps) {
  const reduceMotion = useLiquidReducedMotion()
  const portalProps = useLiquidGlassPortalProps()
  const glass = useInheritedGlass(glassProp)
  const { isMobile, page, subStack, popSub, setSubSlotEl } =
    useContextMenuContext()
  const activeSub = subStack[subStack.length - 1] ?? null
  const menuRef = React.useRef<HTMLDivElement>(null)
  useSubmenuFocus(menuRef, subStack)
  const t = useLiquidGlassTranslation("contextMenu", CONTEXT_MENU_MESSAGES)

  // Everything below the title bar, in the menu's own drawer or as a page of another
  const mobileMenu = isMobile ? (
    <div
      ref={menuRef}
      role="menu"
      className={cn(
        "flex flex-col gap-3 overflow-x-hidden overflow-y-auto px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]",
        page || activeSub || title ? "pt-1" : "pt-3"
      )}
    >
      <div className={activeSub ? "hidden" : "flex flex-col gap-3"}>
        {renderMobileGroupedNodes(children)}
      </div>
      <div
        ref={setSubSlotEl}
        className={activeSub ? "flex flex-col gap-3" : "hidden"}
      />
      <DrawerPush depth={subStack.length} within={menuRef} />
    </div>
  ) : null

  if (page) {
    return (
      <DrawerPage
        data-slot="context-menu-content"
        page={page}
        title={activeSub ? activeSub.title : title}
      >
        {mobileMenu}
      </DrawerPage>
    )
  }

  if (isMobile) {
    return (
      <DrawerContent
        data-slot="context-menu-content"
        glass={glass}
        backdrop={<LiquidSurfaceBackdrop size="medium" radius={32} bezel={24} openBottom />}
        className={cn(
          // Apple iOS 27 Edge-to-Edge Liquid Glass Bottom Sheet (r-top=32px, true optical bezel refraction)
          "[--drawer-inset:0px] [--drawer-bleed-background:transparent]",
          "rounded-t-[32px]! rounded-b-none! border-0! bg-transparent! text-neutral-900",
          "shadow-[0_-16px_48px_-12px_rgba(0,0,0,0.22),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]",
          "dark:text-white dark:shadow-[0_-20px_56px_-12px_rgba(0,0,0,0.68),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]",
          "[&_[data-slot=drawer-swipe-handle]]:h-4 [&_[data-slot=drawer-swipe-handle]]:after:h-[5px] [&_[data-slot=drawer-swipe-handle]]:after:w-9 [&_[data-slot=drawer-swipe-handle]]:after:bg-black/20 dark:[&_[data-slot=drawer-swipe-handle]]:after:bg-white/25",
          "after:hidden",
          className,
          // Sizes of the floating desktop menu do not apply to the sheet
          "w-auto! max-w-none! max-h-(--drawer-content-max-height)"
        )}
      >
        {activeSub ? (
          <DrawerHeader
            className="px-4 pt-2.5 pb-2"
            leading={
              <button
                type="button"
                data-slot="drawer-back"
                onClick={popSub}
                className="inline-flex h-8 w-fit shrink-0 cursor-pointer items-center gap-0.5 rounded-full pe-2 ps-0.5 text-[15px] leading-none font-medium text-(--liquid-blue) transition-opacity outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 active:opacity-60"
              >
                <ChevronLeftIcon className="-ms-0.5 size-[18px] shrink-0 stroke-[2.25] rtl:rotate-180" />
                <span>{t.back}</span>
              </button>
            }
          >
            <DrawerTitle className="truncate text-[17px] leading-[1.25] font-semibold tracking-[-0.015em] text-foreground">
              {activeSub.title}
            </DrawerTitle>
          </DrawerHeader>
        ) : title ? (
          <DrawerHeader className="items-center px-5 pt-3 pb-2 text-center">
            <DrawerTitle className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
              {title}
            </DrawerTitle>
          </DrawerHeader>
        ) : (
          <DrawerTitle className="sr-only">{t.title}</DrawerTitle>
        )}

        {mobileMenu}
      </DrawerContent>
    )
  }

  return (
    <ContextMenuPrimitive.Portal {...portalProps}>
      <ContextMenuPrimitive.Positioner
        className="isolate z-50 outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <ContextMenuPrimitive.Popup
          data-slot="context-menu-content"
          className={cn(
            // Apple macOS 27 Floating Liquid Glass Context Menu (r=14px, true optical bezel refraction)
            "relative isolate z-50 min-w-[11.5rem] max-w-[calc(100vw-2rem)] origin-(--transform-origin) overflow-hidden rounded-[14px] text-neutral-900 outline-none",
            "shadow-[0_18px_44px_-10px_rgba(0,0,0,0.18),0_4px_12px_-2px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]",
            "dark:text-white dark:shadow-[0_20px_48px_-10px_rgba(0,0,0,0.58),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.2)]",
            "duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] data-starting-style:opacity-0 data-ending-style:opacity-0",
            reduceMotion
              ? "transition-opacity"
              : "transition-[transform,opacity] data-starting-style:scale-[0.95] data-ending-style:scale-[0.97]",
            "bg-transparent",
            className
          )}
          data-glass={glass ? "true" : "false"}
          {...liquidOpaqueSurfaceProps(!glass)}
          {...props}
        >
          <LiquidOpaqueSurface enabled={!glass}>
          <LiquidSurfaceBackdrop radius={14} bezel={14} size="menu" />
          <div className="flex max-h-(--available-height) flex-col gap-0.5 overflow-x-hidden overflow-y-auto p-1.5">
            <OverGlass opaque={!glass}>{children}</OverGlass>
          </div>
          </LiquidOpaqueSurface>
        </ContextMenuPrimitive.Popup>
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  )
}

function ContextMenuGroup({
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & ContextMenuPrimitive.Group.Props) {
  const { isMobile } = useContextMenuContext()

  if (isMobile) {
    const labelNodes: React.ReactNode[] = []
    const itemNodes: React.ReactNode[] = []

    for (const child of flattenChildren(children)) {
      if (
        React.isValidElement(child) &&
        (child.type as { displayName?: string } | null)?.displayName ===
          "ContextMenuLabel"
      ) {
        labelNodes.push(child)
      } else {
        itemNodes.push(child)
      }
    }

    return (
      <div
        data-slot="context-menu-group"
        role="group"
        className={cn("flex flex-col gap-1.5", className)}
        {...(props as React.ComponentProps<"div">)}
      >
        {labelNodes}
        {itemNodes.length > 0 ? (
          <div className="overflow-hidden rounded-2xl bg-black/[0.04] divide-y divide-black/[0.06] dark:bg-white/[0.07] dark:divide-white/[0.08]">
            {itemNodes}
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <ContextMenuPrimitive.Group
      data-slot="context-menu-group"
      className={className}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.Group>
  )
}
ContextMenuGroup.displayName = "ContextMenuGroup"

function ContextMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<"div"> &
  ContextMenuPrimitive.GroupLabel.Props & {
    inset?: boolean
  }) {
  const { isMobile } = useContextMenuContext()

  if (isMobile) {
    return (
      <div
        data-slot="context-menu-label"
        data-inset={inset}
        className={cn(
          "px-2 pt-1 text-[13px] font-semibold tracking-[-0.01em] text-foreground/85 data-inset:ps-10",
          className
        )}
        {...(props as React.ComponentProps<"div">)}
      />
    )
  }

  return (
    <ContextMenuPrimitive.GroupLabel
      data-slot="context-menu-label"
      data-inset={inset}
      className={cn(
        "px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-foreground/50 data-inset:ps-8",
        className
      )}
      {...props}
    />
  )
}
ContextMenuLabel.displayName = "ContextMenuLabel"

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  closeOnClick = true,
  disabled,
  onClick,
  children,
  ...props
}: ContextMenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  const { isMobile, setOpen } = useContextMenuContext()

  if (isMobile) {
    return (
      <button
        type="button"
        role="menuitem"
        data-slot="context-menu-item"
        data-inset={inset}
        data-variant={variant}
        data-disabled={disabled ? "" : undefined}
        disabled={disabled}
        onClick={(e) => {
          ;(onClick as React.MouseEventHandler<HTMLButtonElement> | undefined)?.(
            e
          )
          if (!e.defaultPrevented && closeOnClick !== false) {
            setOpen(false)
          }
        }}
        className={cn(
          "flex min-h-[50px] w-full cursor-pointer items-center gap-3 px-4 py-3 text-start text-[16px] font-normal text-foreground transition-colors outline-none select-none",
          "active:bg-black/[0.06] dark:active:bg-white/[0.1]",
          "data-inset:ps-11",
          "data-[variant=destructive]:text-(--liquid-red) data-[variant=destructive]:active:bg-(--liquid-red)/12 data-[variant=destructive]:[&_svg]:text-(--liquid-red)",
          "disabled:pointer-events-none disabled:opacity-40",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
          className
        )}
      >
        {children}
      </button>
    )
  }

  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-inset={inset}
      data-variant={variant}
      closeOnClick={closeOnClick}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "group/context-menu-item relative flex min-h-[28px] w-full cursor-default items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[13px] font-medium text-foreground/90 outline-hidden select-none",
        "transition-colors duration-75",
        "data-inset:ps-8",
        "not-data-[variant=destructive]:data-highlighted:bg-(--liquid-blue) not-data-[variant=destructive]:data-highlighted:text-white dark:not-data-[variant=destructive]:data-highlighted:bg-(--liquid-blue) dark:not-data-[variant=destructive]:data-highlighted:text-white",
        "data-[variant=destructive]:text-(--liquid-red) data-[variant=destructive]:[&_svg]:text-(--liquid-red)",
        "data-[variant=destructive]:data-highlighted:bg-(--liquid-red) data-[variant=destructive]:data-highlighted:text-white data-[variant=destructive]:data-highlighted:[&_svg]:text-white dark:data-[variant=destructive]:data-highlighted:bg-(--liquid-red)",
        "data-disabled:pointer-events-none data-disabled:opacity-40",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className
      )}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.Item>
  )
}

function ContextMenuSub({
  children,
  ...props
}: ContextMenuPrimitive.SubmenuRoot.Props) {
  const { isMobile } = useContextMenuContext()
  const subId = React.useId()

  if (isMobile) {
    return (
      <MobileSubContext.Provider value={{ subId }}>
        {children}
      </MobileSubContext.Provider>
    )
  }

  return (
    <ContextMenuPrimitive.SubmenuRoot data-slot="context-menu-sub" {...props}>
      {children}
    </ContextMenuPrimitive.SubmenuRoot>
  )
}

function ContextMenuSubTrigger({
  className,
  inset,
  disabled,
  children,
  ...props
}: ContextMenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  const { isMobile, pushSub } = useContextMenuContext()
  const subCtx = React.useContext(MobileSubContext)

  if (isMobile) {
    const title = extractPlainTitle(children) || children
    return (
      <button
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        data-slot="context-menu-sub-trigger"
        data-submenu={subCtx?.subId}
        data-inset={inset}
        data-disabled={disabled ? "" : undefined}
        disabled={disabled}
        onClick={() => {
          if (subCtx) {
            pushSub(subCtx.subId, title)
          }
        }}
        className={cn(
          "flex min-h-[50px] w-full cursor-pointer items-center gap-3 px-4 py-3 text-start text-[16px] font-normal text-foreground transition-colors outline-none select-none",
          "active:bg-black/[0.06] dark:active:bg-white/[0.1]",
          "data-inset:ps-11",
          "disabled:pointer-events-none disabled:opacity-40",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
          className
        )}
      >
        {children}
        <ChevronRightIcon className="ms-auto size-[18px] text-foreground/40 rtl:rotate-180" />
      </button>
    )
  }

  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset}
      disabled={disabled}
      className={cn(
        "group/context-menu-sub-trigger relative flex min-h-[28px] w-full cursor-default items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[13px] font-medium text-foreground/90 outline-hidden select-none",
        "transition-colors duration-75",
        "data-inset:ps-8",
        "data-popup-open:bg-(--liquid-blue) data-popup-open:text-white dark:data-popup-open:bg-(--liquid-blue) dark:data-popup-open:text-white",
        "data-highlighted:bg-(--liquid-blue) data-highlighted:text-white dark:data-highlighted:bg-(--liquid-blue) dark:data-highlighted:text-white",
        "data-disabled:pointer-events-none data-disabled:opacity-40",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto size-3.5 rtl:rotate-180 text-foreground/45 group-data-highlighted/context-menu-sub-trigger:text-white/90 group-data-popup-open/context-menu-sub-trigger:text-white/90" />
    </ContextMenuPrimitive.SubmenuTrigger>
  )
}

function ContextMenuSubContent({
  align = "start",
  alignOffset = -6,
  side = "inline-end",
  sideOffset = 4,
  className,
  children,
  ...props
}: ContextMenuContentProps) {
  const { isMobile, subStack, subSlotEl } =
    useContextMenuContext()
  const subCtx = React.useContext(MobileSubContext)

  if (isMobile) {
    const subId = subCtx?.subId
    if (!subId) return null

    const isActive = subStack[subStack.length - 1]?.id === subId
    const isOpen = subStack.some((entry) => entry.id === subId)

    // With a deeper level open this one stays mounted right here, only hidden:
    // rendered anywhere else it would remount, and the submenus in it would come
    // back under new ids that `subStack` doesn't know.
    if (isOpen && subSlotEl) {
      return createPortal(
        <div
          hidden={!isActive}
          className={isActive ? "flex flex-col gap-3" : "hidden"}
        >
          {renderMobileGroupedNodes(children)}
        </div>,
        subSlotEl
      )
    }

    return null
  }

  return (
    <ContextMenuContent
      data-slot="context-menu-sub-content"
      className={cn("min-w-[10rem]", className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    >
      {children}
    </ContextMenuContent>
  )
}

function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  defaultChecked = false,
  onCheckedChange,
  closeOnClick = false,
  disabled,
  inset,
  ...props
}: ContextMenuPrimitive.CheckboxItem.Props & {
  inset?: boolean
}) {
  const { isMobile, setOpen } = useContextMenuContext()
  const [uncontrolledChecked, setUncontrolledChecked] =
    React.useState(Boolean(defaultChecked))
  const isControlled = checked !== undefined
  const isChecked = isControlled ? Boolean(checked) : uncontrolledChecked

  if (isMobile) {
    return (
      <button
        type="button"
        role="menuitemcheckbox"
        aria-checked={isChecked}
        data-slot="context-menu-checkbox-item"
        data-checked={isChecked ? "" : undefined}
        data-inset={inset}
        data-disabled={disabled ? "" : undefined}
        disabled={disabled}
        onClick={() => {
          const next = !isChecked
          if (!isControlled) {
            setUncontrolledChecked(next)
          }
          ;(
            onCheckedChange as
              | ((checked: boolean, eventDetails?: unknown) => void)
              | undefined
          )?.(next, undefined)
          if (closeOnClick === true) {
            setOpen(false)
          }
        }}
        className={cn(
          "flex min-h-[50px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start text-[16px] font-normal text-foreground transition-colors outline-none select-none",
          "active:bg-black/[0.06] dark:active:bg-white/[0.1]",
          "data-inset:ps-11",
          "disabled:pointer-events-none disabled:opacity-40",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
          className
        )}
      >
        <span className="flex flex-1 items-center gap-3 truncate">
          {children}
        </span>
        {isChecked ? (
          <CheckIcon className="size-[18px] shrink-0 stroke-[2.25] text-(--liquid-blue)" />
        ) : null}
      </button>
    )
  }

  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        "group/context-menu-item relative flex min-h-[28px] w-full cursor-default items-center gap-2 rounded-[8px] py-1.5 pe-8 ps-2.5 text-[13px] font-medium text-foreground/90 outline-hidden select-none",
        "transition-colors duration-75",
        "data-inset:ps-8",
        "data-highlighted:bg-(--liquid-blue) data-highlighted:text-white dark:data-highlighted:bg-(--liquid-blue) dark:data-highlighted:text-white",
        "data-disabled:pointer-events-none data-disabled:opacity-40",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className
      )}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={onCheckedChange}
      closeOnClick={closeOnClick}
      disabled={disabled}
      {...props}
    >
      {children}
      <span
        className="pointer-events-none absolute end-2.5 flex items-center justify-center"
        data-slot="context-menu-checkbox-item-indicator"
      >
        <ContextMenuPrimitive.CheckboxItemIndicator>
          <CheckIcon className="size-3.5 stroke-[2.25]" />
        </ContextMenuPrimitive.CheckboxItemIndicator>
      </span>
    </ContextMenuPrimitive.CheckboxItem>
  )
}

function ContextMenuRadioGroup({
  value: controlledValue,
  defaultValue,
  onValueChange,
  disabled,
  className,
  children,
  ...props
}: ContextMenuPrimitive.RadioGroup.Props) {
  const { isMobile } = useContextMenuContext()
  const isControlled = controlledValue !== undefined
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState<unknown>(defaultValue)
  const currentValue = isControlled ? controlledValue : uncontrolledValue

  const handleValueChange = React.useCallback(
    (next: unknown) => {
      if (disabled) return
      if (!isControlled) {
        setUncontrolledValue(next)
      }
      ;(
        onValueChange as
          | ((value: unknown, eventDetails?: unknown) => void)
          | undefined
      )?.(next, undefined)
    },
    [disabled, isControlled, onValueChange]
  )

  if (isMobile) {
    return (
      <MobileRadioGroupContext.Provider
        value={{ value: currentValue, onValueChange: handleValueChange, disabled }}
      >
        <div
          role="radiogroup"
          data-slot="context-menu-radio-group"
          className={cn(
            "divide-y divide-black/[0.06] dark:divide-white/[0.08]",
            className
          )}
        >
          {children}
        </div>
      </MobileRadioGroupContext.Provider>
    )
  }

  return (
    <ContextMenuPrimitive.RadioGroup
      data-slot="context-menu-radio-group"
      value={controlledValue}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
      className={className}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.RadioGroup>
  )
}

function ContextMenuRadioItem({
  className,
  children,
  value,
  closeOnClick = false,
  disabled,
  onClick,
  inset,
  ...props
}: ContextMenuPrimitive.RadioItem.Props & {
  inset?: boolean
}) {
  const { isMobile, setOpen } = useContextMenuContext()
  const radioCtx = React.useContext(MobileRadioGroupContext)

  if (isMobile) {
    const isDisabled = Boolean(disabled || radioCtx?.disabled)
    const isChecked = radioCtx ? radioCtx.value === value : false

    return (
      <button
        type="button"
        role="menuitemradio"
        aria-checked={isChecked}
        data-slot="context-menu-radio-item"
        data-checked={isChecked ? "" : undefined}
        data-inset={inset}
        data-disabled={isDisabled ? "" : undefined}
        disabled={isDisabled}
        onClick={(e) => {
          ;(onClick as React.MouseEventHandler<HTMLButtonElement> | undefined)?.(
            e
          )
          if (!e.defaultPrevented) {
            radioCtx?.onValueChange(value)
            if (closeOnClick === true) {
              setOpen(false)
            }
          }
        }}
        className={cn(
          "flex min-h-[50px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start text-[16px] font-normal text-foreground transition-colors outline-none select-none",
          "active:bg-black/[0.06] dark:active:bg-white/[0.1]",
          isChecked && "font-medium text-(--liquid-blue)",
          "data-inset:ps-11",
          "disabled:pointer-events-none disabled:opacity-40",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
          className
        )}
      >
        <span className="flex flex-1 items-center gap-3 truncate">
          {children}
        </span>
        {isChecked ? (
          <CheckIcon className="size-[18px] shrink-0 stroke-[2.25] text-(--liquid-blue)" />
        ) : null}
      </button>
    )
  }

  return (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      data-inset={inset}
      value={value}
      closeOnClick={closeOnClick}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "group/context-menu-item relative flex min-h-[28px] w-full cursor-default items-center gap-2 rounded-[8px] py-1.5 pe-8 ps-2.5 text-[13px] font-medium text-foreground/90 outline-hidden select-none",
        "transition-colors duration-75",
        "data-inset:ps-8",
        "data-highlighted:bg-(--liquid-blue) data-highlighted:text-white dark:data-highlighted:bg-(--liquid-blue) dark:data-highlighted:text-white",
        "data-disabled:pointer-events-none data-disabled:opacity-40",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className
      )}
      {...props}
    >
      {children}
      <span
        className="pointer-events-none absolute end-2.5 flex items-center justify-center"
        data-slot="context-menu-radio-item-indicator"
      >
        <ContextMenuPrimitive.RadioItemIndicator>
          <CheckIcon className="size-3.5 stroke-[2.25]" />
        </ContextMenuPrimitive.RadioItemIndicator>
      </span>
    </ContextMenuPrimitive.RadioItem>
  )
}

function ContextMenuSeparator({
  className,
  ...props
}: ContextMenuPrimitive.Separator.Props) {
  const { isMobile } = useContextMenuContext()

  if (isMobile) {
    return (
      <div
        data-slot="context-menu-separator"
        role="separator"
        className={cn("h-px bg-black/[0.06] dark:bg-white/[0.08]", className)}
      />
    )
  }

  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn(
        "mx-2 my-1 h-px bg-black/[0.08] dark:bg-white/[0.11]",
        className
      )}
      {...props}
    />
  )
}
ContextMenuSeparator.displayName = "ContextMenuSeparator"

function ContextMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn(
        // `plaintext`: key symbols stay in front of their letter in RTL menus
        "ms-auto hidden ps-4 text-[12px] [unicode-bidi:plaintext] tracking-[0.04em] text-foreground/45 md:inline-block md:group-data-highlighted/context-menu-item:text-white/85",
        className
      )}
      {...props}
    />
  )
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuButton,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
}
