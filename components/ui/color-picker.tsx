"use client"

import * as React from "react"
import { cn } from "cn"
import { XIcon } from "lucide-react"
import { HexColorPicker } from "react-colorful"

import { Button } from "@/components/ui/button"
import { Input, type InputProps } from "@/components/ui/input"
import {
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"

export interface ColorPickerMessages {
  trigger: string
  title: string
  placeholder: string
  clear: string
  presets: string
}

const COLOR_PICKER_MESSAGES: Record<LiquidGlassLocale, ColorPickerMessages> = {
  en: { trigger: "Choose color", title: "Color", placeholder: "e.g. #0088FF", clear: "Clear color", presets: "Preset colors" },
  "zh-CN": { trigger: "选择颜色", title: "颜色", placeholder: "如 #0088FF", clear: "清除颜色", presets: "预设颜色" },
  "zh-TW": { trigger: "選擇顏色", title: "顏色", placeholder: "如 #0088FF", clear: "清除顏色", presets: "預設顏色" },
  ja: { trigger: "色を選択", title: "カラー", placeholder: "例: #0088FF", clear: "色をクリア", presets: "プリセットカラー" },
  ko: { trigger: "색상 선택", title: "색상", placeholder: "예: #0088FF", clear: "색상 지우기", presets: "기본 색상" },
  es: { trigger: "Elegir color", title: "Color", placeholder: "p. ej. #0088FF", clear: "Borrar color", presets: "Colores predefinidos" },
  fr: { trigger: "Choisir une couleur", title: "Couleur", placeholder: "ex. #0088FF", clear: "Effacer la couleur", presets: "Couleurs prédéfinies" },
  de: { trigger: "Farbe wählen", title: "Farbe", placeholder: "z. B. #0088FF", clear: "Farbe löschen", presets: "Voreingestellte Farben" },
  pt: { trigger: "Escolher cor", title: "Cor", placeholder: "ex. #0088FF", clear: "Limpar cor", presets: "Cores predefinidas" },
  ru: { trigger: "Выбрать цвет", title: "Цвет", placeholder: "напр. #0088FF", clear: "Очистить цвет", presets: "Готовые цвета" },
  it: { trigger: "Scegli colore", title: "Colore", placeholder: "es. #0088FF", clear: "Cancella colore", presets: "Colori predefiniti" },
  ar: { trigger: "اختر لونًا", title: "اللون", placeholder: "مثال #0088FF", clear: "مسح اللون", presets: "الألوان الجاهزة" },
}
import {
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

/** Apple 27 system colors (light appearance), in the order the system pickers list them. */
const COLOR_PICKER_PRESETS = [
  "#FF383C", // red
  "#FF8D28", // orange
  "#FFCC00", // yellow
  "#34C759", // green
  "#00C8B3", // mint
  "#00C3D0", // teal
  "#00C0E8", // cyan
  "#0088FF", // blue
  "#6155F5", // indigo
  "#CB30E0", // purple
  "#FF2D55", // pink
  "#AC7F5E", // brown
] as const

/** `#abc` → `#AABBCC`; anything that is not a hex color is returned unchanged. */
function normalizeHex(value: string) {
  if (!HEX_COLOR.test(value)) return value
  return (
    value.length === 4
      ? `#${[...value.slice(1)].map((digit) => digit.repeat(2)).join("")}`
      : value
  ).toUpperCase()
}

function useControllableColor(
  value: string | undefined,
  defaultValue: string,
  onValueChange?: (value: string) => void
) {
  const [internal, setInternal] = React.useState(defaultValue)
  const isControlled = value !== undefined
  const current = isControlled ? value : internal
  const setValue = (next: string) => {
    if (!isControlled) setInternal(next)
    onValueChange?.(next)
  }
  return [current, setValue] as const
}

/* -------------------------------------------------------------------------- */
/*                              ColorPickerPanel                              */
/* -------------------------------------------------------------------------- */

export interface ColorPickerPanelProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Hex color (`#RRGGBB` or `#RGB`); an empty string means no color. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Swatches under the spectrum. Defaults to the Apple 27 system colors. */
  presets?: readonly string[]
  disabled?: boolean
}

/**
 * Inline spectrum + swatches, without trigger or input. Useful inside menus
 * and inspectors that must keep their own selection (e.g. a text editor).
 */
function ColorPickerPanel({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof ColorPickerPanelRoot> & LiquidGlassTextProps<ColorPickerMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="colorPicker"
      locale={locale}
      messages={messages}
    >
      <ColorPickerPanelRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function ColorPickerPanelRoot({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  presets = COLOR_PICKER_PRESETS,
  disabled = false,
  className,
  ...props
}: ColorPickerPanelProps) {
  const reduceMotion = useLiquidReducedMotion()
  const t = useLiquidGlassTranslation("colorPicker", COLOR_PICKER_MESSAGES)
  const [value, setValue] = useControllableColor(
    valueProp,
    defaultValue,
    onValueChange
  )
  const valid = HEX_COLOR.test(value)
  const normalized = normalizeHex(value)

  return (
    <div
      data-slot="color-picker-panel"
      aria-disabled={disabled || undefined}
      className={cn(
        // Top space: the knob overhangs the spectrum, and the sheet's scroll area would clip it
        "flex flex-col gap-4 pt-2.5 md:gap-3.5 md:pt-0",
        // react-colorful, restyled to the Apple 27 color well: rounded spectrum,
        // capsule hue track and white ring knobs. Its stylesheet is injected
        // unlayered, which beats Tailwind's layered utilities, hence the `!`.
        // Selectors are structural because Tailwind reads `_` in arbitrary
        // variants as a space (`react-colorful__hue` would never match):
        // root > [saturation, hue], each with a `[role=slider]` > pointer.
        "[&>.react-colorful]:h-auto! [&>.react-colorful]:w-full! [&>.react-colorful]:gap-3.5 md:[&>.react-colorful]:gap-3",
        "[&>.react-colorful>:first-child]:h-44! [&>.react-colorful>:first-child]:flex-none! [&>.react-colorful>:first-child]:rounded-[14px]! [&>.react-colorful>:first-child]:border-b-0! [&>.react-colorful>:first-child]:shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.14)]!",
        "md:[&>.react-colorful>:first-child]:h-36! md:[&>.react-colorful>:first-child]:rounded-[10px]!",
        "[&>.react-colorful>:last-child]:h-7! [&>.react-colorful>:last-child]:flex-none! [&>.react-colorful>:last-child]:rounded-full! md:[&>.react-colorful>:last-child]:h-5!",
        "[&_[role=slider]>div]:size-7! [&_[role=slider]>div]:border-[3px]! [&_[role=slider]>div]:shadow-[0_1px_5px_rgba(0,0,0,0.28),0_0_0_0.5px_rgba(0,0,0,0.12)]! md:[&_[role=slider]>div]:size-[22px]!",
        "[&_[role=slider]:focus-visible>div]:ring-3 [&_[role=slider]:focus-visible>div]:ring-(--liquid-blue)/45",
        disabled && "pointer-events-none opacity-45",
        className
      )}
      {...props}
    >
      <HexColorPicker
        color={valid ? normalized : "#8E8E93"}
        onChange={(next) => setValue(next.toUpperCase())}
      />
      {presets.length > 0 ? (
        <div
          role="group"
          aria-label={t.presets}
          className="grid grid-cols-6 justify-items-center gap-x-2 gap-y-3 md:gap-y-2.5"
        >
          {presets.map((preset) => {
            const selected = valid && normalized === normalizeHex(preset)
            return (
              <button
                key={preset}
                type="button"
                disabled={disabled}
                aria-label={preset}
                title={preset}
                aria-pressed={selected}
                data-slot="color-picker-swatch"
                className={cn(
                  "size-9 cursor-pointer rounded-full shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.14)] outline-offset-2 transition-transform duration-150 ease-out active:scale-90 motion-reduce:transition-none md:size-6.5",
                  reduceMotion && "transition-none active:scale-100",
                  "aria-pressed:outline-[2.5px] aria-pressed:outline-current aria-pressed:outline-solid",
                  "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
                )}
                style={{ backgroundColor: preset, color: preset }}
                onClick={() => setValue(normalizeHex(preset))}
              />
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 ColorPicker                                */
/* -------------------------------------------------------------------------- */

export interface ColorPickerProps
  extends Omit<
    InputProps,
    "value" | "defaultValue" | "onChange" | "type" | "size" | "title"
  > {
  /** Hex color (`#RRGGBB` or `#RGB`); an empty string means no color. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Title of the color panel (header of the mobile bottom Drawer); pass the field label. */
  title?: React.ReactNode
  /** Swatches under the spectrum. Defaults to the Apple 27 system colors. */
  presets?: readonly string[]
  /** Shows a clear button once a color is set. @default true */
  allowClear?: boolean
  /** Mobile `44px / 36px` ↔ desktop `34px / 28px`, same steps as `Input`. */
  size?: "default" | "sm"
  /** Classes for the hex `Input`; `className` goes to the wrapper. */
  inputClassName?: string
}

/**
 * Hex color field: a swatch button that opens the color panel (Liquid Glass
 * popover on desktop, iOS 27 bottom Drawer on mobile), a hex `Input` and a
 * clear button.
 */
function ColorPicker({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof ColorPickerRoot> & LiquidGlassTextProps<ColorPickerMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="colorPicker"
      locale={locale}
      messages={messages}
    >
      <ColorPickerRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function ColorPickerRoot({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  title,
  presets,
  allowClear = true,
  size = "default",
  glass: glassProp,
  disabled,
  readOnly,
  placeholder,
  className,
  inputClassName,
  ...props
}: ColorPickerProps) {
  const t = useLiquidGlassTranslation("colorPicker", COLOR_PICKER_MESSAGES)
  const glass = useInheritedGlass(glassProp)
  const [value, setValue] = useControllableColor(
    valueProp,
    defaultValue,
    onValueChange
  )
  const valid = HEX_COLOR.test(value)
  const locked = Boolean(disabled || readOnly)
  // Read-only keeps the swatch at full strength (it shows the value) but never opens.
  const [open, setOpen] = React.useState(false)

  return (
    <div
      data-slot="color-picker"
      data-size={size}
      className={cn("flex w-full min-w-0 items-center gap-2", className)}
    >
      <Popover open={open} onOpenChange={(next) => setOpen(locked ? false : next)}>
        <PopoverTrigger
          disabled={disabled}
          aria-readonly={readOnly || undefined}
          render={
            <Button
              type="button"
              variant="outline"
              size={size === "sm" ? "icon-sm" : "icon"}
              glass={glass}
              aria-label={t.trigger}
              data-slot="color-picker-trigger"
              className={cn(
                "shrink-0 rounded-full p-[5px]",
                size === "sm" ? "size-9 md:size-7 md:p-1" : "size-11 md:size-8.5"
              )}
            />
          }
        >
          <span
            data-slot="color-picker-swatch-preview"
            className={cn(
              "relative block size-full overflow-hidden rounded-full shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.18)] dark:shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.22)]",
              !valid && "bg-background"
            )}
            style={valid ? { backgroundColor: value } : undefined}
          >
            {!valid && (
              // "No color": the system's red diagonal slash
              <span className="absolute top-1/2 left-1/2 h-[1.5px] w-[120%] -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-(--liquid-red)" />
            )}
          </span>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-72">
          <PopoverHeader>
            <PopoverTitle>{title ?? t.title}</PopoverTitle>
          </PopoverHeader>
          <ColorPickerPanel
            value={value}
            onValueChange={setValue}
            presets={presets}
            disabled={locked}
          />
        </PopoverContent>
      </Popover>
      <Input
        {...props}
        value={value}
        size={size}
        glass={glass}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={placeholder ?? t.placeholder}
        maxLength={7}
        autoComplete="off"
        spellCheck={false}
        // Hex codes read left to right; the empty field keeps the placeholder's direction
        dir={value ? "ltr" : undefined}
        className={cn("font-mono tabular-nums rtl:text-right", inputClassName)}
        onChange={(event) => setValue(event.target.value)}
        onBlur={(event) => {
          // Expand `#abc` and uppercase once the user leaves the field.
          if (HEX_COLOR.test(value) && normalizeHex(value) !== value) {
            setValue(normalizeHex(value))
          }
          props.onBlur?.(event)
        }}
      />
      {allowClear && value && !locked ? (
        <Button
          type="button"
          variant="ghost"
          size={size === "sm" ? "icon-xs" : "icon-sm"}
          glass={false}
          className="shrink-0 rounded-full text-muted-foreground"
          aria-label={t.clear}
          data-slot="color-picker-clear"
          onClick={() => setValue("")}
        >
          <XIcon />
        </Button>
      ) : null}
    </div>
  )
}

export { ColorPicker, ColorPickerPanel, COLOR_PICKER_PRESETS }
