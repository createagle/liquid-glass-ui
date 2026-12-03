"use client"
"use no memo"

import * as React from "react"
import { useIsMobile } from "@/hooks/use-mobile"
import type { Editor } from "@tiptap/core"
import type { Node as PMNode } from "@tiptap/pm/model"
import { Minus, Plus, RotateCcw, Trash2 } from "lucide-react"

import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { cn } from "cn"

import { ColorPickerField } from "../../controls/color-field"
import type { VellumMessages } from "../../i18n"
import {
  clampCols,
  clampGap,
  COLUMNS_DEFAULTS,
  columnsWidths,
  GAP_STEP,
  MAX_COLS_PER_ROW,
  MAX_GAP,
  MIN_COLS_PER_ROW,
  MIN_GAP,
  columnsCustomColor,
  type ColumnsDevice,
} from "./columns"
import { colorForCardVariant, normalizeBlockColor } from "./icon"

const DEVICES: ColumnsDevice[] = ["desktop", "tablet", "mobile"]

function deviceLabel(m: VellumMessages, device: ColumnsDevice): string {
  return device === "desktop"
    ? m.deviceDesktop
    : device === "tablet"
      ? m.deviceTablet
      : m.deviceMobile
}

/**
 * Labeled row for an inline control inside the menu — not a
 * `DropdownMenuItem`, so clicking its stepper/swatches doesn't close the
 * menu. Mobile bottom-sheet mode swaps in the larger touch-row styling
 * automatically (mirrors the chapters-panel "⋯" menu's duration row).
 */
function MenuFieldRow({
  label,
  children,
}: {
  label: React.ReactNode
  children: React.ReactNode
}) {
  const drawer = useIsMobile()
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2",
        drawer
          ? "px-3 py-2.5 text-[16px]/[21px] text-foreground"
          : "px-1.5 py-1",
      )}
      onClick={(event) => event.stopPropagation()}
    >
      <span
        className={cn(
          drawer
            ? "text-[16px]/[21px] text-foreground"
            : "text-xs text-muted-foreground",
        )}
      >
        {label}
      </span>
      {children}
    </div>
  )
}

function Stepper({
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
  ariaLabel,
}: {
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
  ariaLabel: string
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        tabIndex={-1}
        aria-label={`${ariaLabel} -`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - step))}
        className="flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-(--vellum-well) hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
      >
        <Minus className="size-3.5" />
      </button>
      <span className="w-9 text-center text-xs tabular-nums text-foreground">
        {value}
        {unit}
      </span>
      <button
        type="button"
        tabIndex={-1}
        aria-label={`${ariaLabel} +`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + step))}
        className="flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-(--vellum-well) hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  )
}

export interface ColumnsSettingsItemsProps {
  editor: Editor
  /** Live node snapshot resolved by the shared block menu. */
  node: PMNode
  pos: number
  /** Hovered block position, used to identify its direct column item. */
  activePos?: number
  messages: VellumMessages
}

/**
 * Inline controls rendered inside the shared block drag-handle submenu.
 * Parent columns are resolved from the hovered node's ancestor chain, so the
 * controls stay reachable even when a nested card/paragraph wins hover hit
 * testing.
 */
export function ColumnsSettingsItems({
  editor,
  node,
  pos,
  activePos,
  messages: m,
}: ColumnsSettingsItemsProps) {
  const attrs = node.attrs as {
    desktop: number
    tablet: number
    mobile: number
    rowGap: number
    columnGap: number
    variant: string
    color: string
  }

  const setAttr = (key: string, value: number | string) => {
    editor
      .chain()
      .focus()
      .command(({ tr }) => {
        tr.setNodeAttribute(pos, key, value)
        return true
      })
      .run()
  }

  const setDeviceCols = (device: ColumnsDevice, next: number) =>
    setAttr(device, clampCols(next, COLUMNS_DEFAULTS[device]))

  const setGap = (field: "rowGap" | "columnGap", next: number) =>
    setAttr(field, clampGap(next))

  const setColor = (next: string) => {
    const color = normalizeBlockColor(next)
    // No `.focus()`: it would interrupt the picker and open the phone keyboard
    editor
      .chain()
      .command(({ tr }) => {
        tr.setNodeAttribute(pos, "color", color)
        tr.setNodeAttribute(pos, "variant", "neutral")
        return true
      })
      .run()
  }

  // Whether either device has custom (dragged) width ratios — the reset action
  // is only meaningful (and only shown) when there's something to reset.
  const hasCustomWidths = React.useMemo(() => {
    const w = columnsWidths(attrs)
    return w.desktop.length > 0 || w.tablet.length > 0
  }, [attrs])

  const resetWidths = () => {
    editor
      .chain()
      .focus()
      .command(({ tr }) => {
        tr.setNodeAttribute(pos, "widthsDesktop", [])
        tr.setNodeAttribute(pos, "widthsTablet", [])
        return true
      })
      .run()
  }

  // A bare paragraph — columns impose no per-column look of their own, so a
  // freshly added column stays a plain block until the user puts something
  // with its own styling (e.g. a Card) into it.
  const addColumn = () => {
    const at = pos + node.nodeSize - 1
    editor.chain().focus().insertContentAt(at, { type: "paragraph" }).run()
  }

  const activeColumn = (() => {
    if (
      activePos == null ||
      activePos <= pos ||
      activePos >= pos + node.nodeSize
    )
      return null

    let offset = 0
    for (let index = 0; index < node.childCount; index += 1) {
      const child = node.child(index)
      const from = pos + 1 + offset
      const to = from + child.nodeSize
      if (activePos >= from && activePos < to) return { from, to }
      offset += child.nodeSize
    }
    return null
  })()

  // Column-local deletion belongs inside Columns settings. Reset stored ratios
  // at the same time because their item count no longer matches after removal.
  const deleteActiveColumn = () => {
    if (!activeColumn || node.childCount <= 1) return
    editor
      .chain()
      .focus()
      .command(({ tr }) => {
        tr.delete(activeColumn.from, activeColumn.to)
        tr.setNodeAttribute(pos, "widthsDesktop", [])
        tr.setNodeAttribute(pos, "widthsTablet", [])
        return true
      })
      .run()
  }

  return (
    <>
      {DEVICES.map((device) => (
        <MenuFieldRow key={device} label={deviceLabel(m, device)}>
          <Stepper
            value={clampCols(attrs[device], COLUMNS_DEFAULTS[device])}
            min={MIN_COLS_PER_ROW}
            max={MAX_COLS_PER_ROW}
            onChange={(next) => setDeviceCols(device, next)}
            ariaLabel={deviceLabel(m, device)}
          />
        </MenuFieldRow>
      ))}
      <DropdownMenuSeparator />
      <MenuFieldRow label={m.columnsRowGap}>
        <Stepper
          value={clampGap(attrs.rowGap)}
          min={MIN_GAP}
          max={MAX_GAP}
          step={GAP_STEP}
          unit="px"
          onChange={(next) => setGap("rowGap", next)}
          ariaLabel={m.columnsRowGap}
        />
      </MenuFieldRow>
      <MenuFieldRow label={m.columnsColumnGap}>
        <Stepper
          value={clampGap(attrs.columnGap)}
          min={MIN_GAP}
          max={MAX_GAP}
          step={GAP_STEP}
          unit="px"
          onChange={(next) => setGap("columnGap", next)}
          ariaLabel={m.columnsColumnGap}
        />
      </MenuFieldRow>
      <DropdownMenuSeparator />
      <MenuFieldRow label={m.columnsBackground}>
        <ColorPickerField
          label={m.columnsBackground}
          clearLabel={m.colorClear}
          placeholder={m.colorPlaceholder}
          showLabel={false}
          value={
            columnsCustomColor(attrs) || colorForCardVariant(attrs.variant)
          }
          onValueChange={setColor}
        />
      </MenuFieldRow>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={addColumn}>
        <Plus />
        {m.columnsAddItem}
      </DropdownMenuItem>
      {hasCustomWidths ? (
        <DropdownMenuItem onClick={resetWidths}>
          <RotateCcw />
          {m.columnsResetWidths}
        </DropdownMenuItem>
      ) : null}
      {activeColumn && node.childCount > 1 ? (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={deleteActiveColumn}>
            <Trash2 />
            {m.columnsDeleteItem}
          </DropdownMenuItem>
        </>
      ) : null}
    </>
  )
}
