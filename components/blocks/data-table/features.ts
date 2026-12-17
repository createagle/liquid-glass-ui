import {
  columnFilteringFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createExpandedRowModel,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  type Column,
  type ColumnDef,
  type ColumnPinningPosition,
  type ColumnPinningState,
  type Header,
  type PaginationState,
  type Row,
  type RowData,
  type SortingState,
  type Table,
} from "@tanstack/react-table"

export type DataTableAlign = "start" | "center" | "end"

/** 列定义里 `meta` 的形状。 */
export interface DataTableColumnMeta {
  /** 「显示列」菜单里用的列名：header 可以是函数，从它拿不到文字。 */
  title?: React.ReactNode
  /**
   * 单元格的对齐方式（列表视图），`start` / `end` 随文字方向（RTL 下左右互换）。
   * 作用于单元格里的文字与行内元素；内容是块级的 flex 容器时，请在容器上自己对齐。
   * @default "start"
   */
  align?: DataTableAlign
  /** 表头的对齐方式；不传时跟随 `align`，分组表头默认居中。 */
  headerAlign?: DataTableAlign
}

/**
 * TanStack Table v9 的功能要显式注册，用不到的不打包。
 * 分页、排序、筛选都在服务端做，这里只注册状态和方法，不注册对应的前端行模型；
 * 只有树形表的展开要在前端算，所以带上 expandedRowModel。
 */
export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnPinningFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowExpandingFeature,
  expandedRowModel: createExpandedRowModel(),
  columnVisibilityFeature,
  columnSizingFeature,
  columnMeta: {} as DataTableColumnMeta,
})

export type DataTableFeatures = typeof dataTableFeatures
export type DataTableColumnPinning = Partial<ColumnPinningState>
export type { ColumnPinningPosition, ColumnPinningState }

/** 一张表里各列的值类型不同，统一用 any 收口，单列里的类型由 accessor 推出。 */
export type DataTableColumnDef<TData extends RowData> =
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ColumnDef<DataTableFeatures, TData, any>
export type DataTableInstance<TData extends RowData> = Table<
  DataTableFeatures,
  TData
>
export type DataTableColumn<TData extends RowData> = Column<
  DataTableFeatures,
  TData,
  unknown
>
export type DataTableHeader<TData extends RowData> = Header<
  DataTableFeatures,
  TData,
  unknown
>
export type DataTableRow<TData extends RowData> = Row<
  DataTableFeatures,
  TData
>

export interface DateRangeValue {
  from?: Date
  to?: Date
}

export interface DataFilterOption {
  /**
   * - input：文本，模糊匹配
   * - select：从 options 里选一个
   * - dateRange：起止日期，值是 `{ from?: Date; to?: Date }`
   */
  type: "input" | "select" | "dateRange"
  title: React.ReactNode
  /** 筛选弹层标题下的说明；不传时按 type 用通用说明（见 messages.ts 的 filterHints）。 */
  description?: string
  /** 输入框 / 下拉框的占位文字，写成「请输入名称」「请选择状态」；日期范围不用。 */
  placeholder?: string
  options?: readonly { label: React.ReactNode; value: string }[]
}

/** 键是列 id。 */
export type DataFilterOptions<TData> = Partial<
  Record<Extract<keyof TData, string>, DataFilterOption>
>

/** 表格上的一次修改（翻页、排序、筛选），交给页面去更新地址栏、重新请求。 */
export interface DataTableQuery {
  pagination: PaginationState
  sorting: SortingState
  /** 列 id → 筛选值，没有筛选的列不出现。 */
  filters: Record<string, unknown>
}
