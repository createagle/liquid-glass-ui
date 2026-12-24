import {
  columnFilteringFeature,
  columnPinningFeature,
  columnResizingFeature,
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
  type ColumnSizingState,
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
  // 只用它的 `enableResizing`；拖动由表头的手柄自己处理（见 data-table-resize.tsx）。
  columnResizingFeature,
  columnMeta: {} as DataTableColumnMeta,
})

export type DataTableFeatures = typeof dataTableFeatures
export type DataTableColumnPinning = Partial<ColumnPinningState>
export type { ColumnPinningPosition, ColumnPinningState, ColumnSizingState }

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

export interface NumberRangeValue {
  min?: number
  max?: number
}

export type SliderRangeValue = [number, number]

export interface TimeRangeValue {
  from?: string
  to?: string
}

export interface DataFilterChoice {
  label: React.ReactNode
  value: string
  /** 搜索或摘要展示用纯文本；`label` 为 React 元素时建议提供。 */
  text?: string
  disabled?: boolean
}

export interface DataFilterTreeNode {
  id: string
  label?: React.ReactNode
  name?: React.ReactNode
  children?: readonly DataFilterTreeNode[]
  disabled?: boolean
  [key: string]: unknown
}

export interface DataFilterCustomRenderProps {
  value: unknown
  onChange: (value: unknown) => void
  onApply: (value: unknown) => void
  onClear: () => void
  isMobile: boolean
}

export interface DataFilterOptionBase {
  title: React.ReactNode
  /** 筛选弹层标题下的说明；不传时按 type 用通用说明（见 messages.ts 的 filterHints）。 */
  description?: string
  /** 覆盖筛选面板行尾的已选值展示。 */
  formatValue?: (value: unknown) => React.ReactNode
  /** 覆盖桌面端弹层宽度类名（如 `md:w-80` / `md:w-auto`）。 */
  popoverClassName?: string
}

export interface DataFilterInputOption extends DataFilterOptionBase {
  type: "input"
  placeholder?: string
}

export interface DataFilterTagsOption extends DataFilterOptionBase {
  type: "tags"
  placeholder?: string
  /** 最多允许添加的关键词数量。 */
  maxTags?: number
  /** 触发拆分标签的分隔字符，默认 `,`、`、`、`；`、`;`。 */
  separators?: readonly string[]
}

export interface DataFilterNumberOption extends DataFilterOptionBase {
  type: "number"
  placeholder?: string
  min?: number
  max?: number
  step?: number
  prefix?: React.ReactNode
  suffix?: React.ReactNode
}

export interface DataFilterNumberRangeOption extends DataFilterOptionBase {
  type: "numberRange"
  min?: number
  max?: number
  step?: number
  minPlaceholder?: string
  maxPlaceholder?: string
  prefix?: React.ReactNode
  suffix?: React.ReactNode
}

export interface DataFilterSliderOption extends DataFilterOptionBase {
  type: "slider"
  min: number
  max: number
  step?: number
  ticks?: boolean | number
  /** 格式化单个刻度/当前数值（同时用于滑块读数与筛选摘要）。 */
  formatNumber?: (value: number) => React.ReactNode
}

export interface DataFilterSliderRangeOption extends DataFilterOptionBase {
  type: "sliderRange"
  min: number
  max: number
  step?: number
  ticks?: boolean | number
  /** 格式化单个端点数值（同时用于滑块读数与筛选摘要）。 */
  formatNumber?: (value: number) => React.ReactNode
}

export interface DataFilterSelectOption extends DataFilterOptionBase {
  type: "select"
  placeholder?: string
  options?: readonly DataFilterChoice[]
}

export interface DataFilterMultiSelectOption extends DataFilterOptionBase {
  type: "multiSelect"
  placeholder?: string
  options?: readonly DataFilterChoice[]
  /** 异步或同步远程搜索回调；返回选项数组（或 Promise）时由组件自动接管加载态与防抖。 */
  onSearch?: (
    query: string
  ) => Promise<readonly DataFilterChoice[] | void> | readonly DataFilterChoice[] | void
  /** 外部加载状态。 */
  loading?: boolean
  /** 异步搜索防抖毫秒数，默认 `250`。 */
  debounceMs?: number
  /** 是否显示选项搜索框；未传时在提供 `onSearch` 或选项数 > 6 时自动显示。 */
  searchable?: boolean
  /** 搜索框占位文字。 */
  searchPlaceholder?: string
  /** 列表尚未加载时按值回显文案的兜底。 */
  fallbackLabel?:
    | Record<string, React.ReactNode>
    | ((value: string) => React.ReactNode)
}

export interface DataFilterComboboxOption extends DataFilterOptionBase {
  type: "combobox"
  placeholder?: string
  /** 静态或受控选项列表；支持 `{ value, label }` 或任意对象（配合 `valueKey` / `labelKey`）。 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  options?: readonly any[]
  /** 异步或同步远程搜索回调（内置防抖与过期请求丢弃）；返回数组或 Promise 时自动接管选项列表与加载态。 */
  onSearch?: (
    query: string
  ) => // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Promise<readonly any[] | void> | readonly any[] | void
  /** 外部加载状态。 */
  loading?: boolean
  /** 异步搜索防抖毫秒数，默认 `250`。 */
  debounceMs?: number
  /** 最少输入字符数，默认 `0`。 */
  minChars?: number
  /** 打开弹层且 `minChars === 0` 时自动触发 `onSearch("")`，默认 `true`。 */
  searchOnOpen?: boolean
  /** 对象列表提取 `value` 的字段名或函数（默认优先读 `value` / `id` / `key`，传 `"id"` / `"key"` 等时按指定字段读取）。 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  valueKey?: string | ((item: any) => string)
  /** 对象列表提取展示文案的字段名或函数（默认依次读 `label` / `name` / `title` / `valueKey`）。 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  labelKey?: string | ((item: any) => React.ReactNode)
  /** 可选副标题字段名或函数。 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  descriptionKey?: string | ((item: any) => React.ReactNode)
  /** 自定义下拉选项渲染。 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  renderOption?: (item: any) => React.ReactNode
  multiple?: boolean
  /** 列表尚未加载时按当前 `value` 回显展示文本的兜底。 */
  fallbackLabel?:
    | React.ReactNode
    | Record<string, React.ReactNode>
    | ((value: string) => React.ReactNode)
  /** 预置初始已选对象列表，用于未搜索前即刻回显。 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fallbackOptions?: readonly any[]
}

export interface DataFilterRadioOption extends DataFilterOptionBase {
  type: "radio"
  options?: readonly DataFilterChoice[]
  orientation?: "vertical" | "horizontal"
}

export interface DataFilterChipsOption extends DataFilterOptionBase {
  type: "chips"
  options?: readonly DataFilterChoice[]
  multiple?: boolean
}

export interface DataFilterBooleanOption extends DataFilterOptionBase {
  type: "boolean"
  trueLabel?: React.ReactNode
  falseLabel?: React.ReactNode
}

export interface DataFilterSwitchOption extends DataFilterOptionBase {
  type: "switch"
  /** 开关旁的文字；不传时使用 `title`。 */
  label?: React.ReactNode
  /** 筛选面板中已开启时显示的文案；不传时使用内置 `yes`。 */
  trueLabel?: React.ReactNode
}

export interface DataFilterDateOption extends DataFilterOptionBase {
  type: "date"
}

export interface DataFilterDateRangeOption extends DataFilterOptionBase {
  type: "dateRange"
}

export interface DataFilterDateMultipleOption extends DataFilterOptionBase {
  type: "dateMultiple"
}

export interface DataFilterDateTimeOption extends DataFilterOptionBase {
  type: "dateTime"
}

export interface DataFilterDateTimeRangeOption extends DataFilterOptionBase {
  type: "dateTimeRange"
}

export interface DataFilterTimeOption extends DataFilterOptionBase {
  type: "time"
  step?: number
}

export interface DataFilterTimeRangeOption extends DataFilterOptionBase {
  type: "timeRange"
  step?: number
}

export interface DataFilterMonthOption extends DataFilterOptionBase {
  type: "month"
  minYear?: number
  maxYear?: number
}

export interface DataFilterYearOption extends DataFilterOptionBase {
  type: "year"
  minYear?: number
  maxYear?: number
}

export interface DataFilterTreeSelectOption extends DataFilterOptionBase {
  type: "treeSelect"
  placeholder?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  treeData: readonly any[]
  multiple?: boolean
  checkStrictly?: boolean
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getId?: (node: any) => string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getChildren?: (node: any) => any[] | undefined
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  renderLabel?: (node: any) => React.ReactNode
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  renderIcon?: (node: any) => React.ReactNode
  defaultExpandedIds?: "all" | string[]
  /** 手机端布局：`"drill"`（默认）逐级进入，`"outline"` 在同一个列表里展示全部层级。 */
  mobileLayout?: "drill" | "outline"
}

export interface DataFilterColorOption extends DataFilterOptionBase {
  type: "color"
  placeholder?: string
  presets?: readonly string[]
}

export interface DataFilterRatingOption extends DataFilterOptionBase {
  type: "rating"
  /** 最大星级，默认 `5`。 */
  max?: number
  /** 为 `true` 时摘要显示为「≥ N ★」/「N+ ★」。 */
  atLeast?: boolean
}

export interface DataFilterCustomOption extends DataFilterOptionBase {
  type: "custom"
  render: (props: DataFilterCustomRenderProps) => React.ReactNode
  isEmpty?: (value: unknown) => boolean
}

export type DataFilterOption =
  | DataFilterInputOption
  | DataFilterTagsOption
  | DataFilterNumberOption
  | DataFilterNumberRangeOption
  | DataFilterSliderOption
  | DataFilterSliderRangeOption
  | DataFilterSelectOption
  | DataFilterMultiSelectOption
  | DataFilterComboboxOption
  | DataFilterRadioOption
  | DataFilterChipsOption
  | DataFilterBooleanOption
  | DataFilterSwitchOption
  | DataFilterDateOption
  | DataFilterDateRangeOption
  | DataFilterDateMultipleOption
  | DataFilterDateTimeOption
  | DataFilterDateTimeRangeOption
  | DataFilterTimeOption
  | DataFilterTimeRangeOption
  | DataFilterMonthOption
  | DataFilterYearOption
  | DataFilterTreeSelectOption
  | DataFilterColorOption
  | DataFilterRatingOption
  | DataFilterCustomOption

export type DataFilterType = DataFilterOption["type"]

/**
 * 「筛选」面板的字段，按书写顺序排列。键是列 id（编辑器会补全行数据的字段名），
 * 也可以是不对应任何列的自定义字段：只出现在「筛选」面板里（列头没有漏斗），
 * 值与列筛选一样经 `onChange` 的 `query.filters[键]` 交给页面。
 * 对应的列存在但关闭了筛选（`enableColumnFilter: false`）时不显示。
 */
export type DataFilterOptions<TData> = Partial<
  Record<Extract<keyof TData, string>, DataFilterOption>
> &
  Partial<Record<string, DataFilterOption>>

/** 表格上的一次修改（翻页、排序、筛选），交给页面去更新地址栏、重新请求。 */
export interface DataTableQuery {
  pagination: PaginationState
  sorting: SortingState
  /** 列 id → 筛选值，没有筛选的列不出现。 */
  filters: Record<string, unknown>
}
