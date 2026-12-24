"use client"
"use no memo"

import * as React from "react"
import type { Editor } from "@tiptap/core"
import type { Node as PMNode } from "@tiptap/pm/model"
import { Minus, Plus, RotateCcw, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

import { ColorSubmenu } from "../../controls/menu-parts"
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
 * A labeled stepper inside the menu, laid out like a `DropdownMenuItem` but not
 * one, so clicking it doesn't close the menu.
 */
function StepperRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex min-h-[50px] items-center justify-between gap-4 px-4 py-2 text-[16px] text-foreground md:min-h-8 md:px-2.5 md:py-1 md:text-[13px] md:font-medium md:text-foreground/90"
      onClick={(event) => event.stopPropagation()}
    >
      <span>{label}</span>
      <div className="flex shrink-0 items-center gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          tabIndex={-1}
          aria-label={`${label} -`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          <Minus />
        </Button>
        <span className="min-w-10 text-center tabular-nums">
          {value}
          {unit}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          tabIndex={-1}
          aria-label={`${label} +`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
        >
          <Plus />
        </Button>
      </div>
    </div>
  )
}

export interface ColumnsSettingsOptions {
  editor: Editor
  /** Live node snapshot resolved by the shared block menu. */
  node: PMNode
  pos: number
  /** Hovered block position, used to identify its direct column item. */
  activePos?: number
  messages: VellumMessages
}

/**
 * Inline controls rendered inside the shared block drag-handle submenu. Call it
 * as a function: phone menus split their cards at the direct children.
 * Parent columns are resolved from the hovered node's ancestor chain, so the
 * controls stay reachable even when a nested card/paragraph wins hover hit
 * testing.
 */
export function renderColumnsSettings({
  editor,
  node,
  pos,
  activePos,
  messages: m,
}: ColumnsSettingsOptions) {
  const attrs = node.attrs as {
    desktop: number
    tablet: number
    mobile: number
    rowGap: number
    columnGap: number
    variant: string
    color: string
  }

  // No `.focus()` in the setters: it would interrupt the menu's own controls and
  // open the phone keyboard
  const setAttr = (key: string, value: number | string) => {
    editor
      .chain()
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
  const widths = columnsWidths(attrs)
  const hasCustomWidths =
    widths.desktop.length > 0 || widths.tablet.length > 0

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
        <StepperRow
          key={device}
          label={deviceLabel(m, device)}
          value={clampCols(attrs[device], COLUMNS_DEFAULTS[device])}
          min={MIN_COLS_PER_ROW}
          max={MAX_COLS_PER_ROW}
          onChange={(next) => setDeviceCols(device, next)}
        />
      ))}
      <DropdownMenuSeparator />
      <StepperRow
        label={m.columnsRowGap}
        value={clampGap(attrs.rowGap)}
        min={MIN_GAP}
        max={MAX_GAP}
        step={GAP_STEP}
        unit="px"
        onChange={(next) => setGap("rowGap", next)}
      />
      <StepperRow
        label={m.columnsColumnGap}
        value={clampGap(attrs.columnGap)}
        min={MIN_GAP}
        max={MAX_GAP}
        step={GAP_STEP}
        unit="px"
        onChange={(next) => setGap("columnGap", next)}
      />
      <DropdownMenuSeparator />
      <ColorSubmenu
        label={m.columnsBackground}
        messages={m}
        value={columnsCustomColor(attrs) || colorForCardVariant(attrs.variant)}
        onValueChange={setColor}
      />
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
