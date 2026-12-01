"use client"
"use no memo"

import * as React from "react"
import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react"

import { DynamicIcon, IconPicker } from "@/components/ui/icon-picker"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Slider } from "@/components/ui/slider"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "cn"

import { ColorPickerField } from "../../controls/color-field"
import type { TiptapEditorMessages } from "../../i18n"
import {
  ICON_MAX_SIZE,
  ICON_MIN_SIZE,
  normalizeIconColor,
  normalizeIconName,
  normalizeIconSize,
} from "../content-blocks/icon"
import { chipMetrics } from "./inline-icon"

function InlineIconViewBase({
  editor,
  node,
  updateAttributes,
  messages: m,
}: ReactNodeViewProps & { messages: TiptapEditorMessages }) {
  const [open, setOpen] = React.useState(false)
  const mobile = useIsMobile()

  const name = normalizeIconName(node.attrs.name)
  const size = normalizeIconSize(node.attrs.size)
  const color = normalizeIconColor(node.attrs.color)
  const backgroundColor = normalizeIconColor(node.attrs.backgroundColor)
  const { padding, radius } = chipMetrics(size)

  const icon = (
    <DynamicIcon
      name={name || "lucide:star"}
      width={size}
      height={size}
      style={color ? { color } : undefined}
    />
  )

  const chipStyle: React.CSSProperties = backgroundColor
    ? {
        backgroundColor,
        padding,
        borderRadius: radius,
      }
    : {}

  if (!editor.isEditable) {
    return (
      <NodeViewWrapper as="span" data-content-type="inline-icon">
        <span className="inline-flex" style={chipStyle}>
          {icon}
        </span>
      </NodeViewWrapper>
    )
  }

  const trigger = (
    <span
      role="button"
      tabIndex={0}
      aria-label={m.inlineIcon}
      title={m.inlineIcon}
      className={cn(
        "inline-flex cursor-pointer rounded outline-none transition-colors hover:bg-(--tiptap-well) focus-visible:ring-3 focus-visible:ring-(--apple-blue)/45",
        open && "bg-(--tiptap-well)",
      )}
      style={chipStyle}
    >
      {icon}
    </span>
  )

  const panelContent = (
    <>
      <IconPicker
        value={name || undefined}
        onValueChange={(next) => updateAttributes({ name: next })}
      />

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground">{m.iconSize}</Label>
          <span className="font-mono text-xs text-muted-foreground">
            {size}px
          </span>
        </div>
        <Slider
          min={ICON_MIN_SIZE}
          max={ICON_MAX_SIZE}
          step={1}
          value={[size]}
          onValueChange={(next) =>
            updateAttributes({
              size: typeof next === "number" ? next : next[0],
            })
          }
        />
      </div>

      <ColorPickerField
        label={m.iconColor}
        clearLabel={m.colorClear}
        placeholder={m.colorPlaceholder}
        value={color}
        onValueChange={(next) => updateAttributes({ color: next })}
      />

      <ColorPickerField
        label={m.backgroundColor}
        clearLabel={m.colorClear}
        placeholder={m.colorPlaceholder}
        value={backgroundColor}
        onValueChange={(next) => updateAttributes({ backgroundColor: next })}
      />

      <div className="flex justify-end">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => setOpen(false)}
        >
          {m.insert}
        </Button>
      </div>
    </>
  )

  return (
    <NodeViewWrapper as="span" data-content-type="inline-icon">
      {mobile ? (
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerTrigger nativeButton={false} render={trigger} />
          <DrawerContent>
            <DrawerHeader className="px-0 pt-0 pb-3">
              <DrawerTitle>{m.inlineIcon}</DrawerTitle>
            </DrawerHeader>
            <div className="space-y-3">{panelContent}</div>
          </DrawerContent>
        </Drawer>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger nativeButton={false} render={trigger} />
          <PopoverContent align="start" className="w-72 space-y-3 p-3">
            {panelContent}
          </PopoverContent>
        </Popover>
      )}
    </NodeViewWrapper>
  )
}

/** Bind the locale accessor once so the node view can stay a plain component. */
export function createInlineIconView(getMessages: () => TiptapEditorMessages) {
  return function InlineIconView(props: ReactNodeViewProps) {
    return <InlineIconViewBase {...props} messages={getMessages()} />
  }
}
