"use client"

import * as React from "react"
import { cn } from "cn"
import { OTPInput, OTPInputContext } from "input-otp"
import { MinusIcon } from "lucide-react"

import {
  liquidFieldGlassClassName,
  useGlassSurface,
  useLiquidFieldRefraction,
} from "@/components/ui/liquid-surface"

const InputOTPSurfaceContext = React.createContext<{
  isGlass: boolean
  surface: "default" | "over-glass"
  refract: boolean
}>({ isGlass: true, surface: "default", refract: true })

function InputOTP({
  className,
  containerClassName,
  glass,
  refract = true,
  surface: surfaceProp,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
  /**
   * Renders each code box with the shared Liquid Glass `Regular - Small` field
   * material (same as glass `Input`). Pass `glass={false}` for solid boxes;
   * never glass inside another glass surface.
   * @default true
   */
  glass?: boolean
  /**
   * SVG SDF edge refraction of the Liquid Glass (Apple 27 lens bezel).
   * `refract={false}` keeps the same glass frost-only.
   * @default true
   */
  refract?: boolean
  /** Placement context; detected automatically inside glass surfaces. */
  surface?: "default" | "over-glass"
}) {
  const { isGlass, surface } = useGlassSurface(glass, surfaceProp)
  const value = React.useMemo(
    () => ({ isGlass, surface, refract }),
    [isGlass, refract, surface]
  )

  return (
    <InputOTPSurfaceContext.Provider value={value}>
      <OTPInput
        data-slot="input-otp"
        containerClassName={cn(
          "cn-input-otp flex items-center gap-2 has-disabled:opacity-45 md:gap-1.5",
          containerClassName,
        )}
        spellCheck={false}
        className={cn("disabled:cursor-not-allowed", className)}
        {...props}
      />
    </InputOTPSurfaceContext.Provider>
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn("flex items-center gap-2 md:gap-1.5", className)}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ref,
  style,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}
  const { isGlass, surface, refract } = React.useContext(InputOTPSurfaceContext)
  const refraction = useLiquidFieldRefraction<HTMLDivElement>(
    isGlass,
    ref,
    refract
  )

  return (
    <>
      <div
        ref={refraction.ref}
        data-slot="input-otp-slot"
        data-active={isActive}
        data-glass={isGlass ? "true" : undefined}
        data-surface={surface}
        style={isGlass ? { ...refraction.style, ...style } : style}
        className={cn(
          [
            // iOS 27 one-time-code boxes (48x56, 12px) -> macOS 27 fields (34x40, 8px)
            "relative flex h-14 w-12 items-center justify-center rounded-[12px] border border-transparent text-[24px] font-semibold tabular-nums transition-[border-color,box-shadow,background-color] duration-180 outline-none md:h-10 md:w-[34px] md:rounded-[8px] md:text-[17px]",
            isGlass
              ? liquidFieldGlassClassName
              : surface === "over-glass"
                ? "bg-black/[0.05] shadow-[inset_0_1px_1px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.08)] dark:bg-white/[0.08] dark:shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.28),0_0_0_0.5px_rgba(255,255,255,0.1)]"
                : "bg-white shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1e1e1e] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.34),0_0_0_0.5px_rgba(255,255,255,0.12)]",
            "data-[active=true]:z-10 data-[active=true]:border-(--apple-blue)/85 data-[active=true]:ring-[3.5px] data-[active=true]:ring-(--apple-blue)/30",
            "aria-invalid:border-(--apple-red)/80 data-[active=true]:aria-invalid:border-(--apple-red)/80 data-[active=true]:aria-invalid:ring-(--apple-red)/22",
          ].join(" "),
          className,
        )}
        {...props}
      >
        {char}
        {hasFakeCaret && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-6 w-0.5 animate-caret-blink rounded-full bg-(--apple-blue) duration-1000 md:h-5" />
          </div>
        )}
      </div>
      {isGlass ? refraction.portal : null}
    </>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-separator"
      className="flex items-center text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
      role="separator"
      {...props}
    >
      <MinusIcon />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
