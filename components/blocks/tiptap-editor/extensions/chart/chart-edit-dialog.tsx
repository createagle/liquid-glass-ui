"use client"

import * as React from "react"
import {
  AreaChart as AreaChartIcon,
  BarChart3,
  CircleDot,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  Plus,
  Radar as RadarIcon,
  Trash2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "cn"

import type { TiptapEditorMessages } from "../../i18n"
import { ChartCanvas } from "./chart-canvas"
import {
  CHART_COLORS,
  cloneChartData,
  DEFAULT_CHART_DATA,
  type ChartData,
  type ChartType,
} from "./schema"

export interface ChartEditDialogProps {
  /** Existing chart data when editing; omit for a fresh insert. */
  value?: ChartData
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: ChartData) => void
  messages: TiptapEditorMessages
}

export function ChartEditDialog({
  value,
  isOpen,
  onOpenChange,
  onSubmit,
  messages: m,
}: ChartEditDialogProps) {
  const isEditing = Boolean(value)
  const [draft, setDraft] = React.useState<ChartData>(() =>
    cloneChartData(value ?? DEFAULT_CHART_DATA),
  )

  const [snapshot, setSnapshot] = React.useState<readonly unknown[] | null>(
    null,
  )
  if (snapshot?.[0] !== isOpen || snapshot?.[1] !== value) {
    setSnapshot([isOpen, value])
    if (isOpen) {
      setDraft(cloneChartData(value ?? DEFAULT_CHART_DATA))
    }
  }

  const chartTypeOptions: Array<{
    type: ChartType
    label: string
    icon: React.ComponentType<{ className?: string }>
  }> = [
    { type: "bar", label: m.chartTypeBar, icon: BarChart3 },
    { type: "line", label: m.chartTypeLine, icon: LineChartIcon },
    { type: "area", label: m.chartTypeArea, icon: AreaChartIcon },
    { type: "pie", label: m.chartTypePie, icon: PieChartIcon },
    { type: "radar", label: m.chartTypeRadar, icon: RadarIcon },
    { type: "radial", label: m.chartTypeRadial, icon: CircleDot },
  ]

  const updateRowLabel = (rowIndex: number, label: string) => {
    setDraft((prev) => ({
      ...prev,
      rows: prev.rows.map((row, i) =>
        i === rowIndex ? { ...row, label } : row,
      ),
    }))
  }

  const updateCellValue = (
    rowIndex: number,
    seriesKey: string,
    raw: string,
  ) => {
    const parsed = raw === "" ? 0 : Number(raw)
    if (!Number.isFinite(parsed)) return
    setDraft((prev) => ({
      ...prev,
      rows: prev.rows.map((row, i) =>
        i === rowIndex
          ? { ...row, values: { ...row.values, [seriesKey]: parsed } }
          : row,
      ),
    }))
  }

  const addRow = () => {
    setDraft((prev) => {
      const nextIndex = prev.rows.length + 1
      const values: Record<string, number> = {}
      for (const s of prev.series) values[s.key] = 0
      return {
        ...prev,
        rows: [...prev.rows, { label: `#${nextIndex}`, values }],
      }
    })
  }

  const removeRow = (rowIndex: number) => {
    setDraft((prev) => {
      if (prev.rows.length <= 1) return prev
      return {
        ...prev,
        rows: prev.rows.filter((_, i) => i !== rowIndex),
      }
    })
  }

  const updateSeriesLabel = (seriesIndex: number, label: string) => {
    setDraft((prev) => ({
      ...prev,
      series: prev.series.map((s, i) =>
        i === seriesIndex ? { ...s, label } : s,
      ),
    }))
  }

  const addSeries = () => {
    setDraft((prev) => {
      const nextNum = prev.series.length + 1
      let key = `s${nextNum}`
      let suffix = nextNum
      while (prev.series.some((s) => s.key === key)) {
        suffix += 1
        key = `s${suffix}`
      }
      const color = CHART_COLORS[(nextNum - 1) % CHART_COLORS.length]
      return {
        ...prev,
        series: [
          ...prev.series,
          { key, label: `${m.chartSeries} ${nextNum}`, color },
        ],
        rows: prev.rows.map((row) => ({
          ...row,
          values: { ...row.values, [key]: 0 },
        })),
      }
    })
  }

  const removeSeries = (seriesIndex: number) => {
    setDraft((prev) => {
      if (prev.series.length <= 1) return prev
      const removedKey = prev.series[seriesIndex]?.key
      return {
        ...prev,
        series: prev.series.filter((_, i) => i !== seriesIndex),
        rows: prev.rows.map((row) => {
          const nextValues = { ...row.values }
          if (removedKey) delete nextValues[removedKey]
          return { ...row, values: nextValues }
        }),
      }
    })
  }

  const isSingleSeries = draft.type === "pie" || draft.type === "radial"
  const visibleSeries = isSingleSeries ? draft.series.slice(0, 1) : draft.series

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88dvh] flex-col md:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? m.chartDialogUpdateTitle : m.chartDialogTitle}
          </DialogTitle>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
          {/* Chart type selector */}
          <div className="flex flex-col gap-1.5">
            <Label>{m.chartTypeLabel}</Label>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {chartTypeOptions.map(({ type, label, icon: Icon }) => {
                const active = draft.type === type
                return (
                  <Button
                    key={type}
                    type="button"
                    variant={active ? "default" : "secondary"}
                    size="sm"
                    onClick={() => setDraft((prev) => ({ ...prev, type }))}
                    className="justify-center gap-1.5"
                  >
                    <Icon className="size-4" />
                    <span className="truncate">{label}</span>
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Title & description */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tiptap-chart-title">{m.chartTitleLabel}</Label>
              <Input
                id="tiptap-chart-title"
                value={draft.title ?? ""}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, title: event.target.value }))
                }
                placeholder={m.chartTitlePlaceholder}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tiptap-chart-desc">{m.chartDescLabel}</Label>
              <Input
                id="tiptap-chart-desc"
                value={draft.description ?? ""}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                placeholder={m.chartDescPlaceholder}
              />
            </div>
          </div>

          {/* Live preview */}
          <div className="rounded-xl bg-black/[0.03] shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] dark:bg-white/[0.04] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.1)]">
            <ChartCanvas data={draft} height={190} showHeader={false} />
          </div>

          {/* Data entry table */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label>{m.chartDataLabel}</Label>
              <div className="flex items-center gap-1.5">
                {!isSingleSeries && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={addSeries}
                  >
                    <Plus className="size-3.5" />
                    {m.chartAddSeries}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={addRow}
                >
                  <Plus className="size-3.5" />
                  {m.chartAddRow}
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-black/[0.08] dark:border-white/[0.1]">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-black/[0.06] bg-black/[0.025] dark:border-white/[0.08] dark:bg-white/[0.04]">
                    <th className="min-w-28 px-2 py-1.5 text-left text-xs font-medium text-muted-foreground">
                      {m.chartCategory}
                    </th>
                    {visibleSeries.map((s, seriesIndex) => (
                      <th
                        key={s.key}
                        className="min-w-28 px-1.5 py-1.5 text-left"
                      >
                        <div className="flex items-center gap-1">
                          <span
                            className="size-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor:
                                s.color ??
                                CHART_COLORS[seriesIndex % CHART_COLORS.length],
                            }}
                          />
                          <Input
                            value={s.label}
                            onChange={(event) =>
                              updateSeriesLabel(seriesIndex, event.target.value)
                            }
                            aria-label={m.chartSeries}
                            className="h-7 px-2 text-xs"
                          />
                          {!isSingleSeries && draft.series.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={m.deleteBlock}
                              onClick={() => removeSeries(seriesIndex)}
                              className="size-6 shrink-0 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          )}
                        </div>
                      </th>
                    ))}
                    <th className="w-9 px-1 py-1.5" />
                  </tr>
                </thead>
                <tbody>
                  {draft.rows.map((row, rowIndex) => (
                    <tr
                      key={rowIndex}
                      className={cn(
                        rowIndex > 0 &&
                          "border-t border-black/[0.06] dark:border-white/[0.08]",
                      )}
                    >
                      <td className="px-1.5 py-1.5">
                        <Input
                          value={row.label}
                          onChange={(event) =>
                            updateRowLabel(rowIndex, event.target.value)
                          }
                          aria-label={m.chartCategory}
                          className="h-8 px-2 text-sm"
                        />
                      </td>
                      {visibleSeries.map((s) => (
                        <td key={s.key} className="px-1.5 py-1.5">
                          <Input
                            type="number"
                            value={String(row.values[s.key] ?? 0)}
                            onChange={(event) =>
                              updateCellValue(
                                rowIndex,
                                s.key,
                                event.target.value,
                              )
                            }
                            aria-label={s.label}
                            className="h-8 px-2 text-sm tabular-nums"
                          />
                        </td>
                      ))}
                      <td className="px-1 py-1.5 text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={draft.rows.length <= 1}
                          aria-label={m.deleteBlock}
                          onClick={() => removeRow(rowIndex)}
                          className="size-7 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm text-foreground select-none">
              <input
                type="checkbox"
                checked={draft.showLegend !== false}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    showLegend: event.target.checked,
                  }))
                }
                className="size-4 accent-(--apple-blue)"
              />
              {m.chartShowLegend}
            </label>
          </div>
        </div>

        <DialogFooter>
          <DialogClose
            render={
              <Button type="button" variant="secondary">
                {m.cancel}
              </Button>
            }
          />
          <Button type="button" onClick={() => onSubmit(draft)}>
            {isEditing ? m.update : m.insert}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
