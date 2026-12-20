"use client"

import * as React from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { cn } from "cn"

import { getSeriesColor, type ChartData } from "./schema"

export interface ChartCanvasProps {
  data: ChartData
  height?: number
  className?: string
  showHeader?: boolean
  /** Disable Recharts entry animations (used during static image export). @default true */
  animated?: boolean
}

/**
 * Shared Recharts canvas built on `@/components/ui/chart`. Supports all six
 * shadcn/ui chart families (bar, line, area, pie, radar, radial) and is used
 * by both the editor's node view and the read-only `VellumRenderer`.
 */
export function ChartCanvas({
  data,
  height = 280,
  className,
  showHeader = true,
  animated = true,
}: ChartCanvasProps) {
  const gradientPrefix = React.useId().replace(/:/g, "")

  const { chartConfig, cartesianRows, sliceRows } = React.useMemo(() => {
    const config: ChartConfig = {}
    if (data.type === "pie" || data.type === "radial") {
      const primary = data.series[0]
      if (primary) {
        config[primary.key] = { label: primary.label }
      }
      const slices = data.rows.map((row, idx) => {
        const sliceKey = `slice_${idx}`
        const color = getSeriesColor(idx)
        config[sliceKey] = {
          label: row.label || `#${idx + 1}`,
          color,
        }
        return {
          sliceKey,
          label: row.label || `#${idx + 1}`,
          value: primary ? Math.max(0, Number(row.values[primary.key]) || 0) : 0,
          fill: `var(--color-${sliceKey})`,
        }
      })
      return { chartConfig: config, cartesianRows: [], sliceRows: slices }
    }

    data.series.forEach((s, idx) => {
      config[s.key] = {
        label: s.label,
        color: getSeriesColor(idx, s.color),
      }
    })

    const rows = data.rows.map((row) => {
      const entry: Record<string, string | number> = { label: row.label }
      for (const s of data.series) {
        entry[s.key] = Number(row.values[s.key]) || 0
      }
      return entry
    })

    return { chartConfig: config, cartesianRows: rows, sliceRows: [] }
  }, [data])

  const showLegend = data.showLegend !== false

  return (
    <div className={cn("flex w-full flex-col gap-3 p-4", className)}>
      {showHeader && (data.title || data.description) && (
        <div className="flex flex-col gap-0.5 pe-9">
          {data.title && (
            <div className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
              {data.title}
            </div>
          )}
          {data.description && (
            <div className="text-[13px] text-muted-foreground">
              {data.description}
            </div>
          )}
        </div>
      )}

      <ChartContainer
        config={chartConfig}
        style={{ height }}
        className="aspect-auto w-full"
      >
        {data.type === "bar" ? (
          <BarChart accessibilityLayer data={cartesianRows}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis tickLine={false} axisLine={false} width={40} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            {showLegend && <ChartLegend content={<ChartLegendContent />} />}
            {data.series.map((s) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                fill={`var(--color-${s.key})`}
                radius={6}
                isAnimationActive={animated}
              />
            ))}
          </BarChart>
        ) : data.type === "line" ? (
          <LineChart
            accessibilityLayer
            data={cartesianRows}
            margin={{ left: 4, right: 12 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis tickLine={false} axisLine={false} width={40} />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            {showLegend && <ChartLegend content={<ChartLegendContent />} />}
            {data.series.map((s) => (
              <Line
                key={s.key}
                dataKey={s.key}
                type="monotone"
                stroke={`var(--color-${s.key})`}
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                isAnimationActive={animated}
              />
            ))}
          </LineChart>
        ) : data.type === "area" ? (
          <AreaChart
            accessibilityLayer
            data={cartesianRows}
            margin={{ left: 4, right: 12 }}
          >
            <defs>
              {data.series.map((s) => (
                <linearGradient
                  key={s.key}
                  id={`${gradientPrefix}-${s.key}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor={`var(--color-${s.key})`}
                    stopOpacity={0.42}
                  />
                  <stop
                    offset="95%"
                    stopColor={`var(--color-${s.key})`}
                    stopOpacity={0.04}
                  />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis tickLine={false} axisLine={false} width={40} />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            {showLegend && <ChartLegend content={<ChartLegendContent />} />}
            {data.series.map((s) => (
              <Area
                key={s.key}
                dataKey={s.key}
                type="monotone"
                stroke={`var(--color-${s.key})`}
                strokeWidth={2.5}
                fill={`url(#${gradientPrefix}-${s.key})`}
                isAnimationActive={animated}
              />
            ))}
          </AreaChart>
        ) : data.type === "radar" ? (
          <RadarChart data={cartesianRows}>
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <PolarAngleAxis dataKey="label" />
            <PolarGrid />
            {data.series.map((s) => (
              <Radar
                key={s.key}
                dataKey={s.key}
                fill={`var(--color-${s.key})`}
                fillOpacity={0.45}
                stroke={`var(--color-${s.key})`}
                strokeWidth={2}
                isAnimationActive={animated}
              />
            ))}
            {showLegend && <ChartLegend content={<ChartLegendContent />} />}
          </RadarChart>
        ) : data.type === "radial" ? (
          <RadialBarChart
            data={sliceRows}
            innerRadius="28%"
            outerRadius="92%"
            startAngle={90}
            endAngle={-270}
          >
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel nameKey="sliceKey" />}
            />
            <RadialBar
              dataKey="value"
              background
              cornerRadius={6}
              isAnimationActive={animated}
            />
            {showLegend && (
              <ChartLegend content={<ChartLegendContent nameKey="sliceKey" />} />
            )}
          </RadialBarChart>
        ) : (
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={sliceRows}
              dataKey="value"
              nameKey="sliceKey"
              innerRadius="48%"
              outerRadius="80%"
              paddingAngle={3}
              cornerRadius={6}
              strokeWidth={0}
              isAnimationActive={animated}
            />
            {showLegend && (
              <ChartLegend content={<ChartLegendContent nameKey="sliceKey" />} />
            )}
          </PieChart>
        )}
      </ChartContainer>
    </div>
  )
}
