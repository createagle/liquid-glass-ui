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
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { cn } from "cn"

import { ChoiceChips } from "../../controls/choice-chips"
import type { VellumMessages } from "../../i18n"
import { nodeFrameClassName } from "../node-frame"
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
  messages: VellumMessages
}

export function ChartEditDialog({
  value,
  isOpen,
  onOpenChange,
  onSubmit,
  messages: m,
}: ChartEditDialogProps) {
  const isEditing = Boolean(value)
  const id = React.useId()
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
      <DialogContent className="md:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? m.chartDialogUpdateTitle : m.chartDialogTitle}
          </DialogTitle>
        </DialogHeader>

        <DialogBody>
          <FieldGroup className="gap-4">
            <Field>
              <FieldTitle>{m.chartTypeLabel}</FieldTitle>
              <ChoiceChips
                label={m.chartTypeLabel}
                items={chartTypeOptions.map(({ type, label, icon: Icon }) => ({
                  value: type,
                  label: (
                    <>
                      <Icon />
                      <span className="truncate">{label}</span>
                    </>
                  ),
                }))}
                value={draft.type}
                onValueChange={(type) => {
                  if (type) setDraft((prev) => ({ ...prev, type }))
                }}
                className="grid-cols-3 sm:grid-cols-6"
              />
            </Field>

            {/* Title & description */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
              <Field>
                <FieldLabel htmlFor={`${id}-title`}>{m.chartTitleLabel}</FieldLabel>
                <Input
                  id={`${id}-title`}
                  value={draft.title ?? ""}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, title: event.target.value }))
                  }
                  placeholder={m.chartTitlePlaceholder}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={`${id}-desc`}>{m.chartDescLabel}</FieldLabel>
                <Input
                  id={`${id}-desc`}
                  value={draft.description ?? ""}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      description: event.target.value,
                    }))
                  }
                  placeholder={m.chartDescPlaceholder}
                />
              </Field>
            </div>

            {/* Live preview */}
            <div className={nodeFrameClassName}>
              <ChartCanvas data={draft} height={190} showHeader={false} />
            </div>

            {/* Data entry table */}
            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldTitle>{m.chartDataLabel}</FieldTitle>
                <div className="flex items-center gap-1.5">
                  {!isSingleSeries && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={addSeries}
                    >
                      <Plus />
                      {m.chartAddSeries}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={addRow}
                  >
                    <Plus />
                    {m.chartAddRow}
                  </Button>
                </div>
              </div>

              <div className={cn("overflow-x-auto", nodeFrameClassName)}>
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-black/[0.06] dark:border-white/[0.08]">
                      <th className="min-w-28 px-3 py-1.5 text-start text-[13px] font-medium text-muted-foreground md:text-[12px]">
                        {m.chartCategory}
                      </th>
                      {visibleSeries.map((s, seriesIndex) => (
                        <th
                          key={s.key}
                          className="min-w-36 px-1.5 py-1.5 text-start font-normal"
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
                              size="sm"
                              className="px-2.5 md:px-2.5"
                            />
                            {!isSingleSeries && draft.series.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                aria-label={m.deleteBlock}
                                onClick={() => removeSeries(seriesIndex)}
                                className="text-muted-foreground hover:text-(--liquid-red)"
                              >
                                <Trash2 />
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
                            size="sm"
                            className="px-2.5 md:px-2.5"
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
                              size="sm"
                              className="px-2.5 tabular-nums md:px-2.5"
                            />
                          </td>
                        ))}
                        <td className="px-1 py-1.5 text-center">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            disabled={draft.rows.length <= 1}
                            aria-label={m.deleteBlock}
                            onClick={() => removeRow(rowIndex)}
                            className="text-muted-foreground hover:text-(--liquid-red)"
                          >
                            <Trash2 />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Field>

            <Field orientation="horizontal">
              <FieldLabel htmlFor={`${id}-legend`}>{m.chartShowLegend}</FieldLabel>
              <Switch
                id={`${id}-legend`}
                checked={draft.showLegend !== false}
                onCheckedChange={(showLegend) =>
                  setDraft((prev) => ({ ...prev, showLegend }))
                }
              />
            </Field>
          </FieldGroup>
        </DialogBody>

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
