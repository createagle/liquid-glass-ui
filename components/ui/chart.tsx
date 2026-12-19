"use client"

import * as React from "react"
import { cn } from "cn"
import * as RechartsPrimitive from "recharts"
import type { TooltipValueType } from "recharts"

import {
  liquidCompactPanelGlassClassName,
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import { LiquidGlassConfig } from "@/components/ui/liquid-glass-provider"
import { Skeleton } from "@/components/ui/skeleton"

// Format: { THEME_NAME: CSS_SELECTOR }
const THEMES = { light: "", dark: ".dark" } as const

const INITIAL_DIMENSION = { width: 320, height: 200 } as const
type TooltipNameType = number | string

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode
    icon?: React.ComponentType
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  )
>

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextProps | null>(null)

/** Bar heights (% of the chart) of the loading placeholder. */
const PLACEHOLDER_BARS = [46, 64, 38, 72, 55, 84, 50, 68, 78, 44, 60, 52]

/** What `ChartContainer` draws while `loading`: a row of skeleton bars filling the chart area. */
function ChartSkeleton() {
  return (
    <div
      data-slot="chart-skeleton"
      aria-hidden="true"
      className="flex w-full items-end gap-[2.5%] px-[2%] pt-[6%] pb-[2%]"
    >
      {PLACEHOLDER_BARS.map((height, index) => (
        <Skeleton
          key={index}
          className="min-w-0 flex-1 rounded-t-[6px] rounded-b-[3px]"
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
  )
}

function useChart() {
  const context = React.useContext(ChartContext)

  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />")
  }

  return context
}

function ChartContainer({
  id,
  className,
  children,
  config,
  initialDimension = INITIAL_DIMENSION,
  loading = false,
  ...props
}: React.ComponentProps<"div"> & {
  config: ChartConfig
  children: React.ComponentProps<
    typeof RechartsPrimitive.ResponsiveContainer
  >["children"]
  initialDimension?: {
    width: number
    height: number
  }
  /**
   * The data is still loading: draws a row of skeleton bars in the chart area
   * (same size) instead of the chart.
   * @default false
   */
  loading?: boolean
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, "")}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        aria-busy={loading || undefined}
        className={cn(
          // Apple 27 charts: SF caption ticks (iOS 12px -> macOS 11px), hairline
          // grid and cursor washes in the system separator / fill colors
          "flex aspect-video justify-center text-[12px] md:text-[11px] [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground",
          "[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-black/[0.08] dark:[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-white/[0.1] [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-black/[0.08] dark:[&_.recharts-polar-grid_[stroke='#ccc']]:stroke-white/[0.1] [&_.recharts-reference-line_[stroke='#ccc']]:stroke-black/[0.16] dark:[&_.recharts-reference-line_[stroke='#ccc']]:stroke-white/[0.2]",
          "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-black/[0.16] dark:[&_.recharts-curve.recharts-tooltip-cursor]:stroke-white/[0.2] [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-black/[0.04] dark:[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-white/[0.06] [&_.recharts-radial-bar-background-sector]:fill-(--liquid-fill-bordered-ios) md:[&_.recharts-radial-bar-background-sector]:fill-(--liquid-fill-bordered-mac)",
          "[&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-surface]:outline-hidden",
          // Recharts lays text out with left-to-right `text-anchor`
          "[&_.recharts-surface]:[direction:ltr]",
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        {loading ? (
          <ChartSkeleton />
        ) : (
          <RechartsPrimitive.ResponsiveContainer
            initialDimension={initialDimension}
          >
            {children}
          </RechartsPrimitive.ResponsiveContainer>
        )}
      </div>
    </ChartContext.Provider>
  )
}

const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorConfig = Object.entries(config).filter(
    ([, config]) => config.theme ?? config.color
  )

  if (!colorConfig.length) {
    return null
  }

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: Object.entries(THEMES)
          .map(
            ([theme, prefix]) => `
${prefix} [data-chart=${id}] {
${colorConfig
  .map(([key, itemConfig]) => {
    const color =
      itemConfig.theme?.[theme as keyof typeof itemConfig.theme] ??
      itemConfig.color
    return color ? `  --color-${key}: ${color};` : null
  })
  .join("\n")}
}
`
          )
          .join("\n"),
      }}
    />
  )
}

const ChartTooltip = RechartsPrimitive.Tooltip

function ChartTooltipContent(props: React.ComponentProps<typeof ChartTooltipContentImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <ChartTooltipContentImpl {...props} />
    </LiquidGlassConfig>
  )
}

function ChartTooltipContentImpl({
  active,
  payload,
  className,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
  glass: glassProp,
}: React.ComponentProps<typeof RechartsPrimitive.Tooltip> &
  React.ComponentProps<"div"> & {
    /**
     * Liquid Glass menu material. `false` renders the same surface opaque.
     * @default true
     */
    glass?: boolean
    hideLabel?: boolean
    hideIndicator?: boolean
    indicator?: "line" | "dot" | "dashed"
    nameKey?: string
    labelKey?: string
  } & Omit<
    RechartsPrimitive.DefaultTooltipContentProps<
      TooltipValueType,
      TooltipNameType
    >,
    "accessibilityLayer"
  >) {
  const glass = useInheritedGlass(glassProp)
  const { config } = useChart()

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) {
      return null
    }

    const [item] = payload
    const key = `${labelKey ?? item?.dataKey ?? item?.name ?? "value"}`
    const itemConfig = getPayloadConfigFromPayload(config, item, key)
    const value =
      !labelKey && typeof label === "string"
        ? (config[label]?.label ?? label)
        : itemConfig?.label

    if (labelFormatter) {
      return (
        <div className={cn("font-semibold text-foreground", labelClassName)}>
          {labelFormatter(value, payload)}
        </div>
      )
    }

    if (!value) {
      return null
    }

    return (
      <div className={cn("font-semibold text-foreground", labelClassName)}>
        {value}
      </div>
    )
  }, [
    label,
    labelFormatter,
    payload,
    hideLabel,
    labelClassName,
    config,
    labelKey,
  ])

  if (!active || !payload?.length) {
    return null
  }

  const nestLabel = payload.length === 1 && indicator !== "dot"

  return (
    <div
      data-slot="chart-tooltip"
      className={cn(
        // Liquid Glass menu material (same kernel as popovers / menus)
        "relative isolate grid min-w-36 items-start gap-1.5 rounded-[12px] px-3 py-2 text-[13px] md:min-w-32 md:rounded-[10px] md:px-2.5 md:py-1.5 md:text-[12px]",
        liquidCompactPanelGlassClassName,
        className
      )}
      data-glass={glass ? "true" : "false"}
      {...liquidOpaqueSurfaceProps(!glass)}
    >
      <LiquidOpaqueSurface enabled={!glass}>
        <LiquidSurfaceBackdrop radius="auto" bezel={10} size="menu" />
      </LiquidOpaqueSurface>
      <OverGlass opaque={!glass}>
        {!nestLabel ? tooltipLabel : null}
        <div className="grid gap-1.5">
          {payload
            .filter((item) => item.type !== "none")
            .map((item, index) => {
              const key = `${nameKey ?? item.name ?? item.dataKey ?? "value"}`
              const itemConfig = getPayloadConfigFromPayload(config, item, key)
              const indicatorColor = color ?? item.payload?.fill ?? item.color

              return (
                <div
                  key={index}
                  className={cn(
                    "flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground",
                    indicator === "dot" && "items-center"
                  )}
                >
                  {formatter && item?.value !== undefined && item.name ? (
                    formatter(item.value, item.name, item, index, item.payload)
                  ) : (
                    <>
                      {itemConfig?.icon ? (
                        <itemConfig.icon />
                      ) : (
                        !hideIndicator && (
                          <div
                            className={cn(
                              "shrink-0 rounded-full border-(--color-border) bg-(--color-bg)",
                              {
                                "h-2.5 w-2.5": indicator === "dot",
                                "w-1 rounded-full": indicator === "line",
                                "w-0 border-[1.5px] border-dashed bg-transparent":
                                  indicator === "dashed",
                                "my-0.5": nestLabel && indicator === "dashed",
                              }
                            )}
                            style={
                              {
                                "--color-bg": indicatorColor,
                                "--color-border": indicatorColor,
                              } as React.CSSProperties
                            }
                          />
                        )
                      )}
                      <div
                        className={cn(
                          "flex flex-1 justify-between leading-none",
                          nestLabel ? "items-end" : "items-center"
                        )}
                      >
                        <div className="grid gap-1.5">
                          {nestLabel ? tooltipLabel : null}
                          <span className="text-muted-foreground">
                            {itemConfig?.label ?? item.name}
                          </span>
                        </div>
                        {item.value != null && (
                          <span className="font-semibold text-foreground tabular-nums">
                            {typeof item.value === "number"
                              ? item.value.toLocaleString()
                              : String(item.value)}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )
            })}
        </div>
      </OverGlass>
    </div>
  )
}

const ChartLegend = RechartsPrimitive.Legend

function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = "bottom",
  nameKey,
}: React.ComponentProps<"div"> & {
  hideIcon?: boolean
  nameKey?: string
} & RechartsPrimitive.DefaultLegendContentProps) {
  const { config } = useChart()

  if (!payload?.length) {
    return null
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[13px] text-muted-foreground md:text-[11px]",
        verticalAlign === "top" ? "pb-3" : "pt-3",
        className
      )}
    >
      {payload
        .filter((item) => item.type !== "none")
        .map((item, index) => {
          const key = `${nameKey ?? item.dataKey ?? "value"}`
          const itemConfig = getPayloadConfigFromPayload(config, item, key)

          return (
            <div
              key={index}
              className={cn(
                "flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3 [&>svg]:text-muted-foreground"
              )}
            >
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <div
                  className="size-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: item.color,
                  }}
                />
              )}
              {itemConfig?.label}
            </div>
          )
        })}
    </div>
  )
}

function getPayloadConfigFromPayload(
  config: ChartConfig,
  payload: unknown,
  key: string
) {
  if (typeof payload !== "object" || payload === null) {
    return undefined
  }

  const payloadPayload =
    "payload" in payload &&
    typeof payload.payload === "object" &&
    payload.payload !== null
      ? payload.payload
      : undefined

  let configLabelKey: string = key

  if (
    key in payload &&
    typeof payload[key as keyof typeof payload] === "string"
  ) {
    configLabelKey = payload[key as keyof typeof payload] as string
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === "string"
  ) {
    configLabelKey = payloadPayload[
      key as keyof typeof payloadPayload
    ] as string
  }

  return configLabelKey in config ? config[configLabelKey] : config[key]
}

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
}
