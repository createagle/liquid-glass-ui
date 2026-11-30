import type {
  ColumnFiltersState,
  PaginationState,
  SortingState,
} from "@tanstack/react-table"

/**
 * 地址栏参数和表格状态之间的互转。列表页把分页、排序、筛选都存在地址栏里，
 * 每个页面都要来回转一遍，统一放在这里。
 */

export interface DateRangeValue {
  from?: Date
  to?: Date
}

export function paginationFromQuery(query: {
  pageIndex?: string
  pageSize?: string
}): PaginationState {
  return {
    pageIndex: Number(query.pageIndex) || 0,
    pageSize: Number(query.pageSize) || 10,
  }
}

export function paginationToQuery(pagination: PaginationState) {
  return {
    pageIndex: String(pagination.pageIndex),
    pageSize: String(pagination.pageSize),
  }
}

/** `createdAt:desc,updatedAt:asc` ⇄ SortingState */
export function sortingFromQuery(sorting?: string): SortingState {
  if (!sorting) return []
  return sorting.split(",").map((item) => {
    const [id, direction] = item.split(":")
    return { id, desc: direction === "desc" }
  })
}

export function sortingToQuery(sorting: SortingState) {
  return (
    sorting.map((item) => `${item.id}:${item.desc ? "desc" : "asc"}`).join(",") ||
    undefined
  )
}

/**
 * 地址栏里的筛选参数 → 表格的列筛选。
 * `text` 是原样的字符串筛选；`dateRanges` 是 列 id → [起始参数, 结束参数]。
 */
export function filtersFromQuery(
  query: Record<string, string | undefined>,
  text: readonly string[],
  dateRanges: Record<string, readonly [string, string]> = {}
): ColumnFiltersState {
  const filters: ColumnFiltersState = []
  for (const id of text) {
    if (query[id]) filters.push({ id, value: query[id] })
  }
  for (const [id, [startKey, endKey]] of Object.entries(dateRanges)) {
    const start = query[startKey]
    const end = query[endKey]
    if (!start && !end) continue
    filters.push({
      id,
      value: {
        from: start ? new Date(start) : undefined,
        to: end ? new Date(end) : undefined,
      } satisfies DateRangeValue,
    })
  }
  return filters
}

/** 表格的筛选值 → 地址栏参数。没有值的参数给 undefined，写地址栏时会被删掉。 */
export function filtersToQuery(
  filters: Record<string, unknown>,
  text: readonly string[],
  dateRanges: Record<string, readonly [string, string]> = {}
) {
  const query: Record<string, string | undefined> = {}
  for (const id of text) {
    const value = filters[id]
    query[id] = typeof value === "string" && value ? value : undefined
  }
  for (const [id, [startKey, endKey]] of Object.entries(dateRanges)) {
    const range = filters[id] as DateRangeValue | undefined
    query[startKey] = range?.from?.toISOString()
    // 选到某一天，意思是包含这一整天，所以结束时间取当天的最后一刻。
    query[endKey] = range?.to
      ? new Date(new Date(range.to).setHours(23, 59, 59, 999)).toISOString()
      : undefined
  }
  return query
}
