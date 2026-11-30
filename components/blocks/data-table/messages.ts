"use client"

import * as React from "react"

/** All user-facing text of the DataTable. Override any subset via `messages`. */
export interface DataTableMessages {
  sort: string
  asc: string
  desc: string
  clearSort: string
  filter: string
  search: string
  filterCount: (count: number) => string
  filterPanelTitle: string
  filterPanelDescription: string
  notSet: string
  back: string
  reset: string
  apply: string
  clearFilters: string
  removeFilter: string
  refresh: string
  columns: string
  selected: (count: number) => string
  total: (count: number) => string
  rowsPerPage: string
  page: (page: number, count: number) => string
  firstPage: string
  previousPage: string
  nextPage: string
  lastPage: string
  empty: string
  emptyDescription: string
  /** Default description shown under each filter's title, by filter type. */
  filterHints: {
    input: string
    select: string
    dateRange: string
  }
}

export const DATA_TABLE_MESSAGES_ZH: DataTableMessages = {
  sort: "排序",
  asc: "升序",
  desc: "降序",
  clearSort: "取消排序",
  filter: "筛选",
  search: "查询",
  filterCount: (count) => `${count} 个筛选条件`,
  filterPanelTitle: "筛选条件",
  filterPanelDescription: "修改筛选条件后，点「查询」才会生效。",
  notSet: "未设置",
  back: "返回",
  reset: "重置",
  apply: "确定",
  clearFilters: "清空筛选",
  removeFilter: "移除筛选",
  refresh: "刷新",
  columns: "显示列",
  selected: (count) => `已选 ${count} 项`,
  total: (count) => `共 ${count} 条`,
  rowsPerPage: "每页条数",
  page: (page, count) => `${page} / ${count} 页`,
  firstPage: "第一页",
  previousPage: "上一页",
  nextPage: "下一页",
  lastPage: "最后一页",
  empty: "暂无数据",
  emptyDescription: "当前条件下没有找到记录。",
  filterHints: {
    input: "输入部分内容即可模糊匹配。",
    select: "只显示与所选项匹配的记录。",
    dateRange: "选择起止日期，可只选其中一端。",
  },
}

export const DATA_TABLE_MESSAGES_EN: DataTableMessages = {
  sort: "Sort",
  asc: "Ascending",
  desc: "Descending",
  clearSort: "Clear sorting",
  filter: "Filter",
  search: "Search",
  filterCount: (count) => `${count} filters`,
  filterPanelTitle: "Filters",
  filterPanelDescription: "Changes take effect when you tap Search.",
  notSet: "Not set",
  back: "Back",
  reset: "Reset",
  apply: "Apply",
  clearFilters: "Clear filters",
  removeFilter: "Remove filter",
  refresh: "Refresh",
  columns: "Columns",
  selected: (count) => `${count} selected`,
  total: (count) => `${count} total`,
  rowsPerPage: "Rows per page",
  page: (page, count) => `${page} / ${count}`,
  firstPage: "First page",
  previousPage: "Previous page",
  nextPage: "Next page",
  lastPage: "Last page",
  empty: "No data",
  emptyDescription: "Nothing matches the current filters.",
  filterHints: {
    input: "Matches any record containing what you type.",
    select: "Only records matching the choice are shown.",
    dateRange: "Pick a start and end date; either end can be left open.",
  },
}

export type DataTableMessagesInput = Partial<
  Omit<DataTableMessages, "filterHints">
> & {
  filterHints?: Partial<DataTableMessages["filterHints"]>
}

export function resolveDataTableMessages(
  messages?: DataTableMessagesInput
): DataTableMessages {
  if (!messages) return DATA_TABLE_MESSAGES_ZH
  return {
    ...DATA_TABLE_MESSAGES_ZH,
    ...messages,
    filterHints: {
      ...DATA_TABLE_MESSAGES_ZH.filterHints,
      ...messages.filterHints,
    },
  }
}

const DataTableMessagesContext = React.createContext<DataTableMessages>(
  DATA_TABLE_MESSAGES_ZH
)

export const DataTableMessagesProvider = DataTableMessagesContext.Provider

export function useDataTableMessages() {
  return React.useContext(DataTableMessagesContext)
}
