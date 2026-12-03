"use client"

import * as React from "react"
import { XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ColorPickerPanel } from "@/components/ui/color-picker"
import { Input } from "@/components/ui/input"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "cn"

import { normalizeColor } from "./color"

export interface ColorFieldProps {
  label: string
  clearLabel: string
  /** 色值输入框的提示，也是移动端底部抽屉的说明。 */
  placeholder: string
  value: string
  onValueChange: (value: string) => void
  className?: string
}

/**
 * A labeled color field built on the shared `ColorPickerPanel` (gradient +
 * presets, no popover chrome) plus a hex input and clear button — used
 * everywhere tiptap lets the user pick a color (text color/background,
 * inline-icon color/background).
 *
 * Deliberately skips `ColorPicker`'s own trigger-button + Popover: this gets
 * embedded inside `SelectionBubbleMenu`'s inline (non-portal) panels, and a
 * nested Radix Popover portals its content outside that panel's DOM subtree
 * — the bubble menu treats that as a blur and closes itself out from under
 * the open color popover. Rendering the panel directly, with no nested
 * floating layer, avoids that entirely and works identically in the
 * toolbar's own Popover.
 */
export function ColorField({
  label,
  clearLabel,
  placeholder,
  value,
  onValueChange,
  className,
}: ColorFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="text-xs text-muted-foreground">{label}</div>
      <ColorPickerPanel value={value} onValueChange={onValueChange} />
      <div className="flex items-center gap-2">
        <Input
          value={value}
          placeholder={placeholder}
          onChange={(event) => onValueChange(event.target.value)}
          onBlur={(event) => onValueChange(normalizeColor(event.target.value))}
          className="h-8 font-mono text-xs uppercase"
        />
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-foreground"
            aria-label={clearLabel}
            title={clearLabel}
            onClick={() => onValueChange("")}
          >
            <XIcon className="size-4" />
          </Button>
        )}
      </div>
    </div>
  )
}

/**
 * Compact, collapsed variant of {@link ColorField}: a labeled row whose only
 * always-visible control is a swatch trigger; the gradient/preset/hex panel
 * lives behind a Popover (desktop) or bottom Drawer (mobile). Mirrors the
 * responsive Popover↔Drawer split of the adjacent `IconPicker`, so several of
 * these can share one panel (e.g. inline-icon color + background) without each
 * spending ~220px on an inline gradient.
 */
export function ColorPickerField({
  label,
  clearLabel,
  placeholder,
  value,
  onValueChange,
  className,
  showLabel = true,
  swatchOnly = false,
}: ColorFieldProps & { showLabel?: boolean; swatchOnly?: boolean }) {
  const mobile = useIsMobile()
  const [open, setOpen] = React.useState(false)

  const trigger = (
    <button
      type="button"
      aria-label={label}
      className={cn(
        swatchOnly
          ? "flex size-6 items-center justify-center rounded-full border border-input bg-transparent p-0 outline-none transition-colors hover:bg-(--vellum-well) focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45"
          : "flex h-8 min-w-24 items-center gap-1.5 rounded-md border border-input bg-transparent px-2 text-xs outline-none transition-colors hover:bg-(--vellum-well) focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45",
        open && "bg-(--vellum-well)",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "shrink-0 border border-border/60",
          swatchOnly ? "size-4 rounded-full" : "size-4 rounded-sm",
        )}
        style={
          value
            ? { backgroundColor: value }
            : {
                // Checkerboard = "no color set".
                backgroundImage:
                  "linear-gradient(45deg,var(--border) 25%,transparent 25%,transparent 75%,var(--border) 75%),linear-gradient(45deg,var(--border) 25%,transparent 25%,transparent 75%,var(--border) 75%)",
                backgroundSize: "6px 6px",
                backgroundPosition: "0 0,3px 3px",
              }
        }
      />
      {!swatchOnly && value && (
        <span className="truncate font-mono uppercase text-muted-foreground">
          {value.toUpperCase()}
        </span>
      )}
    </button>
  )

  const panel = (
    <div className="space-y-3">
      <ColorPickerPanel value={value} onValueChange={onValueChange} />
      <div className="flex items-center gap-2">
        <Input
          value={value}
          placeholder={placeholder}
          onChange={(event) => onValueChange(event.target.value)}
          onBlur={(event) => onValueChange(normalizeColor(event.target.value))}
          className="h-8 font-mono text-xs uppercase"
        />
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-foreground"
            aria-label={clearLabel}
            title={clearLabel}
            onClick={() => onValueChange("")}
          >
            <XIcon className="size-4" />
          </Button>
        )}
      </div>
    </div>
  )

  const control = mobile ? (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger render={trigger} />
      <DrawerContent className="p-4">
        <DrawerHeader className="p-0 pb-3">
          <DrawerTitle>{label}</DrawerTitle>
          <DrawerDescription>{placeholder}</DrawerDescription>
        </DrawerHeader>
        {panel}
      </DrawerContent>
    </Drawer>
  ) : (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={trigger} />
      <PopoverContent align="end" className="w-60 p-3">
        {panel}
      </PopoverContent>
    </Popover>
  )

  return (
    <div className={cn("flex items-center justify-between gap-2", className)}>
      {showLabel && (
        <span className="text-xs text-muted-foreground">{label}</span>
      )}
      {control}
    </div>
  )
}
