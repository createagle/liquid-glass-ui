import fs from 'node:fs';
import path from 'node:path';

export interface DemoMeta {
  title: string;
  filePath: string;
  exportName: string;
  installCommand?: string;
  mobileHeight?: number;
  tabletHeight?: number;
}

export const DEMO_META: Record<string, DemoMeta> = {
  'data-table-demo': {
    title: '订单管理数据表',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/data-table',
    mobileHeight: 1220,
    tabletHeight: 1200,
  },
  'data-table-tree': {
    title: '树形文件表',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableTreeDemo',
    mobileHeight: 900,
    tabletHeight: 820,
  },
  'button-liquid-hero': {
    title: '液态玻璃折射按钮',
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/button',
    mobileHeight: 420,
    tabletHeight: 340,
  },
  'button-all-variants': {
    title: '全部视觉变体',
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonAllVariantsDemo',
    mobileHeight: 540,
    tabletHeight: 380,
  },
  'button-sizes': {
    title: '尺寸阶梯',
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonSizesDemo',
    mobileHeight: 480,
    tabletHeight: 380,
  },
  'button-over-glass': {
    title: 'Over-glass 表面适配',
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonOverGlassDemo',
    mobileHeight: 380,
    tabletHeight: 320,
  },
  'tabs-liquid-hero': {
    title: '悬浮液态玻璃（Glass）',
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/tabs',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'tabs-floating-tab-bar': {
    title: '悬浮导航栏（Tab Bar）',
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsFloatingTabBarDemo',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'tabs-segmented': {
    title: '分段控制器（Segmented Control）',
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsSegmentedDemo',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'tabs-line': {
    title: '极简下划线（Line）',
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsLineDemo',
    mobileHeight: 420,
    tabletHeight: 360,
  },
  'tabs-vertical': {
    title: '纵向玻璃选项卡（Vertical）',
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsVerticalDemo',
    mobileHeight: 480,
    tabletHeight: 380,
  },
  'tree-liquid-hero': {
    title: '文件树（导航选中）',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/tree',
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-checkable': {
    title: '勾选（父子联动与半选）',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeCheckableDemo',
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-select': {
    title: '树形选择器（TreeSelect）',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeSelectDemo',
    mobileHeight: 720,
    tabletHeight: 620,
  },
  'color-picker-liquid-hero': {
    title: '颜色输入（色块 + 十六进制）',
    filePath: 'components/demos/color-picker-demos.tsx',
    exportName: 'ColorPickerLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/color-picker',
    mobileHeight: 640,
    tabletHeight: 460,
  },
  'color-picker-panel': {
    title: '内嵌取色面板',
    filePath: 'components/demos/color-picker-demos.tsx',
    exportName: 'ColorPickerPanelDemo',
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'color-picker-states': {
    title: '尺寸、预设与状态',
    filePath: 'components/demos/color-picker-demos.tsx',
    exportName: 'ColorPickerStatesDemo',
    mobileHeight: 600,
    tabletHeight: 480,
  },
  'filter-panel-demo': {
    title: '订单筛选面板',
    filePath: 'components/demos/filter-panel-demos.tsx',
    exportName: 'FilterPanelDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/filter-panel',
    mobileHeight: 760,
    tabletHeight: 520,
  },
  'settings-split-demo': {
    title: '系统设置式分栏',
    filePath: 'components/demos/settings-split-demos.tsx',
    exportName: 'SettingsSplitDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/settings-split',
    mobileHeight: 720,
    tabletHeight: 520,
  },
  'file-preview-demo': {
    title: '在页面中预览文件',
    filePath: 'components/demos/file-preview-demos.tsx',
    exportName: 'FilePreviewDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/file-preview',
    mobileHeight: 720,
    tabletHeight: 720,
  },
  'preview-dialog-demo': {
    title: '在弹窗中预览文件',
    filePath: 'components/demos/file-preview-demos.tsx',
    exportName: 'PreviewDialogDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/file-preview',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'icon-picker-liquid-hero': {
    title: '图标选择器',
    filePath: 'components/demos/icon-picker-demos.tsx',
    exportName: 'IconPickerLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/icon-picker',
    mobileHeight: 720,
    tabletHeight: 560,
  },
  'dynamic-icon': {
    title: '按名字渲染任意图标',
    filePath: 'components/demos/icon-picker-demos.tsx',
    exportName: 'DynamicIconDemo',
    mobileHeight: 420,
    tabletHeight: 300,
  },
  'select-liquid-hero': {
    title: '响应式选择器（桌面下拉 ↔ 移动抽屉）',
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/select',
    mobileHeight: 560,
    tabletHeight: 420,
  },
  'select-variants': {
    title: '触发器样式与尺寸',
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectVariantsDemo',
    mobileHeight: 560,
    tabletHeight: 420,
  },
  'select-grouped': {
    title: '分组与分隔线',
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectGroupedDemo',
    mobileHeight: 600,
    tabletHeight: 460,
  },
  'select-controlled': {
    title: '受控状态',
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectControlledDemo',
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'liquid-glass-settings': {
    title: 'Apple 系统同款通透度调节（透明 ↔ 色调）',
    filePath: 'components/demos/liquid-glass-demos.tsx',
    exportName: 'LiquidGlassSettingsDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/liquid-glass-provider',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'liquid-glass-scoped-compare': {
    title: '局部作用域对比（Clear vs Tinted）',
    filePath: 'components/demos/liquid-glass-demos.tsx',
    exportName: 'LiquidGlassScopedCompareDemo',
    mobileHeight: 520,
    tabletHeight: 380,
  },
  'switch-liquid-hero': {
    title: '液态玻璃折射开关',
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/switch',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'switch-variants': {
    title: '色彩变体与无障碍标识',
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchVariantsDemo',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'switch-sizes': {
    title: '尺寸阶梯与禁用态',
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchSizesDemo',
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'switch-settings-panel': {
    title: '系统设置联动面板',
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchSettingsPanelDemo',
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'slider-liquid-hero': {
    title: '液态玻璃折射滑块',
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/slider',
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'slider-ticks': {
    title: 'macOS 刻度吸附（Ticks）',
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderTicksDemo',
    mobileHeight: 280,
    tabletHeight: 240,
  },
  'slider-range': {
    title: '双滑块区间（Range）',
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderRangeDemo',
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'slider-control-center': {
    title: '控制中心玻璃轨道（Glass）',
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderControlCenterDemo',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'dialog-liquid-hero': {
    title: '响应式液态弹窗（桌面 Dialog ↔ 移动 Sheet）',
    filePath: 'components/demos/dialog-demos.tsx',
    exportName: 'DialogLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/dialog',
    mobileHeight: 540,
    tabletHeight: 420,
  },
  'dialog-share-sheet': {
    title: '共享设置弹窗',
    filePath: 'components/demos/dialog-demos.tsx',
    exportName: 'DialogShareSheetDemo',
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'dialog-scrollable': {
    title: '长内容滚动弹窗',
    filePath: 'components/demos/dialog-demos.tsx',
    exportName: 'DialogScrollableDemo',
    mobileHeight: 560,
    tabletHeight: 460,
  },
  'alert-dialog-liquid-hero': {
    title: '响应式液态警示框（macOS 27 ↔ iOS 27）',
    filePath: 'components/demos/alert-dialog-demos.tsx',
    exportName: 'AlertDialogLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/alert-dialog',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'alert-dialog-destructive': {
    title: '危险操作确认（Destructive）',
    filePath: 'components/demos/alert-dialog-demos.tsx',
    exportName: 'AlertDialogDestructiveDemo',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'alert-dialog-stacked': {
    title: '多按钮堆叠警示框（Stacked）',
    filePath: 'components/demos/alert-dialog-demos.tsx',
    exportName: 'AlertDialogStackedDemo',
    mobileHeight: 500,
    tabletHeight: 420,
  },
  'dropdown-menu-liquid-hero': {
    title: '液态玻璃下拉菜单（macOS 27 ↔ iOS 27）',
    filePath: 'components/demos/dropdown-menu-demos.tsx',
    exportName: 'DropdownMenuLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/dropdown-menu',
    mobileHeight: 560,
    tabletHeight: 440,
  },
  'dropdown-menu-checkboxes': {
    title: '多选切换项（Checkbox Items）',
    filePath: 'components/demos/dropdown-menu-demos.tsx',
    exportName: 'DropdownMenuCheckboxesDemo',
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'dropdown-menu-radio-group': {
    title: '单选分组（Radio Group）',
    filePath: 'components/demos/dropdown-menu-demos.tsx',
    exportName: 'DropdownMenuRadioGroupDemo',
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'context-menu-liquid-hero': {
    title: '液态玻璃上下文菜单（右键 / 长按）',
    filePath: 'components/demos/context-menu-demos.tsx',
    exportName: 'ContextMenuLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/context-menu',
    mobileHeight: 560,
    tabletHeight: 440,
  },
  'context-menu-view-options': {
    title: '画布选项联动（复选与单选）',
    filePath: 'components/demos/context-menu-demos.tsx',
    exportName: 'ContextMenuViewOptionsDemo',
    mobileHeight: 560,
    tabletHeight: 440,
  },
  'popover-liquid-hero': {
    title: '液态玻璃气泡卡片（macOS 27 ↔ iOS 27）',
    filePath: 'components/demos/popover-demos.tsx',
    exportName: 'PopoverLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/popover',
    mobileHeight: 540,
    tabletHeight: 420,
  },
  'popover-alignment': {
    title: '多方向锚定（Placement）',
    filePath: 'components/demos/popover-demos.tsx',
    exportName: 'PopoverAlignmentDemo',
    mobileHeight: 440,
    tabletHeight: 360,
  },
  'popover-quick-form': {
    title: '紧凑参数表单',
    filePath: 'components/demos/popover-demos.tsx',
    exportName: 'PopoverQuickFormDemo',
    mobileHeight: 520,
    tabletHeight: 420,
  },
  'checkbox-liquid-hero': {
    title: '响应式复选框（含全选与半选联动）',
    filePath: 'components/demos/checkbox-demos.tsx',
    exportName: 'CheckboxLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/checkbox',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'checkbox-sizes': {
    title: '尺寸阶梯与禁用态',
    filePath: 'components/demos/checkbox-demos.tsx',
    exportName: 'CheckboxSizesDemo',
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'radio-group-liquid-hero': {
    title: '响应式单选框组（macOS 27 ↔ iOS 27）',
    filePath: 'components/demos/radio-group-demos.tsx',
    exportName: 'RadioGroupLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/radio-group',
    mobileHeight: 380,
    tabletHeight: 340,
  },
  'radio-group-sizes': {
    title: '尺寸阶梯与禁用态',
    filePath: 'components/demos/radio-group-demos.tsx',
    exportName: 'RadioGroupSizesDemo',
    mobileHeight: 300,
    tabletHeight: 240,
  },
  'input-liquid-hero': {
    title: '液态玻璃与 Over-glass 输入框',
    filePath: 'components/demos/input-demos.tsx',
    exportName: 'InputLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/input',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'input-sizes': {
    title: '尺寸阶梯',
    filePath: 'components/demos/input-demos.tsx',
    exportName: 'InputSizesDemo',
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'input-states': {
    title: '校验、禁用与密码态',
    filePath: 'components/demos/input-demos.tsx',
    exportName: 'InputStatesDemo',
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'textarea-liquid-hero': {
    title: '液态玻璃备忘录多行输入',
    filePath: 'components/demos/textarea-demos.tsx',
    exportName: 'TextareaLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/textarea',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'textarea-states': {
    title: '尺寸、校验与禁用态',
    filePath: 'components/demos/textarea-demos.tsx',
    exportName: 'TextareaStatesDemo',
    mobileHeight: 380,
    tabletHeight: 340,
  },
  'card-liquid-hero': {
    title: '液态玻璃卡片（含光学折射与内嵌 Switch）',
    filePath: 'components/demos/card-demos.tsx',
    exportName: 'CardLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/card',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'card-compact': {
    title: '紧凑通知卡片（Small）',
    filePath: 'components/demos/card-demos.tsx',
    exportName: 'CardCompactDemo',
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'badge-liquid-hero': {
    title: '全部语义变体',
    filePath: 'components/demos/badge-demos.tsx',
    exportName: 'BadgeLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/badge',
    mobileHeight: 220,
    tabletHeight: 180,
  },
  'badge-sizes': {
    title: '尺寸阶梯',
    filePath: 'components/demos/badge-demos.tsx',
    exportName: 'BadgeSizesDemo',
    mobileHeight: 180,
    tabletHeight: 160,
  },
  'drawer-liquid-hero': {
    title: '液态玻璃手势抽屉',
    filePath: 'components/demos/drawer-demos.tsx',
    exportName: 'DrawerLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/drawer',
    mobileHeight: 540,
    tabletHeight: 460,
  },
  'drawer-directions': {
    title: '四向滑出抽屉',
    filePath: 'components/demos/drawer-demos.tsx',
    exportName: 'DrawerDirectionsDemo',
    mobileHeight: 520,
    tabletHeight: 420,
  },
  'drawer-snap-points': {
    title: '多段吸附点（Snap Points）',
    filePath: 'components/demos/drawer-demos.tsx',
    exportName: 'DrawerSnapPointsDemo',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'sheet-liquid-hero': {
    title: '响应式液态检查器面板',
    filePath: 'components/demos/sheet-demos.tsx',
    exportName: 'SheetLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/sheet',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'sheet-sides': {
    title: '四向弹出抽屉面板',
    filePath: 'components/demos/sheet-demos.tsx',
    exportName: 'SheetSidesDemo',
    mobileHeight: 520,
    tabletHeight: 420,
  },
  'sheet-inspector': {
    title: '文件详情检查器',
    filePath: 'components/demos/sheet-demos.tsx',
    exportName: 'SheetInspectorDemo',
    mobileHeight: 520,
    tabletHeight: 440,
  },
  'toast-liquid-hero': {
    title: '液态玻璃通知横幅',
    filePath: 'components/demos/toast-demos.tsx',
    exportName: 'ToastLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/toast',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'toast-types': {
    title: '语义状态类型',
    filePath: 'components/demos/toast-demos.tsx',
    exportName: 'ToastTypesDemo',
    mobileHeight: 360,
    tabletHeight: 300,
  },
  'toast-action': {
    title: '带操作按钮的通知',
    filePath: 'components/demos/toast-demos.tsx',
    exportName: 'ToastActionDemo',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'tooltip-liquid-hero': {
    title: '工具栏快捷键提示',
    filePath: 'components/demos/tooltip-demos.tsx',
    exportName: 'TooltipLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/tooltip',
    mobileHeight: 220,
    tabletHeight: 200,
  },
  'tooltip-placements': {
    title: '多方向锚定',
    filePath: 'components/demos/tooltip-demos.tsx',
    exportName: 'TooltipPlacementsDemo',
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'tooltip-shortcut': {
    title: '方向箭头',
    filePath: 'components/demos/tooltip-demos.tsx',
    exportName: 'TooltipShortcutDemo',
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'hover-card-liquid-hero': {
    title: '液态玻璃悬浮预览卡片',
    filePath: 'components/demos/hover-card-demos.tsx',
    exportName: 'HoverCardLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/hover-card',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'hover-card-profile': {
    title: '行内协作者资料卡',
    filePath: 'components/demos/hover-card-demos.tsx',
    exportName: 'HoverCardProfileDemo',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'hover-card-link-preview': {
    title: '侧向预览（Placement）',
    filePath: 'components/demos/hover-card-demos.tsx',
    exportName: 'HoverCardLinkPreviewDemo',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'command-liquid-hero': {
    title: 'Spotlight 命令面板（⌘J）',
    filePath: 'components/demos/command-demos.tsx',
    exportName: 'CommandLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/command',
    mobileHeight: 520,
    tabletHeight: 440,
  },
  'command-dialog': {
    title: '组合键快捷跳转（⇧⌘K）',
    filePath: 'components/demos/command-demos.tsx',
    exportName: 'CommandDialogDemo',
    mobileHeight: 520,
    tabletHeight: 440,
  },
  'combobox-liquid-hero': {
    title: '单选可搜索下拉框',
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/combobox',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'combobox-multiple': {
    title: '多选胶囊标签（Multiple Chips）',
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxMultipleDemo',
    mobileHeight: 440,
    tabletHeight: 380,
  },
  'combobox-grouped': {
    title: '分组搜索（Grouped）',
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxGroupedDemo',
    mobileHeight: 440,
    tabletHeight: 380,
  },
  'menubar-liquid-hero': {
    title: '液态玻璃菜单栏（macOS 27 ↔ iOS 27）',
    filePath: 'components/demos/menubar-demos.tsx',
    exportName: 'MenubarLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/menubar',
    mobileHeight: 540,
    tabletHeight: 420,
  },
  'menubar-compact': {
    title: '文本格式菜单栏',
    filePath: 'components/demos/menubar-demos.tsx',
    exportName: 'MenubarCompactDemo',
    mobileHeight: 480,
    tabletHeight: 380,
  },
  'navigation-menu-liquid-hero': {
    title: '悬浮液态玻璃导航栏',
    filePath: 'components/demos/navigation-menu-demos.tsx',
    exportName: 'NavigationMenuLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/navigation-menu',
    mobileHeight: 540,
    tabletHeight: 440,
  },
  'navigation-menu-compact': {
    title: '激活态高亮',
    filePath: 'components/demos/navigation-menu-demos.tsx',
    exportName: 'NavigationMenuCompactDemo',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'calendar-liquid-hero': {
    title: '液态玻璃单选日历',
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/calendar',
    mobileHeight: 460,
    tabletHeight: 400,
  },
  'calendar-range': {
    title: '双月行程区间选择（Range）',
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarRangeDemo',
    mobileHeight: 480,
    tabletHeight: 420,
  },
  'calendar-dropdown': {
    title: '年月下拉快速跳转（Dropdown）',
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarDropdownDemo',
    mobileHeight: 440,
    tabletHeight: 380,
  },
  'calendar-date-picker': {
    title: '响应式 Date Picker（Popover ↔ Drawer）',
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarDatePickerDemo',
    mobileHeight: 540,
    tabletHeight: 440,
  },
  'sidebar-liquid-hero': {
    title: 'macOS 27 悬浮液态玻璃侧边栏（Floating）',
    filePath: 'components/demos/sidebar-demos.tsx',
    exportName: 'SidebarLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/sidebar',
    mobileHeight: 520,
    tabletHeight: 480,
  },
  'sidebar-inset': {
    title: '内嵌分栏工作台（Inset）',
    filePath: 'components/demos/sidebar-demos.tsx',
    exportName: 'SidebarInsetDemo',
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'sidebar-right': {
    title: '右侧属性检查器边栏（Side Right）',
    filePath: 'components/demos/sidebar-demos.tsx',
    exportName: 'SidebarRightDemo',
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'toggle-liquid-hero': {
    title: '液态玻璃工具栏切换按钮',
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/toggle',
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'toggle-variants': {
    title: '变体与尺寸',
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleVariantsDemo',
    mobileHeight: 300,
    tabletHeight: 240,
  },
  'toggle-group-segmented': {
    title: '分段控制器（Segmented Control）',
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleGroupSegmentedDemo',
    mobileHeight: 320,
    tabletHeight: 260,
  },
  'toggle-group-spacing': {
    title: '独立间距与纵向排列',
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleGroupSpacingDemo',
    mobileHeight: 380,
    tabletHeight: 320,
  },
  'toggle-over-glass': {
    title: 'Over-Glass 表面适配',
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleOverGlassDemo',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'input-group-liquid-hero': {
    title: '液态玻璃搜索框与地址栏',
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/input-group',
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'input-group-addons': {
    title: '前后缀附件',
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupAddonsDemo',
    mobileHeight: 380,
    tabletHeight: 320,
  },
  'input-group-textarea': {
    title: '多行输入与底部操作栏',
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupTextareaDemo',
    mobileHeight: 280,
    tabletHeight: 240,
  },
  'input-group-over-glass': {
    title: 'Over-Glass 表面适配',
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupOverGlassDemo',
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'field-liquid-hero': {
    title: '表单字段组合',
    filePath: 'components/demos/field-demos.tsx',
    exportName: 'FieldLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/field',
    mobileHeight: 720,
    tabletHeight: 640,
  },
  'field-choice-card': {
    title: '选项卡片（Choice Card）',
    filePath: 'components/demos/field-demos.tsx',
    exportName: 'FieldChoiceCardDemo',
    mobileHeight: 400,
    tabletHeight: 340,
  },
  'label-demo': {
    title: '表单标签',
    filePath: 'components/demos/field-demos.tsx',
    exportName: 'LabelDemo',
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'progress-liquid-hero': {
    title: '线性进度条',
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'ProgressLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/progress',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'spinner-demo': {
    title: '活动指示器',
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'SpinnerDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/spinner',
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'skeleton-demo': {
    title: '占位骨架',
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'SkeletonDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/skeleton',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'accordion-liquid-hero': {
    title: '液态玻璃折叠列表',
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'AccordionLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/accordion',
    mobileHeight: 420,
    tabletHeight: 360,
  },
  'accordion-multiple': {
    title: '多项同时展开',
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'AccordionMultipleDemo',
    mobileHeight: 440,
    tabletHeight: 360,
  },
  'collapsible-demo': {
    title: '文件夹展开（Collapsible）',
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'CollapsibleDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/collapsible',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'avatar-demo': {
    title: '头像与头像组',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'AvatarDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/avatar',
    mobileHeight: 200,
    tabletHeight: 180,
  },
  'alert-demo': {
    title: '行内提示',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'AlertDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/alert',
    mobileHeight: 320,
    tabletHeight: 260,
  },
  'breadcrumb-demo': {
    title: '路径导航',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'BreadcrumbDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/breadcrumb',
    mobileHeight: 180,
    tabletHeight: 160,
  },
  'pagination-demo': {
    title: '分页',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'PaginationDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/pagination',
    mobileHeight: 180,
    tabletHeight: 160,
  },
  'table-demo': {
    title: '文件列表表格',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'TableDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/table',
    mobileHeight: 380,
    tabletHeight: 340,
  },
  'scroll-area-demo': {
    title: '悬浮滚动条',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ScrollAreaDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/scroll-area',
    mobileHeight: 340,
    tabletHeight: 320,
  },
  'separator-demo': {
    title: '分隔线',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'SeparatorDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/separator',
    mobileHeight: 220,
    tabletHeight: 200,
  },
  'item-demo': {
    title: '列表单元格',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ItemDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/item',
    mobileHeight: 280,
    tabletHeight: 240,
  },
  'empty-demo': {
    title: '空状态',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'EmptyDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/empty',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'input-otp-demo': {
    title: '验证码输入',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'InputOTPDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/input-otp',
    mobileHeight: 220,
    tabletHeight: 200,
  },
  'button-group-demo': {
    title: '按钮组',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ButtonGroupDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/button-group',
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'button-group-glass': {
    title: '共享玻璃胶囊（工具栏按钮组）',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ButtonGroupGlassDemo',
    mobileHeight: 200,
    tabletHeight: 180,
  },
  'kbd-demo': {
    title: '快捷键',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'KbdDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/kbd',
    mobileHeight: 200,
    tabletHeight: 180,
  },
  'carousel-demo': {
    title: '轮播',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'CarouselDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/carousel',
    mobileHeight: 400,
    tabletHeight: 420,
  },
  'resizable-demo': {
    title: '可调整分栏',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ResizableDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/resizable',
    mobileHeight: 320,
    tabletHeight: 300,
  },
  'accordion-plain': {
    title: '嵌套在玻璃卡片中',
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'AccordionPlainDemo',
    mobileHeight: 620,
    tabletHeight: 560,
  },
  'bubble-demo': {
    title: '消息气泡',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'BubbleDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/bubble',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'bubble-variants': {
    title: '全部气泡变体',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'BubbleVariantsDemo',
    mobileHeight: 560,
    tabletHeight: 500,
  },
  'bubble-glass': {
    title: '液态玻璃气泡',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'BubbleGlassDemo',
    mobileHeight: 380,
    tabletHeight: 340,
  },
  'message-demo': {
    title: '群聊消息',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'MessageDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/message',
    mobileHeight: 480,
    tabletHeight: 420,
  },
  'attachment-demo': {
    title: '附件状态',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'AttachmentDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/attachment',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'attachment-gallery': {
    title: '图片附件、尺寸与实体样式',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'AttachmentGalleryDemo',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'attachment-composer': {
    title: '消息输入框中的附件',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'AttachmentComposerDemo',
    mobileHeight: 260,
    tabletHeight: 240,
  },
  'message-scroller-demo': {
    title: '可滚动对话与回到底部',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'MessageScrollerDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/message-scroller',
    mobileHeight: 520,
    tabletHeight: 480,
  },
  'code-block-demo': {
    title: '代码块',
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'CodeBlockDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/code-block',
    mobileHeight: 400,
    tabletHeight: 360,
  },
  'code-block-diff': {
    title: '差异行、终端与错误',
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'CodeBlockDiffDemo',
    mobileHeight: 520,
    tabletHeight: 460,
  },
  'marker-demo': {
    title: '时间与事件标记',
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'MarkerDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/marker',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'trace-demo': {
    title: '执行步骤追踪',
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'TraceDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/trace',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'questionnaire-demo': {
    title: '分步问卷',
    filePath: 'components/demos/questionnaire-demos.tsx',
    exportName: 'QuestionnaireDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/questionnaire',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'questionnaire-card': {
    title: '玻璃卡片中的问卷',
    filePath: 'components/demos/questionnaire-demos.tsx',
    exportName: 'QuestionnaireCardDemo',
    mobileHeight: 680,
    tabletHeight: 580,
  },
  'chart-bar-demo': {
    title: '柱状图',
    filePath: 'components/demos/chart-demos.tsx',
    exportName: 'ChartBarDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/chart',
    mobileHeight: 440,
    tabletHeight: 400,
  },
  'chart-area-demo': {
    title: '面积图',
    filePath: 'components/demos/chart-demos.tsx',
    exportName: 'ChartAreaDemo',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'chart-donut-demo': {
    title: '环形图',
    filePath: 'components/demos/chart-demos.tsx',
    exportName: 'ChartDonutDemo',
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'aspect-ratio-demo': {
    title: '固定宽高比',
    filePath: 'components/demos/utility-demos.tsx',
    exportName: 'AspectRatioDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/aspect-ratio',
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'direction-demo': {
    title: '从左到右 / 从右到左',
    filePath: 'components/demos/utility-demos.tsx',
    exportName: 'DirectionDemo',
    installCommand: 'npx shadcn@latest add @apple-liquid/direction',
    mobileHeight: 360,
    tabletHeight: 320,
  },
};

const WORKSPACE_ROOT = process.cwd();
const fileCache = new Map<string, string>();

function readWorkspaceFile(relPath: string): string {
  const cached = fileCache.get(relPath);
  if (cached !== undefined && process.env.NODE_ENV === 'production') {
    return cached;
  }
  const absPath = path.resolve(WORKSPACE_ROOT, relPath);
  if (!absPath.startsWith(WORKSPACE_ROOT + path.sep)) {
    throw new Error(`Invalid demo file path: ${relPath}`);
  }
  const content = fs.readFileSync(absPath, 'utf8');
  fileCache.set(relPath, content);
  return content;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isIdentifierUsed(code: string, identifier: string): boolean {
  const pattern = new RegExp(`\\b${escapeRegExp(identifier)}\\b`);
  return pattern.test(code);
}

function extractFunctionBlock(source: string, exportName: string): string | null {
  const fnRegex = new RegExp(`export function ${escapeRegExp(exportName)}\\b`);
  const match = fnRegex.exec(source);
  if (!match) return null;

  const startIndex = match.index;
  // Skip the parameter list (demos take `{ glass = true }`) before the body brace
  const parenStart = source.indexOf('(', startIndex);
  if (parenStart === -1) return null;
  let parenDepth = 0;
  let parenEnd = -1;
  for (let i = parenStart; i < source.length; i++) {
    const ch = source[i];
    if (ch === '(') parenDepth++;
    else if (ch === ')') {
      parenDepth--;
      if (parenDepth === 0) {
        parenEnd = i;
        break;
      }
    }
  }
  if (parenEnd === -1) return null;
  const braceStart = source.indexOf('{', parenEnd);
  if (braceStart === -1) return null;

  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = braceStart; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inSingle) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === '"') inDouble = false;
      continue;
    }
    if (inTemplate) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === '`') inTemplate = false;
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (ch === '`') {
      inTemplate = true;
      continue;
    }

    if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return source.slice(startIndex, i + 1);
      }
    }
  }

  return null;
}

function filterImportsForBody(source: string, body: string): string[] {
  const importRegex = /^import[\s\S]*?from\s+['"][^'"]+['"];?/gm;
  const keptImports: string[] = [];

  for (const match of source.matchAll(importRegex)) {
    const statement = match[0].trim();

    // Namespace import: import * as React from 'react';
    const nsMatch = /^import\s+\*\s+as\s+(\w+)\s+from\s+(['"][^'"]+['"]);?$/.exec(
      statement
    );
    if (nsMatch) {
      if (isIdentifierUsed(body, nsMatch[1])) {
        keptImports.push(statement);
      }
      continue;
    }

    // Named import: import { A, B } from '...';
    const namedMatch = /^import\s+\{([\s\S]*?)\}\s+from\s+(['"][^'"]+['"]);?$/.exec(
      statement
    );
    if (namedMatch) {
      const specifiers = namedMatch[1]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const used = specifiers.filter((spec) => {
        const aliasParts = spec.split(/\s+as\s+/);
        const localName = (aliasParts[1] ?? aliasParts[0]).replace(/^type\s+/, '').trim();
        return localName.length > 0 && isIdentifierUsed(body, localName);
      });
      if (used.length > 0) {
        if (used.length <= 3 && used.join(', ').length <= 48) {
          keptImports.push(`import { ${used.join(', ')} } from ${namedMatch[2]};`);
        } else {
          keptImports.push(
            `import {\n${used.map((s) => `  ${s},`).join('\n')}\n} from ${namedMatch[2]};`
          );
        }
      }
      continue;
    }

    // Fallback: keep default or mixed imports as-is if any identifier matches
    keptImports.push(statement);
  }

  return keptImports;
}

export function getDemoSourceCode(name: string): string | null {
  const meta = DEMO_META[name];
  if (!meta) return null;

  const source = readWorkspaceFile(meta.filePath);
  const fnBlock = extractFunctionBlock(source, meta.exportName);
  if (!fnBlock) return null;

  const imports = filterImportsForBody(source, fnBlock);
  const hasUseClient = source.trimStart().startsWith("'use client'") || source.trimStart().startsWith('"use client"');

  return [
    hasUseClient ? "'use client';" : null,
    imports.length > 0 ? imports.join('\n') : null,
    fnBlock,
  ]
    .filter(Boolean)
    .join('\n\n');
}
