"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import {
  CheckIcon,
  Maximize2Icon,
  Minimize2Icon,
  PanelLeftIcon,
  PanelRightIcon,
} from "lucide-react"

import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import {
  LiquidGlassConfig,
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"

export interface SidebarMessages {
  title: string
  toggle: string
  /** Left trigger label when the provider has `side="double"`. */
  togglePrimary: string
  /** Right trigger label when the provider has `side="double"`. */
  toggleSecondary: string
  /** `SidebarFullWidthTrigger` labels. */
  fullWidth: string
  restoreWidth: string
  expandDragAriaLabel: string
  resizeAriaLabel: string
  expandDragTitle: string
  resizeTitle: string
  railAriaLabel: string
  railTitle: string
}

const SIDEBAR_MESSAGES: Record<LiquidGlassLocale, SidebarMessages> = {
  en: { title: "Sidebar", toggle: "Toggle Sidebar", togglePrimary: "Toggle Primary Sidebar", toggleSecondary: "Toggle Secondary Sidebar", fullWidth: "Expand to Full Width", restoreWidth: "Restore Width", expandDragAriaLabel: "Drag to expand sidebar", resizeAriaLabel: "Resize sidebar", expandDragTitle: "Drag to expand sidebar, double-click to reset", resizeTitle: "Drag to resize, double-click to reset", railAriaLabel: "Resize or toggle sidebar", railTitle: "Drag to resize, click to toggle, double-click to reset" },
  "zh-CN": { title: "侧边栏", toggle: "切换侧边栏", togglePrimary: "切换主侧边栏", toggleSecondary: "切换辅助侧边栏", fullWidth: "展开为全宽", restoreWidth: "恢复宽度", expandDragAriaLabel: "拖动展开侧边栏", resizeAriaLabel: "调整侧边栏宽度", expandDragTitle: "拖动展开侧边栏，双击重置展开", resizeTitle: "拖动调整宽度，双击重置", railAriaLabel: "调整侧边栏宽度或切换折叠", railTitle: "拖动调整宽度，点击切换折叠，双击重置" },
  "zh-TW": { title: "側邊欄", toggle: "切換側邊欄", togglePrimary: "切換主側邊欄", toggleSecondary: "切換輔助側邊欄", fullWidth: "展開為全寬", restoreWidth: "恢復寬度", expandDragAriaLabel: "拖曳展開側邊欄", resizeAriaLabel: "調整側邊欄寬度", expandDragTitle: "拖曳展開側邊欄，雙擊重設", resizeTitle: "拖曳調整寬度，雙擊重設", railAriaLabel: "調整側邊欄寬度或切換折疊", railTitle: "拖曳調整寬度，點擊切換折疊，雙擊重設" },
  ja: { title: "サイドバー", toggle: "サイドバーを切り替え", togglePrimary: "プライマリサイドバーを切り替え", toggleSecondary: "セカンダリサイドバーを切り替え", fullWidth: "全幅に広げる", restoreWidth: "元の幅に戻す", expandDragAriaLabel: "ドラッグしてサイドバーを展開", resizeAriaLabel: "サイドバーの幅を調整", expandDragTitle: "ドラッグして展開、ダブルクリックでリセット", resizeTitle: "ドラッグして幅を調整、ダブルクリックでリセット", railAriaLabel: "サイドバーの幅調整または折りたたみ切り替え", railTitle: "ドラッグで幅調整、クリックで切り替え、ダブルクリックでリセット" },
  ko: { title: "사이드바", toggle: "사이드바 전환", togglePrimary: "기본 사이드바 전환", toggleSecondary: "보조 사이드바 전환", fullWidth: "전체 너비로 펼치기", restoreWidth: "원래 너비로 되돌리기", expandDragAriaLabel: "드래그하여 사이드바 펼치기", resizeAriaLabel: "사이드바 너비 조절", expandDragTitle: "드래그하여 펼치기, 더블 클릭하여 초기화", resizeTitle: "드래그하여 너비 조절, 더블 클릭하여 초기화", railAriaLabel: "사이드바 너비 조절 또는 접기 전환", railTitle: "드래그로 너비 조절, 클릭으로 전환, 더블 클릭으로 초기화" },
  es: { title: "Barra lateral", toggle: "Alternar barra lateral", togglePrimary: "Alternar barra lateral principal", toggleSecondary: "Alternar barra lateral secundaria", fullWidth: "Expandir a todo el ancho", restoreWidth: "Restaurar ancho", expandDragAriaLabel: "Arrastra para expandir la barra lateral", resizeAriaLabel: "Cambiar ancho de la barra lateral", expandDragTitle: "Arrastra para expandir, doble clic para restablecer", resizeTitle: "Arrastra para redimensionar, doble clic para restablecer", railAriaLabel: "Redimensionar o alternar barra lateral", railTitle: "Arrastra para redimensionar, clic para alternar, doble clic para restablecer" },
  fr: { title: "Barre latérale", toggle: "Basculer la barre latérale", togglePrimary: "Basculer la barre latérale principale", toggleSecondary: "Basculer la barre latérale secondaire", fullWidth: "Afficher en pleine largeur", restoreWidth: "Rétablir la largeur", expandDragAriaLabel: "Glisser pour déployer la barre latérale", resizeAriaLabel: "Redimensionner la barre latérale", expandDragTitle: "Glisser pour déployer, double-clic pour réinitialiser", resizeTitle: "Glisser pour redimensionner, double-clic pour réinitialiser", railAriaLabel: "Redimensionner ou basculer la barre latérale", railTitle: "Glisser pour redimensionner, cliquer pour basculer, double-clic pour réinitialiser" },
  de: { title: "Seitenleiste", toggle: "Seitenleiste umschalten", togglePrimary: "Primäre Seitenleiste umschalten", toggleSecondary: "Sekundäre Seitenleiste umschalten", fullWidth: "Auf volle Breite erweitern", restoreWidth: "Breite wiederherstellen", expandDragAriaLabel: "Ziehen zum Erweitern der Seitenleiste", resizeAriaLabel: "Breite der Seitenleiste anpassen", expandDragTitle: "Ziehen zum Erweitern, Doppelklick zum Zurücksetzen", resizeTitle: "Ziehen zum Anpassen, Doppelklick zum Zurücksetzen", railAriaLabel: "Seitenleiste anpassen oder umschalten", railTitle: "Ziehen zum Anpassen, Klick zum Umschalten, Doppelklick zum Zurücksetzen" },
  pt: { title: "Barra lateral", toggle: "Alternar barra lateral", togglePrimary: "Alternar barra lateral principal", toggleSecondary: "Alternar barra lateral secundária", fullWidth: "Expandir para a largura total", restoreWidth: "Restaurar largura", expandDragAriaLabel: "Arraste para expandir a barra lateral", resizeAriaLabel: "Redimensionar barra lateral", expandDragTitle: "Arraste para expandir, clique duplo para redefinir", resizeTitle: "Arraste para redimensionar, clique duplo para redefinir", railAriaLabel: "Redimensionar ou alternar barra lateral", railTitle: "Arraste para redimensionar, clique para alternar, clique duplo para redefinir" },
  ru: { title: "Боковая панель", toggle: "Переключить боковую панель", togglePrimary: "Переключить основную боковую панель", toggleSecondary: "Переключить дополнительную боковую панель", fullWidth: "Развернуть на всю ширину", restoreWidth: "Восстановить ширину", expandDragAriaLabel: "Потяните, чтобы развернуть панель", resizeAriaLabel: "Изменить ширину боковой панели", expandDragTitle: "Потяните, чтобы развернуть, двойной клик — сброс", resizeTitle: "Потяните для изменения ширины, двойной клик — сброс", railAriaLabel: "Изменить ширину или свернуть панель", railTitle: "Потяните для ширины, клик — свернуть, двойной клик — сброс" },
  it: { title: "Barra laterale", toggle: "Attiva/disattiva barra laterale", togglePrimary: "Attiva/disattiva barra laterale principale", toggleSecondary: "Attiva/disattiva barra laterale secondaria", fullWidth: "Espandi a tutta larghezza", restoreWidth: "Ripristina larghezza", expandDragAriaLabel: "Trascina per espandere la barra laterale", resizeAriaLabel: "Ridimensiona barra laterale", expandDragTitle: "Trascina per espandere, doppio clic per ripristinare", resizeTitle: "Trascina per ridimensionare, doppio clic per ripristinare", railAriaLabel: "Ridimensiona o comprimi barra laterale", railTitle: "Trascina per ridimensionare, clic per comprimere, doppio clic per ripristinare" },
  ar: { title: "الشريط الجانبي", toggle: "تبديل الشريط الجانبي", togglePrimary: "تبديل الشريط الجانبي الأساسي", toggleSecondary: "تبديل الشريط الجانبي الثانوي", fullWidth: "توسيع إلى العرض الكامل", restoreWidth: "استعادة العرض", expandDragAriaLabel: "اسحب لتوسيع الشريط الجانبي", resizeAriaLabel: "تغيير عرض الشريط الجانبي", expandDragTitle: "اسحب للتوسيع، انقر مرتين لإعادة الضبط", resizeTitle: "اسحب لتغيير العرض، انقر مرتين لإعادة الضبط", railAriaLabel: "تغيير عرض الشريط الجانبي أو طيه", railTitle: "اسحب لتغيير العرض، انقر للتبديل، انقر مرتين لإعادة الضبط" },
}
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_NAME_RIGHT = "sidebar_state_right"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_DEFAULT_PX = 256
const SIDEBAR_WIDTH_MIN = 180
const SIDEBAR_WIDTH_MAX = 480
const SIDEBAR_MAX_RATIO = 0.55
/** Widest share both sidebars may take together, so the content always keeps some room. */
const SIDEBAR_DOUBLE_MAX_RATIO = 0.75
const SIDEBAR_COLLAPSE_OVERSHOOT = 48
const SIDEBAR_EXPAND_THRESHOLD = 32
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "3.25rem"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"

/** Follows the layout: "left" is the leading edge (on the right in RTL), "right" the trailing one. */
type SidebarSide = "left" | "right"

/** One value for both sidebars, or one per side. */
type SidebarSideValue<T> = T | { left?: T; right?: T }

function pickSide<T extends boolean | number>(
  value: SidebarSideValue<T> | undefined,
  side: SidebarSide
): T | undefined {
  return typeof value === "object" ? value[side] : value
}

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
  sidebarWidth: number | null
  setSidebarWidth: (width: number | null) => void
  isResizing: boolean
  setIsResizing: (resizing: boolean) => void
  minWidth: number
  maxWidth: number
  defaultWidth: number | undefined
  clampWidth: (nextWidth: number) => number
  /** Whether the sidebar takes the whole width while open. */
  isFullWidth: boolean
  setIsFullWidth: (isFullWidth: boolean) => void
}

/** Without `side="double"`, `left` and `right` are the same shared state. */
const SidebarContext = React.createContext<{
  isDouble: boolean
  /** Side whose sidebar currently hides everything else on desktop. */
  coveringSide: SidebarSide | null
  left: SidebarContextProps
  right: SidebarContextProps
} | null>(null)

/** `side` follows the layout: "left" is the leading edge, so it sits on the right in RTL. */
function isSidebarOnLeft(element: Element, side: SidebarSide) {
  return (side === "left") !== (getComputedStyle(element).direction === "rtl")
}

const SidebarInstanceContext = React.createContext<{
  side: SidebarSide
  collapsible: "offcanvas" | "icon" | "none"
}>({
  side: "left",
  collapsible: "offcanvas",
})

const SidebarMenuItemContext = React.createContext<{
  hasSub: boolean
  isSubOpen: boolean
  hasActiveSub: boolean
  dropdownOpen: boolean
  title: React.ReactNode
} | null>(null)

const SidebarCollapsedSubDepthContext = React.createContext(0)
const SidebarExpandedSubDepthContext = React.createContext(0)

const SidebarSubItemContext = React.createContext<{
  hasNestedSub: boolean
  isSubOpen: boolean
  hasActiveSub: boolean
} | null>(null)

function extractPlainText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join("").trim()
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractPlainText(node.props.children)
  }
  return ""
}

function hasActiveDescendant(nodes: React.ReactNode): boolean {
  let found = false
  React.Children.forEach(nodes, (child) => {
    if (
      found ||
      !React.isValidElement<{ children?: React.ReactNode; isActive?: boolean }>(
        child
      )
    ) {
      return
    }
    const type = child.type as { displayName?: string } | string
    const isMenuButton =
      type === SidebarMenuSubButton ||
      type === SidebarMenuButton ||
      (typeof type !== "string" &&
        (type?.displayName === "SidebarMenuSubButton" ||
          type?.displayName === "SidebarMenuButton"))

    if (isMenuButton && child.props.isActive) {
      found = true
      return
    }
    if (child.props.children) {
      found = hasActiveDescendant(child.props.children)
    }
  })
  return found
}

function inspectSidebarMenuSub(nodes: React.ReactNode): {
  hasSub: boolean
  isSubOpen: boolean
  hasActiveSub: boolean
} {
  let hasSub = false
  let isSubOpen = false
  let hasActiveSub = false

  React.Children.forEach(nodes, (child) => {
    if (
      !React.isValidElement<{ children?: React.ReactNode; open?: boolean }>(
        child
      )
    ) {
      return
    }
    const type = child.type as { displayName?: string } | string
    if (
      type === SidebarMenuSub ||
      (typeof type !== "string" && type?.displayName === "SidebarMenuSub")
    ) {
      hasSub = true
      if (child.props.open !== false) {
        isSubOpen = true
      }
      if (!hasActiveSub && child.props.children) {
        hasActiveSub = hasActiveDescendant(child.props.children)
      }
      return
    }
    if (
      type === SidebarMenuItem ||
      (typeof type !== "string" && type?.displayName === "SidebarMenuItem") ||
      type === SidebarMenuSubItem ||
      (typeof type !== "string" && type?.displayName === "SidebarMenuSubItem")
    ) {
      return
    }
    if (child.props.children) {
      const nested = inspectSidebarMenuSub(child.props.children)
      if (nested.hasSub) hasSub = true
      if (nested.isSubOpen) isSubOpen = true
      if (nested.hasActiveSub) hasActiveSub = true
    }
  })

  return { hasSub, isSubOpen, hasActiveSub }
}

function extractMenuItemTitle(nodes: React.ReactNode): string {
  let title = ""
  React.Children.forEach(nodes, (child) => {
    if (title || !React.isValidElement<{ children?: React.ReactNode }>(child)) {
      return
    }
    const type = child.type as { displayName?: string } | string
    if (
      type === SidebarMenuButton ||
      (typeof type !== "string" && type?.displayName === "SidebarMenuButton")
    ) {
      const btnProps = child.props as {
        tooltip?: unknown
        children?: React.ReactNode
      }
      if (typeof btnProps.tooltip === "string" && btnProps.tooltip.trim()) {
        title = btnProps.tooltip.trim()
      } else {
        title = extractPlainText(btnProps.children)
      }
      return
    }
    if (child.type === React.Fragment && child.props.children) {
      title = extractMenuItemTitle(child.props.children)
    }
  })
  return title
}

function stripTrailingIcons(children: React.ReactNode): React.ReactNode {
  const arr = React.Children.toArray(children)
  const isTrailingIcon = (node: React.ReactNode) =>
    React.isValidElement(node) &&
    (node.type === "svg" ||
      (typeof node.type !== "string" &&
        typeof node.type !== "undefined"))

  let end = arr.length
  while (end > 1 && isTrailingIcon(arr[end - 1])) {
    end -= 1
  }
  return end === arr.length ? children : arr.slice(0, end)
}

function useSidebarSides() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }

  return context
}

/**
 * State of the sidebar on `side`. Only matters with `<SidebarProvider side="double">`, where it
 * defaults to the `Sidebar` the caller is in, and to the left one anywhere else.
 */
function useSidebar(side?: SidebarSide) {
  const sides = useSidebarSides()
  const instance = React.useContext(SidebarInstanceContext)
  return sides[side ?? instance.side]
}

/** Open state, width and mobile sheet of one sidebar. */
function useSidebarState({
  side,
  isDouble,
  isMobile,
  openMobileSide,
  setOpenMobileSide,
  fullWidthSide,
  setFullWidthSide,
  wrapperRef,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  defaultWidth,
  width: widthProp,
  onWidthChange,
  minWidth = SIDEBAR_WIDTH_MIN,
  maxWidth = SIDEBAR_WIDTH_MAX,
}: {
  side: SidebarSide
  isDouble: boolean
  isMobile: boolean
  openMobileSide: SidebarSide | null
  setOpenMobileSide: React.Dispatch<React.SetStateAction<SidebarSide | null>>
  fullWidthSide: SidebarSide | null
  setFullWidthSide: React.Dispatch<React.SetStateAction<SidebarSide | null>>
  wrapperRef: React.RefObject<HTMLDivElement | null>
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: SidebarProviderDoubleProps["onOpenChange"]
  defaultWidth?: number
  width?: number
  onWidthChange?: SidebarProviderDoubleProps["onWidthChange"]
  minWidth?: number
  maxWidth?: number
}): SidebarContextProps {
  const [isResizing, setIsResizing] = React.useState(false)

  const openMobile = openMobileSide === side
  const setOpenMobile = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      // One sheet at a time: opening this side closes the other
      setOpenMobileSide((current) => {
        const isOpen = current === side
        const next = typeof value === "function" ? value(isOpen) : value
        return next ? side : isOpen ? null : current
      })
    },
    [setOpenMobileSide, side]
  )

  // Kept while the sidebar is closed, so it reopens the way it was left
  const isFullWidth = fullWidthSide === side
  const setIsFullWidth = React.useCallback(
    (value: boolean) =>
      setFullWidthSide((current) =>
        value ? side : current === side ? null : current
      ),
    [setFullWidthSide, side]
  )

  const [_width, _setWidth] = React.useState<number | null>(defaultWidth ?? null)
  const sidebarWidth = widthProp ?? _width
  const setSidebarWidth = React.useCallback(
    (nextWidth: number | null) => {
      if (widthProp === undefined) {
        _setWidth(nextWidth)
      }
      onWidthChange?.(
        nextWidth ?? defaultWidth ?? SIDEBAR_WIDTH_DEFAULT_PX,
        side
      )
    },
    [defaultWidth, onWidthChange, side, widthProp]
  )

  const clampWidth = React.useCallback(
    (nextWidth: number) => {
      const wrapper = wrapperRef.current
      const containerWidth = wrapper?.getBoundingClientRect().width ?? 0
      let dynamicMax = maxWidth
      if (wrapper && containerWidth > 0) {
        dynamicMax = Math.min(
          maxWidth,
          Math.round(containerWidth * SIDEBAR_MAX_RATIO)
        )
        if (isDouble) {
          const other = Array.from(
            wrapper.querySelectorAll(
              `[data-slot="sidebar"][data-side="${side === "left" ? "right" : "left"}"]`
            )
          ).find(
            (el) => el.closest('[data-slot="sidebar-wrapper"]') === wrapper
          )
          dynamicMax = Math.min(
            dynamicMax,
            Math.round(
              containerWidth * SIDEBAR_DOUBLE_MAX_RATIO -
                (other?.getBoundingClientRect().width ?? 0)
            )
          )
        }
        dynamicMax = Math.max(minWidth, dynamicMax)
      }
      return Math.round(Math.min(dynamicMax, Math.max(minWidth, nextWidth)))
    },
    [isDouble, maxWidth, minWidth, side, wrapperRef]
  )

  const [_open, _setOpen] = React.useState(defaultOpen)
  const open = openProp ?? _open
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value
      if (onOpenChange) {
        onOpenChange(openState, side)
      } else {
        _setOpen(openState)
      }

      const cookieName =
        isDouble && side === "right"
          ? SIDEBAR_COOKIE_NAME_RIGHT
          : SIDEBAR_COOKIE_NAME
      document.cookie = `${cookieName}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
    },
    [isDouble, onOpenChange, open, side]
  )

  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open)
  }, [isMobile, setOpen, setOpenMobile])

  const state = open ? "expanded" : "collapsed"

  return React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      toggleSidebar,
      sidebarWidth,
      setSidebarWidth,
      isResizing,
      setIsResizing,
      minWidth,
      maxWidth,
      defaultWidth,
      clampWidth,
      isFullWidth,
      setIsFullWidth,
    }),
    [
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
      sidebarWidth,
      setSidebarWidth,
      isResizing,
      minWidth,
      maxWidth,
      defaultWidth,
      clampWidth,
      isFullWidth,
      setIsFullWidth,
    ]
  )
}

function SidebarProvider({
  locale,
  messages,
  ...props
}: SidebarProviderProps & LiquidGlassTextProps<SidebarMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="sidebar"
      locale={locale}
      messages={messages}
    >
      <SidebarProviderRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

interface SidebarProviderSingleProps {
  /**
   * `single` shares one open state and width between everything inside. `double` holds a left and
   * a right `Sidebar` that open, resize and slide in on their own: `⌘B` / `Ctrl+B` toggles the
   * left one, `⌘⌥B` / `Ctrl+Alt+B` the right one, as in VS Code.
   * @default "single"
   */
  side?: "single"
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Initial desktop sidebar width in pixels (defaults to 16rem / 256px). */
  defaultWidth?: number
  /** Controlled desktop sidebar width in pixels. */
  width?: number
  /** Callback fired while dragging or resetting the sidebar resize handle. */
  onWidthChange?: (width: number) => void
  /** Minimum resizable width in pixels. @default 180 */
  minWidth?: number
  /** Maximum resizable width in pixels. @default 480 */
  maxWidth?: number
}

/** With `side="double"` each value is for both sidebars, or `{ left, right }`. */
interface SidebarProviderDoubleProps {
  side: "double"
  defaultOpen?: SidebarSideValue<boolean>
  open?: SidebarSideValue<boolean>
  onOpenChange?: (open: boolean, side: SidebarSide) => void
  defaultWidth?: SidebarSideValue<number>
  width?: SidebarSideValue<number>
  onWidthChange?: (width: number, side: SidebarSide) => void
  minWidth?: SidebarSideValue<number>
  maxWidth?: SidebarSideValue<number>
}

export type SidebarProviderProps = React.ComponentProps<"div"> &
  (SidebarProviderSingleProps | SidebarProviderDoubleProps)

function SidebarProviderRoot({
  side = "single",
  defaultOpen,
  open,
  onOpenChange,
  defaultWidth,
  width,
  onWidthChange,
  minWidth,
  maxWidth,
  className,
  style,
  children,
  ...props
}: SidebarProviderProps) {
  const isDouble = side === "double"
  const isMobile = useIsMobile()
  const [openMobileSide, setOpenMobileSide] =
    React.useState<SidebarSide | null>(null)
  const [fullWidthSide, setFullWidthSide] =
    React.useState<SidebarSide | null>(null)
  const wrapperRef = React.useRef<HTMLDivElement>(null)

  const optionsOf = (of: SidebarSide) => ({
    side: of,
    isDouble,
    isMobile,
    openMobileSide,
    setOpenMobileSide,
    fullWidthSide,
    setFullWidthSide,
    wrapperRef,
    defaultOpen: pickSide(defaultOpen, of),
    open: pickSide(open, of),
    onOpenChange,
    defaultWidth: pickSide(defaultWidth, of),
    width: pickSide(width, of),
    onWidthChange,
    minWidth: pickSide(minWidth, of),
    maxWidth: pickSide(maxWidth, of),
  })
  const left = useSidebarState(optionsOf("left"))
  const ownRight = useSidebarState(optionsOf("right"))
  const right = isDouble ? ownRight : left

  const coveringSide =
    !isMobile &&
    fullWidthSide !== null &&
    (fullWidthSide === "left" ? left : right).open
      ? fullWidthSide
      : null

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isRight = isDouble && event.altKey
      if (
        (event.metaKey || event.ctrlKey) &&
        (event.key === SIDEBAR_KEYBOARD_SHORTCUT ||
          // On macOS ⌥ turns the key into another character ("∫"), so read the physical one
          (isRight && event.code === "KeyB"))
      ) {
        event.preventDefault()
        const target = isRight ? right : left
        if (isDouble && coveringSide && target !== (coveringSide === "left" ? left : right)) {
          // Hidden behind the full-width one: show it rather than toggle it out of sight
          setFullWidthSide(null)
          target.setOpen(true)
        } else {
          target.toggleSidebar()
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [coveringSide, isDouble, left, right])

  const contextValue = React.useMemo(
    () => ({ isDouble, coveringSide, left, right }),
    [isDouble, coveringSide, left, right]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipProvider delay={120}>
        <div
          ref={wrapperRef}
          data-slot="sidebar-wrapper"
          data-resizing={left.isResizing || right.isResizing ? "true" : undefined}
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH,
              "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
              ...style,
              // With two sidebars each one sets its own width
              ...(!isDouble && left.sidebarWidth !== null
                ? { "--sidebar-width": `${left.sidebarWidth}px` }
                : null),
            } as React.CSSProperties
          }
          className={cn(
            "group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-transparent",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  )
}

export interface SidebarProps extends React.ComponentProps<"div"> {
  /**
   * Side on which the sidebar is anchored.
   * @default "left"
   */
  side?: SidebarSide
  /**
   * Edge from which the mobile sheet opens. Defaults to `side`.
   */
  mobileSide?: "top" | "right" | "bottom" | "left"
  /**
   * Visual layout style: macOS 27 `floating` glass pill panel, `inset` split-view, or docked `sidebar`.
   * @default "sidebar"
   */
  variant?: "sidebar" | "floating" | "inset"
  /**
   * Collapse behavior when toggled.
   * @default "offcanvas"
   */
  collapsible?: "offcanvas" | "icon" | "none"
  /**
   * Renders the Apple 27 translucent Liquid Glass sidebar surface (`LiquidSurfaceBackdrop` on floating).
   * `glass={false}` renders the same surface opaque (Tinted-end colors at 100% opacity).
   * @default true
   */
  glass?: boolean
  /**
   * Enables dragging the handle between the sidebar and main inset to adjust their split ratio.
   * Double-click the handle to reset to the default width.
   * @default true
   */
  resizable?: boolean
}

function SidebarGlassLayer({
  glass,
  variant,
}: {
  glass: boolean
  variant: "sidebar" | "floating" | "inset"
}) {
  return (
    <LiquidOpaqueSurface enabled={!glass}>
      {variant === "floating" ? (
        <LiquidSurfaceBackdrop radius={22} bezel={20} size="large" />
      ) : (
        <LiquidSurfaceBackdrop
          radius="auto"
          bezel={20}
          size="large"
          data-slot="sidebar-glass-backdrop"
        />
      )}
    </LiquidOpaqueSurface>
  )
}

function hasSidebarRail(nodes: React.ReactNode): boolean {
  let found = false
  React.Children.forEach(nodes, (child) => {
    if (found || !React.isValidElement<{ children?: React.ReactNode }>(child)) {
      return
    }
    const type = child.type as { displayName?: string } | string
    if (
      type === SidebarRail ||
      (typeof type !== "string" && type?.displayName === "SidebarRail")
    ) {
      found = true
      return
    }
    if (child.type === React.Fragment && child.props.children) {
      found = hasSidebarRail(child.props.children)
    }
  })
  return found
}

function SidebarResizeHandle({
  side,
  variant,
  inline = false,
}: {
  side: SidebarSide
  variant: "sidebar" | "floating" | "inset"
  inline?: boolean
}) {
  const reduceMotion = useLiquidReducedMotion()
  const {
    state,
    setOpen,
    sidebarWidth,
    setSidebarWidth,
    isResizing,
    setIsResizing,
    minWidth,
    maxWidth,
    defaultWidth,
    clampWidth,
  } = useSidebar()
  const { collapsible } = React.useContext(SidebarInstanceContext)
  const isCollapsed = !inline && state === "collapsed"

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.preventDefault()

    const sidebarEl = event.currentTarget.parentElement
    const wasCollapsed = isCollapsed
    let hasExpanded = !wasCollapsed
    let canCollapse = !wasCollapsed
    const startWidth = wasCollapsed
      ? collapsible === "offcanvas"
        ? 0
        : (sidebarEl?.getBoundingClientRect().width ?? 0)
      : (sidebarEl?.getBoundingClientRect().width ??
          sidebarWidth ??
          defaultWidth ??
          SIDEBAR_WIDTH_DEFAULT_PX)
    const startX = event.clientX

    setIsResizing(true)
    const prevCursor = document.body.style.cursor
    const prevUserSelect = document.body.style.userSelect
    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"

    const onLeft = isSidebarOnLeft(event.currentTarget, side)

    const onPointerMove = (moveEvent: PointerEvent) => {
      const delta = onLeft
        ? moveEvent.clientX - startX
        : startX - moveEvent.clientX

      if (!hasExpanded) {
        if (delta >= SIDEBAR_EXPAND_THRESHOLD) {
          hasExpanded = true
          setOpen(true)
          setSidebarWidth(clampWidth(Math.max(minWidth, startWidth + delta)))
        }
        return
      }

      const rawNextWidth = startWidth + delta
      if (rawNextWidth >= minWidth) {
        canCollapse = true
      }
      if (
        canCollapse &&
        collapsible !== "none" &&
        rawNextWidth < minWidth - SIDEBAR_COLLAPSE_OVERSHOOT
      ) {
        cleanup()
        setOpen(false)
        return
      }
      setSidebarWidth(clampWidth(rawNextWidth))
    }

    const cleanup = () => {
      setIsResizing(false)
      document.body.style.cursor = prevCursor
      document.body.style.userSelect = prevUserSelect
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", cleanup)
      window.removeEventListener("pointercancel", cleanup)
    }

    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", cleanup)
    window.addEventListener("pointercancel", cleanup)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const onLeft = isSidebarOnLeft(event.currentTarget, side)
    if (isCollapsed) {
      if (event.key === (onLeft ? "ArrowRight" : "ArrowLeft")) {
        event.preventDefault()
        setOpen(true)
      }
      return
    }

    const currentWidth =
      event.currentTarget.parentElement?.getBoundingClientRect().width ??
      sidebarWidth ??
      defaultWidth ??
      SIDEBAR_WIDTH_DEFAULT_PX
    const step = event.shiftKey ? 32 : 16

    if (event.key === "ArrowRight") {
      event.preventDefault()
      const delta = onLeft ? step : -step
      setSidebarWidth(clampWidth(currentWidth + delta))
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      const delta = onLeft ? -step : step
      setSidebarWidth(clampWidth(currentWidth + delta))
    } else if (event.key === "Home") {
      event.preventDefault()
      setSidebarWidth(defaultWidth ?? null)
    }
  }

  const t = useLiquidGlassTranslation("sidebar", SIDEBAR_MESSAGES)

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={isCollapsed ? t.expandDragAriaLabel : t.resizeAriaLabel}
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      aria-valuenow={Math.round(
        sidebarWidth ?? defaultWidth ?? SIDEBAR_WIDTH_DEFAULT_PX
      )}
      tabIndex={0}
      title={isCollapsed ? t.expandDragTitle : t.resizeTitle}
      data-slot="sidebar-resize-handle"
      data-sidebar="resize-handle"
      data-resizing={isResizing ? "true" : undefined}
      onPointerDown={handlePointerDown}
      onDoubleClick={() => {
        if (isCollapsed) {
          setOpen(true)
        }
        setSidebarWidth(defaultWidth ?? null)
      }}
      onKeyDown={handleKeyDown}
      className={cn(
        "group/resize absolute z-20 hidden cursor-col-resize touch-none items-center justify-center outline-hidden select-none md:flex",
        !inline &&
          (side === "left"
            ? "group-data-[state=collapsed]:cursor-e-resize rtl:group-data-[state=collapsed]:cursor-w-resize group-data-[collapsible=offcanvas]:-end-3 group-data-[collapsible=offcanvas]:w-3"
            : "group-data-[state=collapsed]:cursor-w-resize rtl:group-data-[state=collapsed]:cursor-e-resize group-data-[collapsible=offcanvas]:-start-3 group-data-[collapsible=offcanvas]:w-3"),
        inline
          ? side === "left"
            ? "inset-y-0 end-0 w-2.5"
            : "inset-y-0 start-0 w-2.5"
          : variant === "floating" || variant === "inset"
            ? side === "left"
              ? "inset-y-5 end-0 w-2.5"
              : "inset-y-5 start-0 w-2.5"
            : side === "left"
              ? "inset-y-0 -end-1.5 w-3"
              : "inset-y-0 -start-1.5 w-3",
        "after:pointer-events-none after:absolute after:inset-y-2 after:left-1/2 after:w-[1.5px] after:-translate-x-1/2 after:rounded-full after:bg-transparent after:transition-colors after:duration-150",
        "hover:after:bg-(--liquid-blue)/35 focus-visible:after:bg-(--liquid-blue)/55 data-[resizing=true]:after:bg-(--liquid-blue)/55"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative z-10 h-9 w-1 rounded-full bg-(--liquid-blue)/85 opacity-0 transition-all duration-150",
          reduceMotion && "transition-none",
          "group-hover/resize:h-12 group-hover/resize:w-[4.5px] group-hover/resize:opacity-100",
          "group-focus-visible/resize:h-12 group-focus-visible/resize:w-[4.5px] group-focus-visible/resize:bg-(--liquid-blue) group-focus-visible/resize:opacity-100",
          "group-data-[resizing=true]/resize:h-14 group-data-[resizing=true]/resize:w-[4.5px] group-data-[resizing=true]/resize:bg-(--liquid-blue) group-data-[resizing=true]/resize:opacity-100"
        )}
      />
    </div>
  )
}

/** Hides what a full-width sidebar covers, once it has grown over it. */
const sidebarCoveredClassName =
  "md:invisible md:transition-[visibility] md:duration-260"

function Sidebar(props: React.ComponentProps<typeof SidebarImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <SidebarImpl {...props} />
    </LiquidGlassConfig>
  )
}

function SidebarImpl({
  side = "left",
  mobileSide,
  variant = "sidebar",
  collapsible = "offcanvas",
  glass: glassProp,
  resizable = true,
  className,
  children,
  dir,
  ...props
}: SidebarProps) {
  const glass = useInheritedGlass(glassProp)
  const reduceMotion = useLiquidReducedMotion()
  const t = useLiquidGlassTranslation("sidebar", SIDEBAR_MESSAGES)
  const { isDouble, coveringSide } = useSidebarSides()
  const {
    isMobile,
    state,
    openMobile,
    setOpenMobile,
    sidebarWidth,
    isFullWidth,
  } = useSidebar(side)
  const isCovered = isDouble && coveringSide !== null && coveringSide !== side
  const isRtl = useDirection() === "rtl"
  const instanceCtx = React.useMemo(
    () => ({ side, collapsible }),
    [side, collapsible]
  )
  const showBuiltInResizeHandle = resizable && !hasSidebarRail(children)
  const ownWidth =
    isDouble && sidebarWidth !== null
      ? ({ "--sidebar-width": `${sidebarWidth}px` } as React.CSSProperties)
      : undefined

  if (collapsible === "none") {
    return (
      <SidebarInstanceContext.Provider value={instanceCtx}>
        <div
          data-slot="sidebar"
          data-side={side}
          data-glass={glass ? "true" : "false"}
          className={cn(
            "relative isolate flex h-full min-h-0 w-(--sidebar-width) shrink-0 flex-col overflow-clip bg-transparent text-sidebar-foreground",
            "z-0",
            !reduceMotion &&
              "transition-[width,margin,z-index] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[resizing=true]/sidebar-wrapper:transition-none",
            className,
            // The negative margin keeps the content beside it where it is
            isFullWidth && [
              "z-20 w-full",
              side === "left"
                ? "me-[calc(var(--sidebar-width)-100%)]"
                : "ms-[calc(var(--sidebar-width)-100%)]",
            ],
            isCovered && sidebarCoveredClassName
          )}
          {...liquidOpaqueSurfaceProps(!glass)}
          {...props}
          style={{ ...ownWidth, ...props.style }}
        >
          <SidebarGlassLayer glass={glass} variant={variant} />
          <OverGlass opaque={!glass}>{children}</OverGlass>
          {showBuiltInResizeHandle && !isFullWidth ? (
            <SidebarResizeHandle side={side} variant={variant} inline />
          ) : null}
        </div>
      </SidebarInstanceContext.Provider>
    )
  }

  if (isMobile) {
    // Sheet sides are physical, the sidebar's own `side` follows the layout
    const resolvedMobileSide =
      mobileSide ??
      (isRtl ? (side === "left" ? "right" : "left") : side)
    const isHorizontalMobileSide =
      resolvedMobileSide === "left" || resolvedMobileSide === "right"
    return (
      <SidebarInstanceContext.Provider value={instanceCtx}>
        <Sheet open={openMobile} onOpenChange={setOpenMobile} {...props}>
          <SheetContent
            dir={dir}
            data-sidebar="sidebar"
            data-slot="sidebar"
            data-mobile="true"
            glass={glass}
            // Flush with the screen edge on phones, whatever the `variant`
            rounded={false}
            showCloseButton={false}
            className={cn(
              "p-0 text-sidebar-foreground",
              isHorizontalMobileSide && "w-(--sidebar-width)",
              !reduceMotion && "transition-[transform,opacity,width,max-width]",
              isFullWidth &&
                "data-[side=left]:w-full data-[side=left]:max-w-full data-[side=right]:w-full data-[side=right]:max-w-full"
            )}
            style={
              isHorizontalMobileSide
                ? ({
                    "--sidebar-width": SIDEBAR_WIDTH_MOBILE,
                  } as React.CSSProperties)
                : undefined
            }
            side={resolvedMobileSide}
          >
            <SheetHeader className="sr-only">
              <SheetTitle>{t.title}</SheetTitle>
              <SheetDescription>{t.title}</SheetDescription>
            </SheetHeader>
            <div className="flex h-full w-full flex-col">
              <OverGlass opaque={!glass}>{children}</OverGlass>
            </div>
          </SheetContent>
        </Sheet>
      </SidebarInstanceContext.Provider>
    )
  }

  const isFull = isFullWidth && state === "expanded"

  return (
    <SidebarInstanceContext.Provider value={instanceCtx}>
      <div
        className={cn(
          "group peer hidden text-sidebar-foreground md:block",
          isCovered && sidebarCoveredClassName
        )}
        data-full-width={isFull ? "true" : undefined}
        data-state={state}
        data-collapsible={state === "collapsed" ? collapsible : ""}
        data-variant={variant}
        data-side={side}
        data-glass={glass ? "true" : "false"}
        data-slot="sidebar"
        style={ownWidth}
      >
        {/* Layout spacer matching desktop sidebar width */}
        <div
          data-slot="sidebar-gap"
          className={cn(
            "relative w-(--sidebar-width) bg-transparent transition-[width] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[resizing=true]/sidebar-wrapper:transition-none motion-reduce:transition-none",
            reduceMotion && "transition-none",
            "group-data-[collapsible=offcanvas]:w-0",
            // Leaves the inset its margin once the panel has slid away
            isDouble &&
              variant !== "sidebar" &&
              "group-data-[collapsible=offcanvas]:w-2.5",
            "group-data-[side=right]:rotate-180",
            variant === "floating" || variant === "inset"
              ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(5)))]"
              : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
          )}
        />
        <div
          data-slot="sidebar-container"
          data-side={side}
          className={cn(
            "fixed inset-y-0 z-10 hidden w-(--sidebar-width) transition-[inset-inline-start,inset-inline-end,width,z-index] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[resizing=true]/sidebar-wrapper:transition-none motion-reduce:transition-none",
            reduceMotion && "transition-none",
            "data-[side=left]:start-0 data-[side=left]:group-data-[collapsible=offcanvas]:start-[calc(var(--sidebar-width)*-1)]",
            "data-[side=right]:end-0 data-[side=right]:group-data-[collapsible=offcanvas]:end-[calc(var(--sidebar-width)*-1)] md:flex",
            variant === "floating" || variant === "inset"
              ? "p-2.5 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(5)))]"
              : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-e group-data-[side=left]:border-black/[0.07] group-data-[side=right]:border-s group-data-[side=right]:border-black/[0.07] dark:group-data-[side=left]:border-white/[0.1] dark:group-data-[side=right]:border-white/[0.1]",
            className,
            // Grows over the content, which keeps its layout underneath
            isFull && "z-20 w-full"
          )}
          {...props}
        >
          <div
            data-sidebar="sidebar"
            data-slot="sidebar-inner"
            {...liquidOpaqueSurfaceProps(!glass)}
            className={cn(
              "relative isolate flex size-full min-h-0 min-w-0 flex-col overflow-clip bg-transparent",
              "group-data-[variant=floating]:rounded-[22px]",
              "group-data-[variant=floating]:shadow-[0_18px_46px_-10px_var(--liquid-panel-shadow),0_4px_14px_-2px_var(--liquid-panel-shadow-contact),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)] dark:group-data-[variant=floating]:shadow-[0_22px_54px_-10px_rgba(0,0,0,0.64),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]",
              "group-data-[variant=inset]:rounded-[18px] group-data-[variant=inset]:shadow-[0_0_0_0.5px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.65)] dark:group-data-[variant=inset]:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12),inset_0_1px_0_rgba(255,255,255,0.14)]"
            )}
          >
            <SidebarGlassLayer glass={glass} variant={variant} />
            <OverGlass opaque={!glass}>{children}</OverGlass>
          </div>
          {showBuiltInResizeHandle && !isFull ? (
            <SidebarResizeHandle side={side} variant={variant} />
          ) : null}
        </div>
      </div>
    </SidebarInstanceContext.Provider>
  )
}

function SidebarTrigger({
  side: sideProp,
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button> & {
  /**
   * Sidebar to toggle under `<SidebarProvider side="double">`. Defaults to the `Sidebar` the
   * trigger is in, and to the left one anywhere else.
   */
  side?: SidebarSide
}) {
  const { isDouble } = useSidebarSides()
  const instance = React.useContext(SidebarInstanceContext)
  const side = sideProp ?? (isDouble ? instance.side : "left")
  const { toggleSidebar } = useSidebar(side)
  const t = useLiquidGlassTranslation("sidebar", SIDEBAR_MESSAGES)
  const Icon = side === "right" ? PanelRightIcon : PanelLeftIcon

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      className={cn("rounded-full", className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <Icon className="rtl:rotate-180" />
      <span className="sr-only">
        {!isDouble
          ? t.toggle
          : side === "right"
            ? t.toggleSecondary
            : t.togglePrimary}
      </span>
    </Button>
  )
}

/** Expands the sidebar over everything beside it, and back on the next press. */
function SidebarFullWidthTrigger({
  side,
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button> & {
  /** Sidebar to expand. Defaults to the `Sidebar` the trigger is in. */
  side?: SidebarSide
}) {
  const { isFullWidth, setIsFullWidth } = useSidebar(side)
  const t = useLiquidGlassTranslation("sidebar", SIDEBAR_MESSAGES)

  return (
    <Button
      data-sidebar="full-width-trigger"
      data-slot="sidebar-full-width-trigger"
      variant="ghost"
      size="icon-sm"
      className={cn(
        "shrink-0 rounded-full group-data-[collapsible=icon]:hidden",
        // A sheet from the top or bottom already spans the screen
        "[[data-mobile=true]:is([data-side=top],[data-side=bottom])_&]:hidden",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        setIsFullWidth(!isFullWidth)
      }}
      {...props}
    >
      {isFullWidth ? <Minimize2Icon /> : <Maximize2Icon />}
      <span className="sr-only">
        {isFullWidth ? t.restoreWidth : t.fullWidth}
      </span>
    </Button>
  )
}

function SidebarRail({
  className,
  onClick,
  onPointerDown,
  onDoubleClick,
  ...props
}: React.ComponentProps<"button">) {
  const {
    state,
    setOpen,
    toggleSidebar,
    sidebarWidth,
    setSidebarWidth,
    isResizing,
    setIsResizing,
    minWidth,
    defaultWidth,
    clampWidth,
  } = useSidebar()
  const { side, collapsible } = React.useContext(SidebarInstanceContext)
  const didDragRef = React.useRef(false)

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event)
    if (event.defaultPrevented || event.button !== 0) {
      return
    }

    const containerEl = event.currentTarget.closest(
      "[data-slot='sidebar-container'], [data-slot='sidebar']"
    )
    const wasCollapsed = state === "collapsed"
    let hasExpanded = !wasCollapsed
    let canCollapse = !wasCollapsed
    const startWidth = wasCollapsed
      ? collapsible === "offcanvas"
        ? 0
        : (containerEl?.getBoundingClientRect().width ?? 0)
      : (containerEl?.getBoundingClientRect().width ??
          sidebarWidth ??
          defaultWidth ??
          SIDEBAR_WIDTH_DEFAULT_PX)
    const startX = event.clientX
    const onLeft = isSidebarOnLeft(event.currentTarget, side)
    didDragRef.current = false

    let dragging = false
    let prevCursor = ""
    let prevUserSelect = ""

    const onPointerMove = (moveEvent: PointerEvent) => {
      const rawDelta = moveEvent.clientX - startX
      if (!dragging && Math.abs(rawDelta) < 3) return
      if (!dragging) {
        dragging = true
        didDragRef.current = true
        setIsResizing(true)
        prevCursor = document.body.style.cursor
        prevUserSelect = document.body.style.userSelect
        document.body.style.cursor = "col-resize"
        document.body.style.userSelect = "none"
      }
      const delta = onLeft ? rawDelta : -rawDelta
      if (!hasExpanded) {
        if (delta >= SIDEBAR_EXPAND_THRESHOLD) {
          hasExpanded = true
          setOpen(true)
          setSidebarWidth(clampWidth(Math.max(minWidth, startWidth + delta)))
        }
        return
      }
      const rawNextWidth = startWidth + delta
      if (rawNextWidth >= minWidth) {
        canCollapse = true
      }
      if (
        canCollapse &&
        collapsible !== "none" &&
        rawNextWidth < minWidth - SIDEBAR_COLLAPSE_OVERSHOOT
      ) {
        cleanup()
        setOpen(false)
        return
      }
      setSidebarWidth(clampWidth(rawNextWidth))
    }

    const cleanup = () => {
      if (dragging) {
        setIsResizing(false)
        document.body.style.cursor = prevCursor
        document.body.style.userSelect = prevUserSelect
      }
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", cleanup)
      window.removeEventListener("pointercancel", cleanup)
    }

    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", cleanup)
    window.addEventListener("pointercancel", cleanup)
  }

  const t = useLiquidGlassTranslation("sidebar", SIDEBAR_MESSAGES)

  return (
    <button
      data-sidebar="rail"
      data-slot="sidebar-rail"
      data-resizing={isResizing ? "true" : undefined}
      aria-label={t.railAriaLabel}
      tabIndex={-1}
      onPointerDown={handlePointerDown}
      onClick={(event) => {
        onClick?.(event)
        if (didDragRef.current) {
          didDragRef.current = false
          return
        }
        toggleSidebar()
      }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event)
        setSidebarWidth(defaultWidth ?? null)
      }}
      title={t.railTitle}
      className={cn(
        "group-data-[full-width=true]:hidden absolute inset-y-0 z-20 hidden w-4 touch-none transition-all ease-linear group-data-[side=left]:-end-4 group-data-[side=right]:start-0 after:absolute after:inset-y-0 after:start-1/2 after:w-[2px] after:rounded-full hover:after:bg-(--liquid-blue)/45 data-[resizing=true]:after:bg-(--liquid-blue) sm:flex ltr:-translate-x-1/2 rtl:translate-x-1/2",
        "cursor-col-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize rtl:[[data-side=left][data-state=collapsed]_&]:cursor-w-resize rtl:[[data-side=right][data-state=collapsed]_&]:cursor-e-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:start-full hover:group-data-[collapsible=offcanvas]:bg-black/[0.04] dark:hover:group-data-[collapsible=offcanvas]:bg-white/[0.06]",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-end-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-start-2",
        className
      )}
      {...props}
    />
  )
}
SidebarRail.displayName = "SidebarRail"

export interface SidebarInsetProps extends React.ComponentProps<"main"> {
  /**
   * Renders the same Apple 27 Liquid Glass surface as the floating `Sidebar`
   * (`LiquidSurfaceBackdrop size="large"`), with Over-Glass content.
   * @default true
   */
  glass?: boolean
}

function SidebarInset(props: React.ComponentProps<typeof SidebarInsetImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <SidebarInsetImpl {...props} />
    </LiquidGlassConfig>
  )
}

function SidebarInsetImpl({
  glass: glassProp,
  className,
  children,
  ...props
}: SidebarInsetProps) {
  const glass = useInheritedGlass(glassProp)
  const sides = React.useContext(SidebarContext)
  const isDouble = sides?.isDouble
  return (
    <main
      data-slot="sidebar-inset"
      data-glass={glass ? "true" : "false"}
      className={cn(
        "relative flex w-full min-w-0 flex-1 flex-col",
        "isolate bg-transparent",
        isDouble
          ? // `peer` only sees the sidebar before the inset, so look at the whole wrapper. A floating
            // or inset sidebar brings its own gap; the margin stays on a side that has none.
            [
              "md:group-has-data-[variant=floating]/sidebar-wrapper:m-2.5 md:group-has-data-[variant=floating]/sidebar-wrapper:rounded-[22px]",
              "md:group-has-data-[variant=inset]/sidebar-wrapper:m-2.5 md:group-has-data-[variant=inset]/sidebar-wrapper:rounded-[20px]",
              "md:group-has-[[data-side=left][data-variant]:not([data-variant=sidebar])]/sidebar-wrapper:ms-0",
              "md:group-has-[[data-side=right][data-variant]:not([data-variant=sidebar])]/sidebar-wrapper:me-0",
            ]
          : [
              "md:peer-data-[variant=inset]:m-2.5 md:peer-data-[variant=inset]:ms-0 md:peer-data-[variant=inset]:rounded-[20px]",
              "md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ms-2.5",
            ],
        // Same elevation as the floating glass Sidebar panel, shown whenever the
        // inset sits beside a floating / inset sidebar (desktop only: on phones it is flush).
        "md:group-has-data-[variant=floating]/sidebar-wrapper:shadow-[0_18px_46px_-10px_var(--liquid-panel-shadow),0_4px_14px_-2px_var(--liquid-panel-shadow-contact),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)] dark:md:group-has-data-[variant=floating]/sidebar-wrapper:shadow-[0_22px_54px_-10px_rgba(0,0,0,0.64),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)] md:group-has-data-[variant=inset]/sidebar-wrapper:shadow-[0_0_0_0.5px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.65)] dark:md:group-has-data-[variant=inset]/sidebar-wrapper:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12),inset_0_1px_0_rgba(255,255,255,0.14)]",
        className,
        sides?.coveringSide && sidebarCoveredClassName
      )}
      {...liquidOpaqueSurfaceProps(!glass)}
      {...props}
    >
      <LiquidOpaqueSurface enabled={!glass}>
        <LiquidSurfaceBackdrop radius="auto" bezel={20} size="large" />
      </LiquidOpaqueSurface>
      <OverGlass opaque={!glass}>{children}</OverGlass>
    </main>
  )
}

function SidebarInput({
  className,
  surface = "over-glass",
  size = "sm",
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      surface={surface}
      size={size}
      className={cn("w-full shadow-none", className)}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex flex-col gap-2 p-2.5", className)}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("flex flex-col gap-2 p-2.5", className)}
      {...props}
    />
  )
}

function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn(
        "mx-3 data-horizontal:w-auto bg-black/[0.07] dark:bg-white/[0.1]",
        className
      )}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "no-scrollbar flex min-h-0 flex-1 flex-col gap-0 overflow-x-hidden overflow-y-auto group-data-[collapsible=icon]:overflow-hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
      {...props}
    />
  )
}

function SidebarGroupLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div"> & React.ComponentProps<"div">) {
  const reduceMotion = useLiquidReducedMotion()
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex h-7 shrink-0 items-center rounded-md px-2.5 text-[11.5px] font-semibold tracking-wide text-foreground/48 outline-hidden transition-[margin,opacity] duration-200 ease-linear motion-reduce:transition-none group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:-mt-7 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 focus-visible:ring-(--liquid-blue)/45 [&>svg]:size-3.5 [&>svg]:shrink-0",
          reduceMotion && "transition-none",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-group-label",
      sidebar: "group-label",
    },
  })
}

function SidebarGroupAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<"button"> & React.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "absolute top-3 end-3 flex aspect-square w-5 cursor-pointer items-center justify-center rounded-full p-0 text-foreground/60 outline-hidden transition-colors group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 hover:bg-black/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-(--liquid-blue)/45 md:after:hidden dark:hover:bg-white/[0.1] [&>svg]:size-3.5 [&>svg]:shrink-0",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-group-action",
      sidebar: "group-action",
    },
  })
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full text-sm", className)}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col gap-0.5", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({
  className,
  children,
  ...props
}: React.ComponentProps<"li">) {
  const { isMobile, state } = useSidebar()
  const { collapsible } = React.useContext(SidebarInstanceContext)
  const isIconCollapsed =
    !isMobile && state === "collapsed" && collapsible === "icon"
  const { hasSub, isSubOpen, hasActiveSub } = inspectSidebarMenuSub(children)
  const [dropdownOpen, setDropdownOpen] = React.useState(false)

  React.useEffect(() => {
    if (!isIconCollapsed || !hasSub) {
      setDropdownOpen(false)
    }
  }, [isIconCollapsed, hasSub])

  const title = React.useMemo(
    () => (isIconCollapsed && hasSub ? extractMenuItemTitle(children) : ""),
    [children, hasSub, isIconCollapsed]
  )

  const itemCtx = React.useMemo(
    () =>
      hasSub
        ? { hasSub: true, isSubOpen, hasActiveSub, dropdownOpen, title }
        : null,
    [dropdownOpen, hasActiveSub, hasSub, isSubOpen, title]
  )

  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    >
      {itemCtx ? (
        <SidebarMenuItemContext.Provider value={itemCtx}>
          {isIconCollapsed ? (
            <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
              {children}
            </DropdownMenu>
          ) : (
            children
          )}
        </SidebarMenuItemContext.Provider>
      ) : (
        children
      )}
    </li>
  )
}
SidebarMenuItem.displayName = "SidebarMenuItem"

const sidebarMenuButtonVariants = cva(
  [
    "peer/menu-button group/menu-button flex w-full cursor-pointer items-center gap-2.5 overflow-hidden rounded-[12px] px-2.5 py-2 text-start text-[15px] outline-hidden select-none md:gap-2 md:rounded-[10px] md:px-2.5 md:py-1.5 md:text-[13px]",
    "transition-[width,height,padding,background-color,color] duration-150 ease-out motion-reduce:transition-none",
    "group-has-data-[sidebar=menu-action]/menu-item:pe-8",
    "group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0! group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:text-[0px]! group-data-[collapsible=icon]:[&>*:not(:first-child)]:hidden",
    "text-foreground/85 hover:bg-black/[0.05] hover:text-foreground active:bg-black/[0.08] dark:hover:bg-white/[0.09] dark:active:bg-white/[0.13]",
    "data-popup-open:bg-black/[0.08] data-popup-open:text-foreground dark:data-popup-open:bg-white/[0.13]",
    "focus-visible:ring-2 focus-visible:ring-(--liquid-blue)/45",
    "disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45",
    "data-open:bg-black/[0.05] data-open:text-foreground dark:data-open:bg-white/[0.09]",
    "data-[active-ancestor]:font-semibold data-[active-ancestor]:text-(--liquid-blue)! data-[active-ancestor]:[&_svg]:text-(--liquid-blue)",
    "data-active:bg-(--liquid-blue)/14! data-active:font-semibold data-active:text-(--liquid-blue)! dark:data-active:bg-(--liquid-blue)/22!",
    "[&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 data-active:[&_svg]:text-(--liquid-blue) [&>span:last-child]:truncate",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        outline:
          "bg-black/[0.03] shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] hover:bg-black/[0.07] dark:bg-white/[0.05] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12)] dark:hover:bg-white/[0.1]",
      },
      size: {
        default: "h-10 text-[15px] md:h-8 md:text-[13px]",
        sm: "h-8.5 text-[14px] md:h-7 md:text-[12px]",
        lg: "h-12 text-[15px] md:h-11 md:text-[13.5px] group-data-[collapsible=icon]:p-0!",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function SidebarMenuButton({
  render,
  isActive: isActiveProp,
  variant = "default",
  size = "default",
  tooltip,
  className,
  onClick,
  ...props
}: useRender.ComponentProps<"button"> &
  React.ComponentProps<"button"> & {
    isActive?: boolean
    tooltip?: string | React.ComponentProps<typeof TooltipContent>
  } & VariantProps<typeof sidebarMenuButtonVariants>) {
  const reduceMotion = useLiquidReducedMotion()
  const { isMobile, state } = useSidebar()
  const { collapsible, side } = React.useContext(SidebarInstanceContext)
  const itemCtx = React.useContext(SidebarMenuItemContext)
  const isIconCollapsed =
    !isMobile && state === "collapsed" && collapsible === "icon"
  const isCollapsedSubTrigger = Boolean(isIconCollapsed && itemCtx?.hasSub)
  const hasActiveSub = Boolean(itemCtx?.hasActiveSub)
  const isSubHidden = isIconCollapsed || !itemCtx?.isSubOpen
  const resolvedActive =
    isActiveProp !== undefined ? isActiveProp : hasActiveSub && isSubHidden
  const resolvedAncestorActive =
    isActiveProp === undefined && hasActiveSub && !isSubHidden

  const resolvedRender = isCollapsedSubTrigger
    ? tooltip
      ? <TooltipTrigger render={<DropdownMenuTrigger render={render} />} />
      : <DropdownMenuTrigger render={render} />
    : !tooltip
      ? render
      : <TooltipTrigger render={render} />

  const comp = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          sidebarMenuButtonVariants({ variant, size }),
          reduceMotion && "transition-none",
          className
        ),
        "data-active-ancestor": resolvedAncestorActive ? "" : undefined,
      } as React.ComponentProps<"button">,
      isCollapsedSubTrigger ? props : { ...props, onClick }
    ),
    render: resolvedRender,
    state: {
      slot: "sidebar-menu-button",
      sidebar: "menu-button",
      size,
      active: resolvedActive,
    },
  })

  if (!tooltip) {
    return comp
  }

  if (typeof tooltip === "string") {
    tooltip = {
      children: tooltip,
    }
  }

  return (
    <Tooltip>
      {comp}
      <TooltipContent
        side={side === "right" ? "inline-start" : "inline-end"}
        align="center"
        hidden={
          state !== "collapsed" || isMobile || Boolean(itemCtx?.dropdownOpen)
        }
        {...tooltip}
      />
    </Tooltip>
  )
}
SidebarMenuButton.displayName = "SidebarMenuButton"

function SidebarMenuAction({
  className,
  render,
  showOnHover = false,
  ...props
}: useRender.ComponentProps<"button"> &
  React.ComponentProps<"button"> & {
    showOnHover?: boolean
  }) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "absolute top-2 end-1.5 flex aspect-square w-5 cursor-pointer items-center justify-center rounded-full p-0 text-foreground/55 outline-hidden transition-colors group-data-[collapsible=icon]:hidden peer-data-[size=default]/menu-button:top-2.5 md:peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-3.5 md:peer-data-[size=lg]/menu-button:top-3 peer-data-[size=sm]/menu-button:top-1.5 md:peer-data-[size=sm]/menu-button:top-1 after:absolute after:-inset-2 hover:bg-black/[0.07] hover:text-foreground focus-visible:ring-2 focus-visible:ring-(--liquid-blue)/45 md:after:hidden dark:hover:bg-white/[0.12] [&>svg]:size-3.5 [&>svg]:shrink-0",
          showOnHover &&
            "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-(--liquid-blue) aria-expanded:opacity-100 md:opacity-0",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-menu-action",
      sidebar: "menu-action",
    },
  })
}

function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none absolute end-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-black/[0.06] px-1.5 text-[11px] font-medium text-foreground/70 tabular-nums select-none group-data-[collapsible=icon]:hidden peer-data-[size=default]/menu-button:top-2.5 md:peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-3.5 md:peer-data-[size=lg]/menu-button:top-3 peer-data-[size=sm]/menu-button:top-1.5 md:peer-data-[size=sm]/menu-button:top-1 peer-data-active/menu-button:bg-(--liquid-blue)/18 peer-data-active/menu-button:text-(--liquid-blue) dark:bg-white/[0.1]",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean
}) {
  const [width] = React.useState(() => {
    return `${Math.floor(Math.random() * 40) + 50}%`
  })

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-8 items-center gap-2 rounded-lg px-2.5", className)}
      {...props}
    >
      {showIcon && (
        <Skeleton
          className="size-4 rounded-md"
          data-sidebar="menu-skeleton-icon"
        />
      )}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1"
        data-sidebar="menu-skeleton-text"
        style={
          {
            "--skeleton-width": width,
          } as React.CSSProperties
        }
      />
    </div>
  )
}

function SidebarMenuSub({
  className,
  open = true,
  children,
  ...props
}: React.ComponentProps<"ul"> & {
  /**
   * Controls expanded visibility while keeping nested items mounted for collapsed icon Dropdown menus.
   * @default true
   */
  open?: boolean
}) {
  const { isMobile, state } = useSidebar()
  const { side, collapsible } = React.useContext(SidebarInstanceContext)
  const itemCtx = React.useContext(SidebarMenuItemContext)
  const subDepth = React.useContext(SidebarCollapsedSubDepthContext)
  const expandedDepth = React.useContext(SidebarExpandedSubDepthContext)
  const isIconCollapsed =
    !isMobile && state === "collapsed" && collapsible === "icon"

  if (isIconCollapsed && itemCtx?.hasSub) {
    const popupSide: "inline-start" | "inline-end" = side === "right" ? "inline-start" : "inline-end"

    if (subDepth === 0) {
      return (
        <SidebarCollapsedSubDepthContext.Provider value={1}>
          <DropdownMenuContent
            data-slot="sidebar-menu-sub"
            side={popupSide}
            align="start"
            sideOffset={10}
            className={cn("min-w-44", className)}
          >
            {itemCtx.title ? (
              <DropdownMenuGroup>
                <DropdownMenuLabel>{itemCtx.title}</DropdownMenuLabel>
                {children}
              </DropdownMenuGroup>
            ) : (
              children
            )}
          </DropdownMenuContent>
        </SidebarCollapsedSubDepthContext.Provider>
      )
    }

    return (
      <SidebarCollapsedSubDepthContext.Provider value={subDepth + 1}>
        <DropdownMenuSubContent
          data-slot="sidebar-menu-sub"
          side={popupSide}
          sideOffset={6}
          className={cn("min-w-40", className)}
        >
          {children}
        </DropdownMenuSubContent>
      </SidebarCollapsedSubDepthContext.Provider>
    )
  }

  if (!open) {
    return null
  }

  return (
    <SidebarExpandedSubDepthContext.Provider value={expandedDepth + 1}>
      <ul
        data-slot="sidebar-menu-sub"
        data-sidebar="menu-sub"
        className={cn(
          "flex min-w-0 flex-col gap-0.5 border-s border-black/[0.08] py-0.5 group-data-[collapsible=icon]:hidden dark:border-white/[0.1]",
          expandedDepth >= 1 ? "me-0 ms-2.5 pe-0 ps-2.5" : "me-0 ms-3.5 pe-0 ps-2.5",
          className
        )}
        {...props}
      >
        {children}
      </ul>
    </SidebarExpandedSubDepthContext.Provider>
  )
}
SidebarMenuSub.displayName = "SidebarMenuSub"

function SidebarMenuSubItem({
  className,
  children,
  ...props
}: React.ComponentProps<"li">) {
  const subDepth = React.useContext(SidebarCollapsedSubDepthContext)
  const { hasSub: hasNestedSub, isSubOpen, hasActiveSub } =
    inspectSidebarMenuSub(children)
  const subItemCtx = React.useMemo(
    () => ({ hasNestedSub, isSubOpen, hasActiveSub }),
    [hasActiveSub, hasNestedSub, isSubOpen]
  )

  if (subDepth >= 1) {
    if (hasNestedSub) {
      return (
        <SidebarSubItemContext.Provider value={subItemCtx}>
          <DropdownMenuSub>{children}</DropdownMenuSub>
        </SidebarSubItemContext.Provider>
      )
    }

    return (
      <SidebarSubItemContext.Provider value={subItemCtx}>
        {children}
      </SidebarSubItemContext.Provider>
    )
  }

  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    >
      {hasNestedSub ? (
        <SidebarSubItemContext.Provider value={subItemCtx}>
          {children}
        </SidebarSubItemContext.Provider>
      ) : (
        children
      )}
    </li>
  )
}
SidebarMenuSubItem.displayName = "SidebarMenuSubItem"

function ExpandedSidebarMenuSubButton({
  render,
  size = "md",
  isActive = false,
  isActiveAncestor = false,
  className,
  ...props
}: useRender.ComponentProps<"a"> &
  React.ComponentProps<"a"> & {
    size?: "sm" | "md"
    isActive?: boolean
    isActiveAncestor?: boolean
  }) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn(
          "flex h-8 w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-[9px] px-2.5 text-foreground/80 outline-hidden select-none group-data-[collapsible=icon]:hidden md:h-7",
          "hover:bg-black/[0.05] hover:text-foreground active:bg-black/[0.08] dark:hover:bg-white/[0.09]",
          "focus-visible:ring-2 focus-visible:ring-(--liquid-blue)/45",
          "disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45",
          "data-[size=md]:text-[13.5px] md:data-[size=md]:text-[12.5px] data-[size=sm]:text-[12px]",
          "data-[active-ancestor]:font-semibold data-[active-ancestor]:text-(--liquid-blue)! data-[active-ancestor]:[&>svg]:text-(--liquid-blue)",
          "data-active:bg-(--liquid-blue)/14! data-active:font-semibold data-active:text-(--liquid-blue)! dark:data-active:bg-(--liquid-blue)/22!",
          "[&>span:last-child]:truncate [&>svg]:size-3.5 [&>svg]:shrink-0 data-active:[&>svg]:text-(--liquid-blue)",
          className
        ),
        "data-active-ancestor": isActiveAncestor ? "" : undefined,
      } as React.ComponentProps<"a">,
      props
    ),
    render,
    state: {
      slot: "sidebar-menu-sub-button",
      sidebar: "menu-sub-button",
      size,
      active: isActive,
    },
  })
}

function SidebarMenuSubButton({
  render,
  size = "md",
  isActive: isActiveProp,
  className,
  children,
  href,
  onClick,
  ...props
}: useRender.ComponentProps<"a"> &
  React.ComponentProps<"a"> & {
    size?: "sm" | "md"
    isActive?: boolean
  }) {
  const subDepth = React.useContext(SidebarCollapsedSubDepthContext)
  const subItemCtx = React.useContext(SidebarSubItemContext)
  const hasActiveSub = Boolean(subItemCtx?.hasActiveSub)

  if (subDepth >= 1) {
    const resolvedActive =
      isActiveProp !== undefined ? isActiveProp : hasActiveSub

    if (subItemCtx?.hasNestedSub) {
      return (
        <DropdownMenuSubTrigger
          data-active={resolvedActive || undefined}
          className={cn(
            resolvedActive &&
              "font-semibold text-(--liquid-blue) data-highlighted:text-white data-popup-open:text-white dark:data-highlighted:text-white dark:data-popup-open:text-white",
            className
          )}
        >
          {stripTrailingIcons(children)}
        </DropdownMenuSubTrigger>
      )
    }

    const resolvedRender = render ?? (href ? <a href={href} /> : undefined)

    return (
      <DropdownMenuItem
        render={
          resolvedRender as React.ComponentProps<typeof DropdownMenuItem>["render"]
        }
        data-active={resolvedActive || undefined}
        onClick={
          onClick as React.ComponentProps<typeof DropdownMenuItem>["onClick"]
        }
        className={cn(
          resolvedActive &&
            "font-semibold text-(--liquid-blue) data-highlighted:text-white dark:data-highlighted:text-white",
          className
        )}
      >
        <span className="flex flex-1 items-center gap-2 truncate">
          {children}
        </span>
        {resolvedActive ? (
          <CheckIcon className="ms-auto size-3.5 shrink-0 stroke-[2.25]" />
        ) : null}
      </DropdownMenuItem>
    )
  }

  const isSubHidden = !subItemCtx?.isSubOpen
  const resolvedActive =
    isActiveProp !== undefined ? isActiveProp : hasActiveSub && isSubHidden
  const resolvedAncestorActive =
    isActiveProp === undefined && hasActiveSub && !isSubHidden

  return (
    <ExpandedSidebarMenuSubButton
      render={render}
      size={size}
      isActive={resolvedActive}
      isActiveAncestor={resolvedAncestorActive}
      className={className}
      href={href}
      onClick={onClick}
      {...props}
    >
      {children}
    </ExpandedSidebarMenuSubButton>
  )
}
SidebarMenuSubButton.displayName = "SidebarMenuSubButton"

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarFullWidthTrigger,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
