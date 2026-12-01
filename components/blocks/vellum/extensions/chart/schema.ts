export type ChartType = "bar" | "line" | "area" | "pie" | "radar" | "radial"

export interface ChartSeries {
  key: string
  label: string
  color?: string
}

export interface ChartDataRow {
  label: string
  values: Record<string, number>
}

export interface ChartData {
  type: ChartType
  title?: string
  description?: string
  series: ChartSeries[]
  rows: ChartDataRow[]
  showLegend?: boolean
}

export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const

export const CHART_TYPES: readonly ChartType[] = [
  "bar",
  "line",
  "area",
  "pie",
  "radar",
  "radial",
] as const

export const CHART_DEFAULT_HEIGHT = 280

export const DEFAULT_CHART_DATA: ChartData = {
  type: "bar",
  title: "",
  description: "",
  showLegend: true,
  series: [
    { key: "s1", label: "Series 1", color: CHART_COLORS[0] },
    { key: "s2", label: "Series 2", color: CHART_COLORS[1] },
  ],
  rows: [
    { label: "Jan", values: { s1: 186, s2: 80 } },
    { label: "Feb", values: { s1: 305, s2: 200 } },
    { label: "Mar", values: { s1: 237, s2: 120 } },
    { label: "Apr", values: { s1: 273, s2: 190 } },
  ],
}

export function getSeriesColor(index: number, customColor?: string): string {
  if (customColor && customColor.trim()) return customColor.trim()
  return CHART_COLORS[index % CHART_COLORS.length]
}

function isChartType(value: unknown): value is ChartType {
  return (
    value === "bar" ||
    value === "line" ||
    value === "area" ||
    value === "pie" ||
    value === "radar" ||
    value === "radial"
  )
}

export function parseChartData(raw: unknown): ChartData {
  if (!raw) return cloneChartData(DEFAULT_CHART_DATA)
  let parsed: unknown = raw
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw)
    } catch {
      return cloneChartData(DEFAULT_CHART_DATA)
    }
  }
  if (!parsed || typeof parsed !== "object") {
    return cloneChartData(DEFAULT_CHART_DATA)
  }
  const obj = parsed as Partial<ChartData>
  const type: ChartType = isChartType(obj.type) ? obj.type : "bar"
  const rawSeries = Array.isArray(obj.series) ? obj.series : []
  const series: ChartSeries[] = rawSeries
    .filter((item): item is ChartSeries => Boolean(item && typeof item === "object"))
    .map((item, idx) => ({
      key:
        typeof item.key === "string" && item.key.trim()
          ? item.key.trim()
          : `s${idx + 1}`,
      label:
        typeof item.label === "string" && item.label.trim()
          ? item.label.trim()
          : `Series ${idx + 1}`,
      color:
        typeof item.color === "string" && item.color.trim()
          ? item.color.trim()
          : CHART_COLORS[idx % CHART_COLORS.length],
    }))

  const safeSeries =
    series.length > 0 ? series : cloneChartData(DEFAULT_CHART_DATA).series

  const rawRows = Array.isArray(obj.rows) ? obj.rows : []
  const rows: ChartDataRow[] = rawRows
    .filter((item): item is ChartDataRow => Boolean(item && typeof item === "object"))
    .map((item, idx) => {
      const values: Record<string, number> = {}
      const rawValues =
        item.values && typeof item.values === "object" ? item.values : {}
      for (const s of safeSeries) {
        const n = Number((rawValues as Record<string, unknown>)[s.key])
        values[s.key] = Number.isFinite(n) ? n : 0
      }
      return {
        label:
          typeof item.label === "string" ? item.label : `Item ${idx + 1}`,
        values,
      }
    })

  return {
    type,
    title: typeof obj.title === "string" ? obj.title : "",
    description: typeof obj.description === "string" ? obj.description : "",
    showLegend: obj.showLegend !== false,
    series: safeSeries,
    rows: rows.length > 0 ? rows : cloneChartData(DEFAULT_CHART_DATA).rows,
  }
}

export function serializeChartData(data: ChartData): string {
  return JSON.stringify(data)
}

export function cloneChartData(data: ChartData): ChartData {
  return {
    type: data.type,
    title: data.title ?? "",
    description: data.description ?? "",
    showLegend: data.showLegend !== false,
    series: data.series.map((s) => ({ ...s })),
    rows: data.rows.map((r) => ({ label: r.label, values: { ...r.values } })),
  }
}
