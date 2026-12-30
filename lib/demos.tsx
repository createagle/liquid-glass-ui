'use client';

import type * as React from 'react';
import dynamic from 'next/dynamic';

export interface DemoRegistryEntry {
  title: string;
  component: React.ComponentType<{ glass?: boolean }>;
  filePath: string;
  exportName: string;
  installCommand?: string;
  mobileHeight?: number;
  tabletHeight?: number;
  /** Render edge-to-edge: no stage padding/centering, demo fills the whole viewport. */
  fullBleed?: boolean;
  /**
   * The demo takes a `glass` prop: the preview renders it twice, with the
   * default Liquid Glass and with `glass={false}` (100% opaque).
   */
  glassCompare?: boolean;
  /**
   * `glassCompare` layout: `grid` (default) puts the two versions side by side when there is
   * room; `stack` always stacks them, for wide demos such as data tables.
   */
  glassCompareLayout?: 'grid' | 'stack';
}

// Loaded one by one: every preview frame is a document of its own and would
// otherwise run the code of all demos, editors and file viewers included
export const DEMO_REGISTRY = {
  'button-liquid-hero': {
    title: '液态玻璃折射按钮',
    component: dynamic(() =>
      import('@/components/demos/button-demos').then((m) => m.ButtonLiquidHeroDemo)
    ),
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/button',
    mobileHeight: 420,
    tabletHeight: 340,
  },
  'button-all-variants': {
    title: '全部视觉变体',
    component: dynamic(() =>
      import('@/components/demos/button-demos').then((m) => m.ButtonAllVariantsDemo)
    ),
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonAllVariantsDemo',
    glassCompare: true,
    mobileHeight: 540,
    tabletHeight: 380,
  },
  'button-sizes': {
    title: '尺寸阶梯',
    component: dynamic(() =>
      import('@/components/demos/button-demos').then((m) => m.ButtonSizesDemo)
    ),
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonSizesDemo',
    glassCompare: true,
    mobileHeight: 480,
    tabletHeight: 380,
  },
  'button-loading': {
    title: '加载中',
    component: dynamic(() =>
      import('@/components/demos/button-demos').then((m) => m.ButtonLoadingDemo)
    ),
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonLoadingDemo',
    glassCompare: true,
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'button-over-glass': {
    title: 'Over-glass 表面适配',
    component: dynamic(() =>
      import('@/components/demos/button-demos').then((m) => m.ButtonOverGlassDemo)
    ),
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonOverGlassDemo',
    mobileHeight: 380,
    tabletHeight: 320,
  },
  'tabs-liquid-hero': {
    title: '悬浮液态玻璃（Glass）',
    component: dynamic(() =>
      import('@/components/demos/tabs-demos').then((m) => m.TabsLiquidHeroDemo)
    ),
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/tabs',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'tabs-floating-tab-bar': {
    title: '悬浮导航栏（Tab Bar）',
    component: dynamic(() =>
      import('@/components/demos/tabs-demos').then((m) => m.TabsFloatingTabBarDemo)
    ),
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsFloatingTabBarDemo',
    glassCompare: true,
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'tabs-segmented': {
    title: '分段控制器（Segmented Control）',
    component: dynamic(() =>
      import('@/components/demos/tabs-demos').then((m) => m.TabsSegmentedDemo)
    ),
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsSegmentedDemo',
    glassCompare: true,
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'tabs-scrollable': {
    title: '内部滚动（Scrollable）',
    component: dynamic(() =>
      import('@/components/demos/tabs-demos').then((m) => m.TabsScrollableDemo)
    ),
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsScrollableDemo',
    glassCompare: true,
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'tabs-line': {
    title: '极简下划线（Line）',
    component: dynamic(() =>
      import('@/components/demos/tabs-demos').then((m) => m.TabsLineDemo)
    ),
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsLineDemo',
    glassCompare: true,
    mobileHeight: 420,
    tabletHeight: 360,
  },
  'tabs-vertical': {
    title: '纵向玻璃选项卡（Vertical）',
    component: dynamic(() =>
      import('@/components/demos/tabs-demos').then((m) => m.TabsVerticalDemo)
    ),
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsVerticalDemo',
    glassCompare: true,
    mobileHeight: 480,
    tabletHeight: 380,
  },
  'select-liquid-hero': {
    title: '响应式选择器（桌面下拉 ↔ 移动抽屉）',
    component: dynamic(() =>
      import('@/components/demos/select-demos').then((m) => m.SelectLiquidHeroDemo)
    ),
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/select',
    mobileHeight: 560,
    tabletHeight: 420,
  },
  'select-variants': {
    title: '触发器样式与尺寸',
    component: dynamic(() =>
      import('@/components/demos/select-demos').then((m) => m.SelectVariantsDemo)
    ),
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectVariantsDemo',
    glassCompare: true,
    mobileHeight: 560,
    tabletHeight: 420,
  },
  'select-grouped': {
    title: '分组与分隔线',
    component: dynamic(() =>
      import('@/components/demos/select-demos').then((m) => m.SelectGroupedDemo)
    ),
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectGroupedDemo',
    glassCompare: true,
    mobileHeight: 600,
    tabletHeight: 460,
  },
  'select-controlled': {
    title: '受控状态',
    component: dynamic(() =>
      import('@/components/demos/select-demos').then((m) => m.SelectControlledDemo)
    ),
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectControlledDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'select-loading': {
    title: '异步加载选项',
    component: dynamic(() =>
      import('@/components/demos/select-demos').then((m) => m.SelectLoadingDemo)
    ),
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectLoadingDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'select-in-drawer': {
    title: '抽屉中的 Select',
    component: dynamic(() =>
      import('@/components/demos/select-demos').then((m) => m.SelectInDrawerDemo)
    ),
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectInDrawerDemo',
    glassCompare: true,
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'tree-liquid-hero': {
    title: '文件树（导航选中）',
    component: dynamic(() =>
      import('@/components/demos/tree-demos').then((m) => m.TreeLiquidHeroDemo)
    ),
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/tree',
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-mobile-outline': {
    title: '手机端展示全部层级',
    component: dynamic(() =>
      import('@/components/demos/tree-demos').then((m) => m.TreeMobileOutlineDemo)
    ),
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeMobileOutlineDemo',
    glassCompare: true,
    mobileHeight: 680,
    tabletHeight: 520,
  },
  'tree-checkable': {
    title: '勾选（父子联动与半选）',
    component: dynamic(() =>
      import('@/components/demos/tree-demos').then((m) => m.TreeCheckableDemo)
    ),
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeCheckableDemo',
    glassCompare: true,
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-sortable': {
    title: '拖拽排序（同级重排）',
    component: dynamic(() =>
      import('@/components/demos/tree-demos').then((m) => m.TreeSortableDemo)
    ),
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeSortableDemo',
    glassCompare: true,
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-actions': {
    title: '行内操作',
    component: dynamic(() =>
      import('@/components/demos/tree-demos').then((m) => m.TreeActionsDemo)
    ),
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeActionsDemo',
    glassCompare: true,
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-lazy': {
    title: '异步懒加载（Lazy Loading）',
    component: dynamic(() =>
      import('@/components/demos/tree-demos').then((m) => m.TreeLazyDemo)
    ),
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeLazyDemo',
    glassCompare: true,
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-loading': {
    title: '加载占位',
    component: dynamic(() =>
      import('@/components/demos/tree-demos').then((m) => m.TreeLoadingDemo)
    ),
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeLoadingDemo',
    glassCompare: true,
    mobileHeight: 640,
    tabletHeight: 520,
  },
  'tree-select': {
    title: '树形选择器（TreeSelect）',
    component: dynamic(() =>
      import('@/components/demos/tree-demos').then((m) => m.TreeSelectDemo)
    ),
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeSelectDemo',
    glassCompare: true,
    mobileHeight: 720,
    tabletHeight: 620,
  },
  'tree-select-in-drawer': {
    title: '抽屉中的 Tree Select',
    component: dynamic(() =>
      import('@/components/demos/tree-demos').then((m) => m.TreeSelectInDrawerDemo)
    ),
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeSelectInDrawerDemo',
    glassCompare: true,
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'color-picker-liquid-hero': {
    title: '颜色输入（色块 + 十六进制）',
    component: dynamic(() =>
      import('@/components/demos/color-picker-demos').then((m) => m.ColorPickerLiquidHeroDemo)
    ),
    filePath: 'components/demos/color-picker-demos.tsx',
    exportName: 'ColorPickerLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/color-picker',
    mobileHeight: 640,
    tabletHeight: 460,
  },
  'color-picker-panel': {
    title: '内嵌取色面板',
    component: dynamic(() =>
      import('@/components/demos/color-picker-demos').then((m) => m.ColorPickerPanelDemo)
    ),
    filePath: 'components/demos/color-picker-demos.tsx',
    exportName: 'ColorPickerPanelDemo',
    glassCompare: true,
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'color-picker-states': {
    title: '尺寸、预设与状态',
    component: dynamic(() =>
      import('@/components/demos/color-picker-demos').then((m) => m.ColorPickerStatesDemo)
    ),
    filePath: 'components/demos/color-picker-demos.tsx',
    exportName: 'ColorPickerStatesDemo',
    glassCompare: true,
    mobileHeight: 600,
    tabletHeight: 480,
  },
  'color-picker-in-drawer': {
    title: '抽屉中的 Color Picker',
    component: dynamic(() =>
      import('@/components/demos/color-picker-demos').then((m) => m.ColorPickerInDrawerDemo)
    ),
    filePath: 'components/demos/color-picker-demos.tsx',
    exportName: 'ColorPickerInDrawerDemo',
    glassCompare: true,
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'filter-panel-demo': {
    title: '订单筛选面板',
    component: dynamic(() =>
      import('@/components/demos/filter-panel-demos').then((m) => m.FilterPanelDemo)
    ),
    filePath: 'components/demos/filter-panel-demos.tsx',
    exportName: 'FilterPanelDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/filter-panel',
    mobileHeight: 760,
    tabletHeight: 520,
  },
  'filter-panel-types': {
    title: '筛选面板行类型',
    component: dynamic(() =>
      import('@/components/demos/filter-panel-demos').then((m) => m.FilterPanelTypesDemo)
    ),
    filePath: 'components/demos/filter-panel-demos.tsx',
    exportName: 'FilterPanelTypesDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/filter-panel',
    mobileHeight: 760,
    tabletHeight: 620,
  },
  'chapter-split-demo': {
    title: '章节列表与内容',
    component: dynamic(() =>
      import('@/components/demos/chapter-split-demos').then((m) => m.ChapterSplitDemo)
    ),
    filePath: 'components/demos/chapter-split-demos.tsx',
    exportName: 'ChapterSplitDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/chapter-split',
    mobileHeight: 720,
    tabletHeight: 600,
  },
  'chapter-split-loading': {
    title: '列表加载占位',
    component: dynamic(() =>
      import('@/components/demos/chapter-split-demos').then((m) => m.ChapterSplitLoadingDemo)
    ),
    filePath: 'components/demos/chapter-split-demos.tsx',
    exportName: 'ChapterSplitLoadingDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/chapter-split',
    mobileHeight: 680,
    tabletHeight: 560,
  },
  'chapter-split-tree': {
    title: '树形目录与内容',
    component: dynamic(() =>
      import('@/components/demos/chapter-split-demos').then((m) => m.ChapterSplitTreeDemo)
    ),
    filePath: 'components/demos/chapter-split-demos.tsx',
    exportName: 'ChapterSplitTreeDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    mobileHeight: 680,
    tabletHeight: 540,
  },
  'settings-split-demo': {
    title: '系统设置式分栏',
    component: dynamic(() =>
      import('@/components/demos/settings-split-demos').then((m) => m.SettingsSplitDemo)
    ),
    filePath: 'components/demos/settings-split-demos.tsx',
    exportName: 'SettingsSplitDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/settings-split',
    mobileHeight: 720,
    tabletHeight: 520,
  },
  'vellum-editor-demo': {
    title: '富文本编辑器',
    component: dynamic(() =>
      import('@/components/demos/vellum-demos').then((m) => m.VellumEditorDemo)
    ),
    filePath: 'components/demos/vellum-demos.tsx',
    exportName: 'VellumEditorDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/vellum',
    mobileHeight: 760,
    tabletHeight: 760,
  },
  'vellum-editor-limited': {
    title: '限定块与格式',
    component: dynamic(() =>
      import('@/components/demos/vellum-demos').then((m) => m.VellumEditorLimitedDemo)
    ),
    filePath: 'components/demos/vellum-demos.tsx',
    exportName: 'VellumEditorLimitedDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/vellum',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'vellum-renderer-demo': {
    title: '阅读态渲染',
    component: dynamic(() =>
      import('@/components/demos/vellum-demos').then((m) => m.VellumRendererDemo)
    ),
    filePath: 'components/demos/vellum-demos.tsx',
    exportName: 'VellumRendererDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/vellum',
    mobileHeight: 900,
    tabletHeight: 900,
  },
  'vellum-renderer-collapsed': {
    title: '阅读态折叠',
    component: dynamic(() =>
      import('@/components/demos/vellum-demos').then((m) => m.VellumRendererCollapsedDemo)
    ),
    filePath: 'components/demos/vellum-demos.tsx',
    exportName: 'VellumRendererCollapsedDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/vellum',
    mobileHeight: 640,
    tabletHeight: 640,
  },
  'file-preview-demo': {
    title: '在页面中预览文件',
    component: dynamic(() =>
      import('@/components/demos/file-preview-demos').then((m) => m.FilePreviewDemo)
    ),
    filePath: 'components/demos/file-preview-demos.tsx',
    exportName: 'FilePreviewDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/file-preview',
    mobileHeight: 720,
    tabletHeight: 720,
  },
  'preview-dialog-demo': {
    title: '在弹窗中预览文件',
    component: dynamic(() =>
      import('@/components/demos/file-preview-demos').then((m) => m.PreviewDialogDemo)
    ),
    filePath: 'components/demos/file-preview-demos.tsx',
    exportName: 'PreviewDialogDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/file-preview',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'icon-picker-liquid-hero': {
    title: '图标选择器',
    component: dynamic(() =>
      import('@/components/demos/icon-picker-demos').then((m) => m.IconPickerLiquidHeroDemo)
    ),
    filePath: 'components/demos/icon-picker-demos.tsx',
    exportName: 'IconPickerLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/icon-picker',
    mobileHeight: 720,
    tabletHeight: 560,
  },
  'dynamic-icon': {
    title: '按名字渲染任意图标',
    component: dynamic(() =>
      import('@/components/demos/icon-picker-demos').then((m) => m.DynamicIconDemo)
    ),
    filePath: 'components/demos/icon-picker-demos.tsx',
    exportName: 'DynamicIconDemo',
    mobileHeight: 420,
    tabletHeight: 300,
  },
  'icon-picker-in-drawer': {
    title: '抽屉中的 Icon Picker',
    component: dynamic(() =>
      import('@/components/demos/icon-picker-demos').then((m) => m.IconPickerInDrawerDemo)
    ),
    filePath: 'components/demos/icon-picker-demos.tsx',
    exportName: 'IconPickerInDrawerDemo',
    glassCompare: true,
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'liquid-glass-settings': {
    title: 'Apple 系统同款通透度调节（透明 ↔ 色调）',
    component: dynamic(() =>
      import('@/components/demos/liquid-glass-demos').then((m) => m.LiquidGlassSettingsDemo)
    ),
    filePath: 'components/demos/liquid-glass-demos.tsx',
    exportName: 'LiquidGlassSettingsDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/liquid-glass-provider',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'liquid-glass-config': {
    title: '全局设置与组件覆盖',
    component: dynamic(() =>
      import('@/components/demos/liquid-glass-demos').then((m) => m.LiquidGlassConfigDemo)
    ),
    filePath: 'components/demos/liquid-glass-demos.tsx',
    exportName: 'LiquidGlassConfigDemo',
    mobileHeight: 560,
    tabletHeight: 380,
  },
  'liquid-glass-scoped-compare': {
    title: '局部作用域对比（Clear vs Tinted）',
    component: dynamic(() =>
      import('@/components/demos/liquid-glass-demos').then((m) => m.LiquidGlassScopedCompareDemo)
    ),
    filePath: 'components/demos/liquid-glass-demos.tsx',
    exportName: 'LiquidGlassScopedCompareDemo',
    mobileHeight: 520,
    tabletHeight: 380,
  },
  'switch-liquid-hero': {
    title: '液态玻璃折射开关',
    component: dynamic(() =>
      import('@/components/demos/switch-demos').then((m) => m.SwitchLiquidHeroDemo)
    ),
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/switch',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'switch-variants': {
    title: '色彩变体与无障碍标识',
    component: dynamic(() =>
      import('@/components/demos/switch-demos').then((m) => m.SwitchVariantsDemo)
    ),
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchVariantsDemo',
    glassCompare: true,
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'switch-sizes': {
    title: '尺寸阶梯与禁用态',
    component: dynamic(() =>
      import('@/components/demos/switch-demos').then((m) => m.SwitchSizesDemo)
    ),
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchSizesDemo',
    glassCompare: true,
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'switch-settings-panel': {
    title: '系统设置联动面板',
    component: dynamic(() =>
      import('@/components/demos/switch-demos').then((m) => m.SwitchSettingsPanelDemo)
    ),
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchSettingsPanelDemo',
    glassCompare: true,
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'slider-liquid-hero': {
    title: '液态玻璃折射滑块',
    component: dynamic(() =>
      import('@/components/demos/slider-demos').then((m) => m.SliderLiquidHeroDemo)
    ),
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/slider',
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'slider-ticks': {
    title: 'macOS 刻度吸附（Ticks）',
    component: dynamic(() =>
      import('@/components/demos/slider-demos').then((m) => m.SliderTicksDemo)
    ),
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderTicksDemo',
    glassCompare: true,
    mobileHeight: 280,
    tabletHeight: 240,
  },
  'slider-range': {
    title: '双滑块区间（Range）',
    component: dynamic(() =>
      import('@/components/demos/slider-demos').then((m) => m.SliderRangeDemo)
    ),
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderRangeDemo',
    glassCompare: true,
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'slider-control-center': {
    title: '控制中心玻璃轨道（Glass）',
    component: dynamic(() =>
      import('@/components/demos/slider-demos').then((m) => m.SliderControlCenterDemo)
    ),
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderControlCenterDemo',
    glassCompare: true,
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'dialog-liquid-hero': {
    title: '响应式液态弹窗（桌面 Dialog ↔ 移动 Sheet）',
    component: dynamic(() =>
      import('@/components/demos/dialog-demos').then((m) => m.DialogLiquidHeroDemo)
    ),
    filePath: 'components/demos/dialog-demos.tsx',
    exportName: 'DialogLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/dialog',
    mobileHeight: 540,
    tabletHeight: 420,
  },
  'dialog-share-sheet': {
    title: '共享设置弹窗',
    component: dynamic(() =>
      import('@/components/demos/dialog-demos').then((m) => m.DialogShareSheetDemo)
    ),
    filePath: 'components/demos/dialog-demos.tsx',
    exportName: 'DialogShareSheetDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'dialog-scrollable': {
    title: '长内容滚动弹窗',
    component: dynamic(() =>
      import('@/components/demos/dialog-demos').then((m) => m.DialogScrollableDemo)
    ),
    filePath: 'components/demos/dialog-demos.tsx',
    exportName: 'DialogScrollableDemo',
    glassCompare: true,
    mobileHeight: 560,
    tabletHeight: 460,
  },
  'alert-dialog-liquid-hero': {
    title: '响应式液态警示框（macOS 27 ↔ iOS 27）',
    component: dynamic(() =>
      import('@/components/demos/alert-dialog-demos').then((m) => m.AlertDialogLiquidHeroDemo)
    ),
    filePath: 'components/demos/alert-dialog-demos.tsx',
    exportName: 'AlertDialogLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/alert-dialog',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'alert-dialog-destructive': {
    title: '危险操作确认（Destructive）',
    component: dynamic(() =>
      import('@/components/demos/alert-dialog-demos').then((m) => m.AlertDialogDestructiveDemo)
    ),
    filePath: 'components/demos/alert-dialog-demos.tsx',
    exportName: 'AlertDialogDestructiveDemo',
    glassCompare: true,
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'alert-dialog-stacked': {
    title: '多按钮堆叠警示框（Stacked）',
    component: dynamic(() =>
      import('@/components/demos/alert-dialog-demos').then((m) => m.AlertDialogStackedDemo)
    ),
    filePath: 'components/demos/alert-dialog-demos.tsx',
    exportName: 'AlertDialogStackedDemo',
    glassCompare: true,
    mobileHeight: 500,
    tabletHeight: 420,
  },
  'dropdown-menu-liquid-hero': {
    title: '液态玻璃下拉菜单（macOS 27 ↔ iOS 27）',
    component: dynamic(() =>
      import('@/components/demos/dropdown-menu-demos').then((m) => m.DropdownMenuLiquidHeroDemo)
    ),
    filePath: 'components/demos/dropdown-menu-demos.tsx',
    exportName: 'DropdownMenuLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/dropdown-menu',
    mobileHeight: 560,
    tabletHeight: 440,
  },
  'dropdown-menu-checkboxes': {
    title: '多选切换项（Checkbox Items）',
    component: dynamic(() =>
      import('@/components/demos/dropdown-menu-demos').then((m) => m.DropdownMenuCheckboxesDemo)
    ),
    filePath: 'components/demos/dropdown-menu-demos.tsx',
    exportName: 'DropdownMenuCheckboxesDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'dropdown-menu-radio-group': {
    title: '单选分组（Radio Group）',
    component: dynamic(() =>
      import('@/components/demos/dropdown-menu-demos').then((m) => m.DropdownMenuRadioGroupDemo)
    ),
    filePath: 'components/demos/dropdown-menu-demos.tsx',
    exportName: 'DropdownMenuRadioGroupDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'dropdown-menu-in-drawer': {
    title: '抽屉中的 Dropdown Menu',
    component: dynamic(() =>
      import('@/components/demos/dropdown-menu-demos').then((m) => m.DropdownMenuInDrawerDemo)
    ),
    filePath: 'components/demos/dropdown-menu-demos.tsx',
    exportName: 'DropdownMenuInDrawerDemo',
    glassCompare: true,
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'context-menu-liquid-hero': {
    title: '液态玻璃上下文菜单（右键 / 长按）',
    component: dynamic(() =>
      import('@/components/demos/context-menu-demos').then((m) => m.ContextMenuLiquidHeroDemo)
    ),
    filePath: 'components/demos/context-menu-demos.tsx',
    exportName: 'ContextMenuLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/context-menu',
    mobileHeight: 560,
    tabletHeight: 440,
  },
  'context-menu-view-options': {
    title: '画布选项联动（复选与单选）',
    component: dynamic(() =>
      import('@/components/demos/context-menu-demos').then((m) => m.ContextMenuViewOptionsDemo)
    ),
    filePath: 'components/demos/context-menu-demos.tsx',
    exportName: 'ContextMenuViewOptionsDemo',
    glassCompare: true,
    mobileHeight: 560,
    tabletHeight: 440,
  },
  'context-menu-in-drawer': {
    title: '抽屉中的 Context Menu',
    component: dynamic(() =>
      import('@/components/demos/context-menu-demos').then((m) => m.ContextMenuInDrawerDemo)
    ),
    filePath: 'components/demos/context-menu-demos.tsx',
    exportName: 'ContextMenuInDrawerDemo',
    glassCompare: true,
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'popover-liquid-hero': {
    title: '液态玻璃气泡卡片（macOS 27 ↔ iOS 27）',
    component: dynamic(() =>
      import('@/components/demos/popover-demos').then((m) => m.PopoverLiquidHeroDemo)
    ),
    filePath: 'components/demos/popover-demos.tsx',
    exportName: 'PopoverLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/popover',
    mobileHeight: 540,
    tabletHeight: 420,
  },
  'popover-alignment': {
    title: '多方向锚定（Placement）',
    component: dynamic(() =>
      import('@/components/demos/popover-demos').then((m) => m.PopoverAlignmentDemo)
    ),
    filePath: 'components/demos/popover-demos.tsx',
    exportName: 'PopoverAlignmentDemo',
    glassCompare: true,
    mobileHeight: 440,
    tabletHeight: 360,
  },
  'popover-quick-form': {
    title: '紧凑参数表单',
    component: dynamic(() =>
      import('@/components/demos/popover-demos').then((m) => m.PopoverQuickFormDemo)
    ),
    filePath: 'components/demos/popover-demos.tsx',
    exportName: 'PopoverQuickFormDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 420,
  },
  'popover-in-drawer': {
    title: '抽屉中的 Popover',
    component: dynamic(() =>
      import('@/components/demos/popover-demos').then((m) => m.PopoverInDrawerDemo)
    ),
    filePath: 'components/demos/popover-demos.tsx',
    exportName: 'PopoverInDrawerDemo',
    glassCompare: true,
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'checkbox-liquid-hero': {
    title: '响应式复选框（含全选与半选联动）',
    component: dynamic(() =>
      import('@/components/demos/checkbox-demos').then((m) => m.CheckboxLiquidHeroDemo)
    ),
    filePath: 'components/demos/checkbox-demos.tsx',
    exportName: 'CheckboxLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/checkbox',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'checkbox-sizes': {
    title: '尺寸阶梯与禁用态',
    component: dynamic(() =>
      import('@/components/demos/checkbox-demos').then((m) => m.CheckboxSizesDemo)
    ),
    filePath: 'components/demos/checkbox-demos.tsx',
    exportName: 'CheckboxSizesDemo',
    glassCompare: true,
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'radio-group-liquid-hero': {
    title: '响应式单选框组（macOS 27 ↔ iOS 27）',
    component: dynamic(() =>
      import('@/components/demos/radio-group-demos').then((m) => m.RadioGroupLiquidHeroDemo)
    ),
    filePath: 'components/demos/radio-group-demos.tsx',
    exportName: 'RadioGroupLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/radio-group',
    mobileHeight: 380,
    tabletHeight: 340,
  },
  'radio-group-sizes': {
    title: '尺寸阶梯与禁用态',
    component: dynamic(() =>
      import('@/components/demos/radio-group-demos').then((m) => m.RadioGroupSizesDemo)
    ),
    filePath: 'components/demos/radio-group-demos.tsx',
    exportName: 'RadioGroupSizesDemo',
    glassCompare: true,
    mobileHeight: 300,
    tabletHeight: 240,
  },
  'input-liquid-hero': {
    title: '液态玻璃与 Over-glass 输入框',
    component: dynamic(() =>
      import('@/components/demos/input-demos').then((m) => m.InputLiquidHeroDemo)
    ),
    filePath: 'components/demos/input-demos.tsx',
    exportName: 'InputLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/input',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'input-sizes': {
    title: '尺寸阶梯',
    component: dynamic(() =>
      import('@/components/demos/input-demos').then((m) => m.InputSizesDemo)
    ),
    filePath: 'components/demos/input-demos.tsx',
    exportName: 'InputSizesDemo',
    glassCompare: true,
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'input-states': {
    title: '校验、禁用与密码态',
    component: dynamic(() =>
      import('@/components/demos/input-demos').then((m) => m.InputStatesDemo)
    ),
    filePath: 'components/demos/input-demos.tsx',
    exportName: 'InputStatesDemo',
    glassCompare: true,
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'textarea-liquid-hero': {
    title: '液态玻璃备忘录多行输入',
    component: dynamic(() =>
      import('@/components/demos/textarea-demos').then((m) => m.TextareaLiquidHeroDemo)
    ),
    filePath: 'components/demos/textarea-demos.tsx',
    exportName: 'TextareaLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/textarea',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'textarea-states': {
    title: '尺寸、校验与禁用态',
    component: dynamic(() =>
      import('@/components/demos/textarea-demos').then((m) => m.TextareaStatesDemo)
    ),
    filePath: 'components/demos/textarea-demos.tsx',
    exportName: 'TextareaStatesDemo',
    glassCompare: true,
    mobileHeight: 380,
    tabletHeight: 340,
  },
  'card-liquid-hero': {
    title: '液态玻璃卡片（含光学折射与内嵌 Switch）',
    component: dynamic(() =>
      import('@/components/demos/card-demos').then((m) => m.CardLiquidHeroDemo)
    ),
    filePath: 'components/demos/card-demos.tsx',
    exportName: 'CardLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/card',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'card-compact': {
    title: '紧凑通知卡片（Small）',
    component: dynamic(() =>
      import('@/components/demos/card-demos').then((m) => m.CardCompactDemo)
    ),
    filePath: 'components/demos/card-demos.tsx',
    exportName: 'CardCompactDemo',
    glassCompare: true,
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'card-loading': {
    title: '加载占位',
    component: dynamic(() =>
      import('@/components/demos/card-demos').then((m) => m.CardLoadingDemo)
    ),
    filePath: 'components/demos/card-demos.tsx',
    exportName: 'CardLoadingDemo',
    glassCompare: true,
    mobileHeight: 440,
    tabletHeight: 380,
  },
  'badge-liquid-hero': {
    title: '全部语义变体',
    component: dynamic(() =>
      import('@/components/demos/badge-demos').then((m) => m.BadgeLiquidHeroDemo)
    ),
    filePath: 'components/demos/badge-demos.tsx',
    exportName: 'BadgeLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/badge',
    mobileHeight: 220,
    tabletHeight: 180,
  },
  'badge-sizes': {
    title: '尺寸阶梯',
    component: dynamic(() =>
      import('@/components/demos/badge-demos').then((m) => m.BadgeSizesDemo)
    ),
    filePath: 'components/demos/badge-demos.tsx',
    exportName: 'BadgeSizesDemo',
    glassCompare: true,
    mobileHeight: 180,
    tabletHeight: 160,
  },
  'glass-text-liquid-hero': {
    title: '锁屏时钟',
    component: dynamic(() =>
      import('@/components/demos/glass-text-demos').then((m) => m.GlassTextLiquidHeroDemo)
    ),
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/glass-text',
    mobileHeight: 300,
    tabletHeight: 340,
  },
  'glass-text-heading': {
    title: '标题',
    component: dynamic(() =>
      import('@/components/demos/glass-text-demos').then((m) => m.GlassTextHeadingDemo)
    ),
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextHeadingDemo',
    glassCompare: true,
    mobileHeight: 320,
    tabletHeight: 360,
  },
  'glass-text-sizes': {
    title: '字号与字重',
    component: dynamic(() =>
      import('@/components/demos/glass-text-demos').then((m) => m.GlassTextSizesDemo)
    ),
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextSizesDemo',
    glassCompare: true,
    mobileHeight: 400,
    tabletHeight: 400,
  },
  'glass-text-colors': {
    title: '染色',
    component: dynamic(() =>
      import('@/components/demos/glass-text-demos').then((m) => m.GlassTextColorsDemo)
    ),
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextColorsDemo',
    glassCompare: true,
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'glass-text-timer': {
    title: '动态内容',
    component: dynamic(() =>
      import('@/components/demos/glass-text-demos').then((m) => m.GlassTextTimerDemo)
    ),
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextTimerDemo',
    glassCompare: true,
    mobileHeight: 320,
    tabletHeight: 360,
  },
  'glass-text-on-card': {
    title: '在玻璃表面上',
    component: dynamic(() =>
      import('@/components/demos/glass-text-demos').then((m) => m.GlassTextOnCardDemo)
    ),
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextOnCardDemo',
    glassCompare: true,
    mobileHeight: 480,
    tabletHeight: 320,
  },
  'drawer-liquid-hero': {
    title: '液态玻璃手势抽屉',
    component: dynamic(() =>
      import('@/components/demos/drawer-demos').then((m) => m.DrawerLiquidHeroDemo)
    ),
    filePath: 'components/demos/drawer-demos.tsx',
    exportName: 'DrawerLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/drawer',
    mobileHeight: 540,
    tabletHeight: 460,
  },
  'drawer-pages': {
    title: '抽屉内分页（Pages）',
    component: dynamic(() =>
      import('@/components/demos/drawer-demos').then((m) => m.DrawerPagesDemo)
    ),
    filePath: 'components/demos/drawer-demos.tsx',
    exportName: 'DrawerPagesDemo',
    glassCompare: true,
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'drawer-directions': {
    title: '四向滑出抽屉',
    component: dynamic(() =>
      import('@/components/demos/drawer-demos').then((m) => m.DrawerDirectionsDemo)
    ),
    filePath: 'components/demos/drawer-demos.tsx',
    exportName: 'DrawerDirectionsDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 420,
  },
  'drawer-snap-points': {
    title: '多段吸附点（Snap Points）',
    component: dynamic(() =>
      import('@/components/demos/drawer-demos').then((m) => m.DrawerSnapPointsDemo)
    ),
    filePath: 'components/demos/drawer-demos.tsx',
    exportName: 'DrawerSnapPointsDemo',
    glassCompare: true,
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'sheet-liquid-hero': {
    title: '响应式液态检查器面板',
    component: dynamic(() =>
      import('@/components/demos/sheet-demos').then((m) => m.SheetLiquidHeroDemo)
    ),
    filePath: 'components/demos/sheet-demos.tsx',
    exportName: 'SheetLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/sheet',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'sheet-sides': {
    title: '四向弹出抽屉面板',
    component: dynamic(() =>
      import('@/components/demos/sheet-demos').then((m) => m.SheetSidesDemo)
    ),
    filePath: 'components/demos/sheet-demos.tsx',
    exportName: 'SheetSidesDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 420,
  },
  'sheet-inspector': {
    title: '文件详情检查器',
    component: dynamic(() =>
      import('@/components/demos/sheet-demos').then((m) => m.SheetInspectorDemo)
    ),
    filePath: 'components/demos/sheet-demos.tsx',
    exportName: 'SheetInspectorDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 440,
  },
  'toast-liquid-hero': {
    title: '液态玻璃通知横幅',
    component: dynamic(() =>
      import('@/components/demos/toast-demos').then((m) => m.ToastLiquidHeroDemo)
    ),
    filePath: 'components/demos/toast-demos.tsx',
    exportName: 'ToastLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/toast',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'toast-types': {
    title: '语义状态类型',
    component: dynamic(() =>
      import('@/components/demos/toast-demos').then((m) => m.ToastTypesDemo)
    ),
    filePath: 'components/demos/toast-demos.tsx',
    exportName: 'ToastTypesDemo',
    glassCompare: true,
    mobileHeight: 360,
    tabletHeight: 300,
  },
  'toast-action': {
    title: '带操作按钮的通知',
    component: dynamic(() =>
      import('@/components/demos/toast-demos').then((m) => m.ToastActionDemo)
    ),
    filePath: 'components/demos/toast-demos.tsx',
    exportName: 'ToastActionDemo',
    glassCompare: true,
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'tooltip-liquid-hero': {
    title: '工具栏快捷键提示',
    component: dynamic(() =>
      import('@/components/demos/tooltip-demos').then((m) => m.TooltipLiquidHeroDemo)
    ),
    filePath: 'components/demos/tooltip-demos.tsx',
    exportName: 'TooltipLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/tooltip',
    mobileHeight: 220,
    tabletHeight: 200,
  },
  'tooltip-placements': {
    title: '多方向锚定',
    component: dynamic(() =>
      import('@/components/demos/tooltip-demos').then((m) => m.TooltipPlacementsDemo)
    ),
    filePath: 'components/demos/tooltip-demos.tsx',
    exportName: 'TooltipPlacementsDemo',
    glassCompare: true,
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'tooltip-shortcut': {
    title: '方向箭头',
    component: dynamic(() =>
      import('@/components/demos/tooltip-demos').then((m) => m.TooltipShortcutDemo)
    ),
    filePath: 'components/demos/tooltip-demos.tsx',
    exportName: 'TooltipShortcutDemo',
    glassCompare: true,
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'hover-card-liquid-hero': {
    title: '液态玻璃悬浮预览卡片',
    component: dynamic(() =>
      import('@/components/demos/hover-card-demos').then((m) => m.HoverCardLiquidHeroDemo)
    ),
    filePath: 'components/demos/hover-card-demos.tsx',
    exportName: 'HoverCardLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/hover-card',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'hover-card-profile': {
    title: '行内协作者资料卡',
    component: dynamic(() =>
      import('@/components/demos/hover-card-demos').then((m) => m.HoverCardProfileDemo)
    ),
    filePath: 'components/demos/hover-card-demos.tsx',
    exportName: 'HoverCardProfileDemo',
    glassCompare: true,
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'hover-card-link-preview': {
    title: '侧向预览（Placement）',
    component: dynamic(() =>
      import('@/components/demos/hover-card-demos').then((m) => m.HoverCardLinkPreviewDemo)
    ),
    filePath: 'components/demos/hover-card-demos.tsx',
    exportName: 'HoverCardLinkPreviewDemo',
    glassCompare: true,
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'command-liquid-hero': {
    title: 'Spotlight 命令面板（⌘J）',
    component: dynamic(() =>
      import('@/components/demos/command-demos').then((m) => m.CommandLiquidHeroDemo)
    ),
    filePath: 'components/demos/command-demos.tsx',
    exportName: 'CommandLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/command',
    mobileHeight: 520,
    tabletHeight: 440,
  },
  'command-dialog': {
    title: '组合键快捷跳转（⇧⌘K）',
    component: dynamic(() =>
      import('@/components/demos/command-demos').then((m) => m.CommandDialogDemo)
    ),
    filePath: 'components/demos/command-demos.tsx',
    exportName: 'CommandDialogDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 440,
  },
  'command-in-drawer': {
    title: '抽屉中的 Command',
    component: dynamic(() =>
      import('@/components/demos/command-demos').then((m) => m.CommandInDrawerDemo)
    ),
    filePath: 'components/demos/command-demos.tsx',
    exportName: 'CommandInDrawerDemo',
    glassCompare: true,
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'command-async': {
    title: '异步远程搜索（Async Command）',
    component: dynamic(() =>
      import('@/components/demos/command-demos').then((m) => m.CommandAsyncDemo)
    ),
    filePath: 'components/demos/command-demos.tsx',
    exportName: 'CommandAsyncDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 440,
  },
  'combobox-liquid-hero': {
    title: '单选可搜索下拉框',
    component: dynamic(() =>
      import('@/components/demos/combobox-demos').then((m) => m.ComboboxLiquidHeroDemo)
    ),
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/combobox',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'combobox-multiple': {
    title: '多选胶囊标签（Multiple Chips）',
    component: dynamic(() =>
      import('@/components/demos/combobox-demos').then((m) => m.ComboboxMultipleDemo)
    ),
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxMultipleDemo',
    glassCompare: true,
    mobileHeight: 440,
    tabletHeight: 380,
  },
  'combobox-grouped': {
    title: '分组搜索（Grouped）',
    component: dynamic(() =>
      import('@/components/demos/combobox-demos').then((m) => m.ComboboxGroupedDemo)
    ),
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxGroupedDemo',
    glassCompare: true,
    mobileHeight: 440,
    tabletHeight: 380,
  },
  'combobox-in-drawer': {
    title: '抽屉中的 Combobox',
    component: dynamic(() =>
      import('@/components/demos/combobox-demos').then((m) => m.ComboboxInDrawerDemo)
    ),
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxInDrawerDemo',
    glassCompare: true,
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'combobox-async': {
    title: '异步远程搜索与回显（Async Combobox）',
    component: dynamic(() =>
      import('@/components/demos/combobox-demos').then((m) => m.ComboboxAsyncDemo)
    ),
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxAsyncDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 460,
  },
  'menubar-liquid-hero': {
    title: '液态玻璃菜单栏（macOS 27 ↔ iOS 27）',
    component: dynamic(() =>
      import('@/components/demos/menubar-demos').then((m) => m.MenubarLiquidHeroDemo)
    ),
    filePath: 'components/demos/menubar-demos.tsx',
    exportName: 'MenubarLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/menubar',
    mobileHeight: 540,
    tabletHeight: 420,
  },
  'menubar-compact': {
    title: '文本格式菜单栏',
    component: dynamic(() =>
      import('@/components/demos/menubar-demos').then((m) => m.MenubarCompactDemo)
    ),
    filePath: 'components/demos/menubar-demos.tsx',
    exportName: 'MenubarCompactDemo',
    glassCompare: true,
    mobileHeight: 480,
    tabletHeight: 380,
  },
  'navigation-menu-liquid-hero': {
    title: '悬浮液态玻璃导航栏',
    component: dynamic(() =>
      import('@/components/demos/navigation-menu-demos').then((m) => m.NavigationMenuLiquidHeroDemo)
    ),
    filePath: 'components/demos/navigation-menu-demos.tsx',
    exportName: 'NavigationMenuLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/navigation-menu',
    mobileHeight: 540,
    tabletHeight: 440,
  },
  'navigation-menu-compact': {
    title: '激活态高亮',
    component: dynamic(() =>
      import('@/components/demos/navigation-menu-demos').then((m) => m.NavigationMenuCompactDemo)
    ),
    filePath: 'components/demos/navigation-menu-demos.tsx',
    exportName: 'NavigationMenuCompactDemo',
    glassCompare: true,
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'calendar-liquid-hero': {
    title: '液态玻璃单选日历',
    component: dynamic(() =>
      import('@/components/demos/calendar-demos').then((m) => m.CalendarLiquidHeroDemo)
    ),
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/calendar',
    mobileHeight: 460,
    tabletHeight: 400,
  },
  'calendar-range': {
    title: '双月行程区间选择（Range）',
    component: dynamic(() =>
      import('@/components/demos/calendar-demos').then((m) => m.CalendarRangeDemo)
    ),
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarRangeDemo',
    glassCompare: true,
    mobileHeight: 480,
    tabletHeight: 420,
  },
  'calendar-dropdown': {
    title: '年月下拉快速跳转（Dropdown）',
    component: dynamic(() =>
      import('@/components/demos/calendar-demos').then((m) => m.CalendarDropdownDemo)
    ),
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarDropdownDemo',
    glassCompare: true,
    mobileHeight: 440,
    tabletHeight: 380,
  },
  'calendar-date-picker': {
    title: '响应式 Date Picker（Popover ↔ Drawer）',
    component: dynamic(() =>
      import('@/components/demos/calendar-demos').then((m) => m.CalendarDatePickerDemo)
    ),
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarDatePickerDemo',
    glassCompare: true,
    mobileHeight: 540,
    tabletHeight: 440,
  },
  'calendar-in-drawer': {
    title: '抽屉中的日历与长列表',
    component: dynamic(() =>
      import('@/components/demos/calendar-demos').then((m) => m.CalendarInDrawerDemo)
    ),
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarInDrawerDemo',
    glassCompare: true,
    mobileHeight: 720,
    tabletHeight: 640,
  },
  'app-bar-liquid-hero': {
    title: '双端站点导航（桌面顶栏 / 手机标签栏）',
    component: dynamic(() =>
      import('@/components/demos/app-bar-demos').then((m) => m.AppBarLiquidHeroDemo)
    ),
    filePath: 'components/demos/app-bar-demos.tsx',
    exportName: 'AppBarLiquidHeroDemo',
    glassCompare: true,
    fullBleed: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/app-bar',
    mobileHeight: 720,
    tabletHeight: 560,
  },
  'app-bar-accessory': {
    title: '文档页：课程目录与本页导航（窄屏移到导航栏）',
    component: dynamic(() =>
      import('@/components/demos/app-bar-demos').then((m) => m.AppBarAccessoryDemo)
    ),
    filePath: 'components/demos/app-bar-demos.tsx',
    exportName: 'AppBarAccessoryDemo',
    glassCompare: true,
    fullBleed: true,
    mobileHeight: 720,
    tabletHeight: 560,
  },
  'app-bar-slots': {
    title: '导航栏左 / 中 / 右三个位置',
    component: dynamic(() =>
      import('@/components/demos/app-bar-demos').then((m) => m.AppBarSlotsDemo)
    ),
    filePath: 'components/demos/app-bar-demos.tsx',
    exportName: 'AppBarSlotsDemo',
    glassCompare: true,
    fullBleed: true,
    mobileHeight: 720,
    tabletHeight: 560,
  },
  'sidebar-liquid-hero': {
    title: 'macOS 27 悬浮液态玻璃侧边栏（Floating）',
    component: dynamic(() =>
      import('@/components/demos/sidebar-demos').then((m) => m.SidebarLiquidHeroDemo)
    ),
    filePath: 'components/demos/sidebar-demos.tsx',
    exportName: 'SidebarLiquidHeroDemo',
    glassCompare: true,
    fullBleed: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/sidebar',
    mobileHeight: 520,
    tabletHeight: 480,
  },
  'sidebar-inset': {
    title: '内嵌分栏工作台（Inset）',
    component: dynamic(() =>
      import('@/components/demos/sidebar-demos').then((m) => m.SidebarInsetDemo)
    ),
    filePath: 'components/demos/sidebar-demos.tsx',
    exportName: 'SidebarInsetDemo',
    glassCompare: true,
    fullBleed: true,
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'sidebar-right': {
    title: '右侧属性检查器边栏（Side Right）',
    component: dynamic(() =>
      import('@/components/demos/sidebar-demos').then((m) => m.SidebarRightDemo)
    ),
    filePath: 'components/demos/sidebar-demos.tsx',
    exportName: 'SidebarRightDemo',
    glassCompare: true,
    fullBleed: true,
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'sidebar-double': {
    title: '左右双侧边栏（Side Double）',
    component: dynamic(() =>
      import('@/components/demos/sidebar-demos').then((m) => m.SidebarDoubleDemo)
    ),
    filePath: 'components/demos/sidebar-demos.tsx',
    exportName: 'SidebarDoubleDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    fullBleed: true,
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'docs-page-liquid-hero': {
    title: '文档页目录导航（PC 侧边栏 ↔ 移动折叠栏）',
    component: dynamic(() =>
      import('@/components/demos/docs-page-demos').then((m) => m.DocsPageLiquidHeroDemo)
    ),
    filePath: 'components/demos/docs-page-demos.tsx',
    exportName: 'DocsPageLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/docs-page',
    mobileHeight: 500,
    tabletHeight: 500,
  },
  'docs-page-loading': {
    title: '加载占位',
    component: dynamic(() =>
      import('@/components/demos/docs-page-demos').then((m) => m.DocsPageLoadingDemo)
    ),
    filePath: 'components/demos/docs-page-demos.tsx',
    exportName: 'DocsPageLoadingDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/docs-page',
    mobileHeight: 540,
    tabletHeight: 540,
  },
  'docs-page-chapter-split': {
    title: '搭配 ChapterSplit 的文档站布局',
    component: dynamic(() =>
      import('@/components/demos/docs-page-demos').then((m) => m.DocsPageChapterSplitDemo)
    ),
    filePath: 'components/demos/docs-page-demos.tsx',
    exportName: 'DocsPageChapterSplitDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/docs-page @liquid-glass/chapter-split',
    mobileHeight: 720,
    tabletHeight: 640,
  },
  'docs-page-clerk-style': {
    title: 'Clerk 折线导轨与步骤标记',
    component: dynamic(() =>
      import('@/components/demos/docs-page-demos').then((m) => m.DocsPageClerkStyleDemo)
    ),
    filePath: 'components/demos/docs-page-demos.tsx',
    exportName: 'DocsPageClerkStyleDemo',
    mobileHeight: 420,
    tabletHeight: 420,
  },
  'toggle-liquid-hero': {
    title: '液态玻璃工具栏切换按钮',
    component: dynamic(() =>
      import('@/components/demos/toggle-demos').then((m) => m.ToggleLiquidHeroDemo)
    ),
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/toggle',
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'toggle-variants': {
    title: '变体与尺寸',
    component: dynamic(() =>
      import('@/components/demos/toggle-demos').then((m) => m.ToggleVariantsDemo)
    ),
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleVariantsDemo',
    glassCompare: true,
    mobileHeight: 300,
    tabletHeight: 240,
  },
  'toggle-group-segmented': {
    title: '分段控制器（Segmented Control）',
    component: dynamic(() =>
      import('@/components/demos/toggle-demos').then((m) => m.ToggleGroupSegmentedDemo)
    ),
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleGroupSegmentedDemo',
    glassCompare: true,
    mobileHeight: 320,
    tabletHeight: 260,
  },
  'toggle-group-spacing': {
    title: '独立间距与纵向排列',
    component: dynamic(() =>
      import('@/components/demos/toggle-demos').then((m) => m.ToggleGroupSpacingDemo)
    ),
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleGroupSpacingDemo',
    glassCompare: true,
    mobileHeight: 380,
    tabletHeight: 320,
  },
  'toggle-over-glass': {
    title: 'Over-Glass 表面适配',
    component: dynamic(() =>
      import('@/components/demos/toggle-demos').then((m) => m.ToggleOverGlassDemo)
    ),
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleOverGlassDemo',
    glassCompare: true,
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'input-group-liquid-hero': {
    title: '液态玻璃搜索框与地址栏',
    component: dynamic(() =>
      import('@/components/demos/input-group-demos').then((m) => m.InputGroupLiquidHeroDemo)
    ),
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/input-group',
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'input-group-addons': {
    title: '前后缀附件',
    component: dynamic(() =>
      import('@/components/demos/input-group-demos').then((m) => m.InputGroupAddonsDemo)
    ),
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupAddonsDemo',
    glassCompare: true,
    mobileHeight: 380,
    tabletHeight: 320,
  },
  'input-group-textarea': {
    title: '多行输入与底部操作栏',
    component: dynamic(() =>
      import('@/components/demos/input-group-demos').then((m) => m.InputGroupTextareaDemo)
    ),
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupTextareaDemo',
    glassCompare: true,
    mobileHeight: 280,
    tabletHeight: 240,
  },
  'input-group-over-glass': {
    title: 'Over-Glass 表面适配',
    component: dynamic(() =>
      import('@/components/demos/input-group-demos').then((m) => m.InputGroupOverGlassDemo)
    ),
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupOverGlassDemo',
    glassCompare: true,
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'field-liquid-hero': {
    title: '表单字段组合',
    component: dynamic(() =>
      import('@/components/demos/field-demos').then((m) => m.FieldLiquidHeroDemo)
    ),
    filePath: 'components/demos/field-demos.tsx',
    exportName: 'FieldLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/field',
    mobileHeight: 720,
    tabletHeight: 640,
  },
  'field-choice-card': {
    title: '选项卡片（Choice Card）',
    component: dynamic(() =>
      import('@/components/demos/field-demos').then((m) => m.FieldChoiceCardDemo)
    ),
    filePath: 'components/demos/field-demos.tsx',
    exportName: 'FieldChoiceCardDemo',
    glassCompare: true,
    mobileHeight: 400,
    tabletHeight: 340,
  },
  'label-demo': {
    title: '表单标签',
    component: dynamic(() =>
      import('@/components/demos/field-demos').then((m) => m.LabelDemo)
    ),
    filePath: 'components/demos/field-demos.tsx',
    exportName: 'LabelDemo',
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'progress-liquid-hero': {
    title: '线性进度条',
    component: dynamic(() =>
      import('@/components/demos/feedback-demos').then((m) => m.ProgressLiquidHeroDemo)
    ),
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'ProgressLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/progress',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'spinner-demo': {
    title: '活动指示器',
    component: dynamic(() =>
      import('@/components/demos/feedback-demos').then((m) => m.SpinnerDemo)
    ),
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'SpinnerDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/spinner',
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'ellipsis-demo': {
    title: '文本省略',
    component: dynamic(() =>
      import('@/components/demos/ellipsis-demos').then((m) => m.EllipsisDemo)
    ),
    filePath: 'components/demos/ellipsis-demos.tsx',
    exportName: 'EllipsisDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/ellipsis',
    mobileHeight: 360,
    tabletHeight: 340,
  },
  'ellipsis-expandable': {
    title: '展开 / 收起',
    component: dynamic(() =>
      import('@/components/demos/ellipsis-demos').then((m) => m.EllipsisExpandableDemo)
    ),
    filePath: 'components/demos/ellipsis-demos.tsx',
    exportName: 'EllipsisExpandableDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/ellipsis',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'ellipsis-in-components': {
    title: '在组件中使用',
    component: dynamic(() =>
      import('@/components/demos/ellipsis-demos').then((m) => m.EllipsisInComponentsDemo)
    ),
    filePath: 'components/demos/ellipsis-demos.tsx',
    exportName: 'EllipsisInComponentsDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/ellipsis',
    mobileHeight: 760,
    tabletHeight: 720,
  },
  'skeleton-demo': {
    title: '占位骨架',
    component: dynamic(() =>
      import('@/components/demos/feedback-demos').then((m) => m.SkeletonDemo)
    ),
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'SkeletonDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/skeleton',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'skeleton-shimmer': {
    title: '流光占位',
    component: dynamic(() =>
      import('@/components/demos/feedback-demos').then((m) => m.SkeletonShimmerDemo)
    ),
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'SkeletonShimmerDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/skeleton',
    mobileHeight: 280,
    tabletHeight: 260,
  },
  'skeleton-text': {
    title: '文字占位',
    component: dynamic(() =>
      import('@/components/demos/feedback-demos').then((m) => m.SkeletonTextDemo)
    ),
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'SkeletonTextDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/skeleton',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'accordion-liquid-hero': {
    title: '液态玻璃折叠列表',
    component: dynamic(() =>
      import('@/components/demos/disclosure-demos').then((m) => m.AccordionLiquidHeroDemo)
    ),
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'AccordionLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/accordion',
    mobileHeight: 420,
    tabletHeight: 360,
  },
  'accordion-multiple': {
    title: '多项同时展开',
    component: dynamic(() =>
      import('@/components/demos/disclosure-demos').then((m) => m.AccordionMultipleDemo)
    ),
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'AccordionMultipleDemo',
    glassCompare: true,
    mobileHeight: 440,
    tabletHeight: 360,
  },
  'collapsible-demo': {
    title: '文件夹展开（Collapsible）',
    component: dynamic(() =>
      import('@/components/demos/disclosure-demos').then((m) => m.CollapsibleDemo)
    ),
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'CollapsibleDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/collapsible',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'avatar-demo': {
    title: '头像与头像组',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.AvatarDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'AvatarDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/avatar',
    mobileHeight: 200,
    tabletHeight: 180,
  },
  'alert-demo': {
    title: '行内提示',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.AlertDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'AlertDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/alert',
    mobileHeight: 320,
    tabletHeight: 260,
  },
  'breadcrumb-demo': {
    title: '路径导航',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.BreadcrumbDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'BreadcrumbDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/breadcrumb',
    mobileHeight: 180,
    tabletHeight: 160,
  },
  'pagination-demo': {
    title: '分页',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.PaginationDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'PaginationDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/pagination',
    mobileHeight: 180,
    tabletHeight: 160,
  },
  'data-table-demo': {
    title: '订单管理数据表',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTableDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/data-table',
    mobileHeight: 1220,
    tabletHeight: 1200,
  },
  'data-table-grouped-header': {
    title: '多表头',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTableGroupedHeaderDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableGroupedHeaderDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/data-table',
    mobileHeight: 900,
    tabletHeight: 560,
  },
  'data-table-tree': {
    title: '树形文件表',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTableTreeDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableTreeDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    mobileHeight: 900,
    tabletHeight: 820,
  },
  'data-table-tree-paginated': {
    title: '树形表分页',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTableTreePaginatedDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableTreePaginatedDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    mobileHeight: 900,
    tabletHeight: 620,
  },
  'data-table-load-more': {
    title: '子行分批加载',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTableLoadMoreDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableLoadMoreDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    mobileHeight: 900,
    tabletHeight: 660,
  },
  'data-table-row-detail': {
    title: '展开行详情',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTableRowDetailDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableRowDetailDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    mobileHeight: 900,
    tabletHeight: 620,
  },
  'data-table-custom-card': {
    title: '自定义卡片与加载占位',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTableCustomCardDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableCustomCardDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    mobileHeight: 720,
    tabletHeight: 520,
  },
  'data-table-virtualized': {
    title: '虚拟滚动（1 万行）',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTableVirtualizedDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableVirtualizedDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    mobileHeight: 680,
    tabletHeight: 660,
  },
  'data-table-sortable': {
    title: '行拖拽排序表格',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTableSortableDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableSortableDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    mobileHeight: 900,
    tabletHeight: 820,
  },
  'data-table-pinned': {
    title: '固定列表格',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTablePinnedDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTablePinnedDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/data-table',
    mobileHeight: 560,
    tabletHeight: 540,
  },
  'data-table-resizable': {
    title: '可调列宽表格',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTableResizableDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableResizableDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/data-table',
    mobileHeight: 520,
    tabletHeight: 500,
  },
  'data-table-filters': {
    title: '多类型筛选表格',
    component: dynamic(() =>
      import('@/components/demos/data-table-demos').then((m) => m.DataTableFiltersDemo)
    ),
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableFiltersDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/data-table',
    mobileHeight: 620,
    tabletHeight: 560,
  },
  'table-demo': {
    title: '文件列表表格',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.TableDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'TableDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/table',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'table-loading': {
    title: '加载占位',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.TableLoadingDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'TableLoadingDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/table',
    mobileHeight: 760,
    tabletHeight: 420,
  },
  'table-tree': {
    title: '树形表格',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.TableTreeDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'TableTreeDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/table',
    mobileHeight: 760,
    tabletHeight: 560,
  },
  'table-grouped-header': {
    title: '多表头',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.TableGroupedHeaderDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'TableGroupedHeaderDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/table',
    mobileHeight: 760,
    tabletHeight: 620,
  },
  'back-to-top-demo': {
    title: '返回顶部',
    component: dynamic(() =>
      import('@/components/demos/back-to-top-demos').then((m) => m.BackToTopDemo)
    ),
    filePath: 'components/demos/back-to-top-demos.tsx',
    exportName: 'BackToTopDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/back-to-top',
    mobileHeight: 480,
    tabletHeight: 480,
  },
  'back-to-top-custom-trigger': {
    title: '自定义触发器',
    component: dynamic(() =>
      import('@/components/demos/back-to-top-demos').then((m) => m.BackToTopCustomTriggerDemo)
    ),
    filePath: 'components/demos/back-to-top-demos.tsx',
    exportName: 'BackToTopCustomTriggerDemo',
    glassCompare: true,
    mobileHeight: 480,
    tabletHeight: 480,
  },
  'scroll-area-demo': {
    title: '悬浮滚动条',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.ScrollAreaDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ScrollAreaDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/scroll-area',
    mobileHeight: 340,
    tabletHeight: 320,
  },
  'separator-demo': {
    title: '分隔线',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.SeparatorDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'SeparatorDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/separator',
    mobileHeight: 220,
    tabletHeight: 200,
  },
  'item-demo': {
    title: '列表单元格',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.ItemDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ItemDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/item',
    mobileHeight: 280,
    tabletHeight: 240,
  },
  'item-loading': {
    title: '加载占位',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.ItemLoadingDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ItemLoadingDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/item',
    mobileHeight: 420,
    tabletHeight: 360,
  },
  'empty-demo': {
    title: '空状态',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.EmptyDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'EmptyDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/empty',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'input-otp-demo': {
    title: '验证码输入',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.InputOTPDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'InputOTPDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/input-otp',
    mobileHeight: 220,
    tabletHeight: 200,
  },
  'button-group-demo': {
    title: '按钮组',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.ButtonGroupDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ButtonGroupDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/button-group',
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'button-group-glass': {
    title: '共享玻璃胶囊（工具栏按钮组）',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.ButtonGroupGlassDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ButtonGroupGlassDemo',
    glassCompare: true,
    mobileHeight: 200,
    tabletHeight: 180,
  },
  'icon-dock-demo': {
    title: '图标坞（悬停展开详情）',
    component: dynamic(() =>
      import('@/components/demos/icon-dock-demos').then((m) => m.IconDockDemo)
    ),
    filePath: 'components/demos/icon-dock-demos.tsx',
    exportName: 'IconDockDemo',
    glassCompare: true,
    glassCompareLayout: 'stack',
    installCommand: 'npx shadcn@latest add @liquid-glass/icon-dock',
    mobileHeight: 380,
    tabletHeight: 380,
  },
  'icon-dock-vertical': {
    title: '纵向排列',
    component: dynamic(() =>
      import('@/components/demos/icon-dock-demos').then((m) => m.IconDockVerticalDemo)
    ),
    filePath: 'components/demos/icon-dock-demos.tsx',
    exportName: 'IconDockVerticalDemo',
    glassCompare: true,
    mobileHeight: 360,
    tabletHeight: 360,
  },
  'kbd-demo': {
    title: '快捷键',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.KbdDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'KbdDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/kbd',
    mobileHeight: 200,
    tabletHeight: 180,
  },
  'carousel-demo': {
    title: '轮播',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.CarouselDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'CarouselDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/carousel',
    mobileHeight: 400,
    tabletHeight: 420,
  },
  'resizable-demo': {
    title: '可调整分栏',
    component: dynamic(() =>
      import('@/components/demos/display-demos').then((m) => m.ResizableDemo)
    ),
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ResizableDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/resizable',
    mobileHeight: 320,
    tabletHeight: 300,
  },
  'accordion-plain': {
    title: '嵌套在玻璃卡片中',
    component: dynamic(() =>
      import('@/components/demos/disclosure-demos').then((m) => m.AccordionPlainDemo)
    ),
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'AccordionPlainDemo',
    glassCompare: true,
    mobileHeight: 620,
    tabletHeight: 560,
  },
  'bubble-demo': {
    title: '消息气泡',
    component: dynamic(() =>
      import('@/components/demos/chat-demos').then((m) => m.BubbleDemo)
    ),
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'BubbleDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/bubble',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'bubble-variants': {
    title: '全部气泡变体',
    component: dynamic(() =>
      import('@/components/demos/chat-demos').then((m) => m.BubbleVariantsDemo)
    ),
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'BubbleVariantsDemo',
    glassCompare: true,
    mobileHeight: 560,
    tabletHeight: 500,
  },
  'bubble-glass': {
    title: '液态玻璃气泡',
    component: dynamic(() =>
      import('@/components/demos/chat-demos').then((m) => m.BubbleGlassDemo)
    ),
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'BubbleGlassDemo',
    glassCompare: true,
    mobileHeight: 380,
    tabletHeight: 340,
  },
  'message-demo': {
    title: '群聊消息',
    component: dynamic(() =>
      import('@/components/demos/chat-demos').then((m) => m.MessageDemo)
    ),
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'MessageDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/message',
    mobileHeight: 480,
    tabletHeight: 420,
  },
  'attachment-demo': {
    title: '附件状态',
    component: dynamic(() =>
      import('@/components/demos/chat-demos').then((m) => m.AttachmentDemo)
    ),
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'AttachmentDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/attachment',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'attachment-gallery': {
    title: '图片附件、尺寸与实体样式',
    component: dynamic(() =>
      import('@/components/demos/chat-demos').then((m) => m.AttachmentGalleryDemo)
    ),
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'AttachmentGalleryDemo',
    glassCompare: true,
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'attachment-composer': {
    title: '消息输入框中的附件',
    component: dynamic(() =>
      import('@/components/demos/chat-demos').then((m) => m.AttachmentComposerDemo)
    ),
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'AttachmentComposerDemo',
    glassCompare: true,
    mobileHeight: 260,
    tabletHeight: 240,
  },
  'message-scroller-demo': {
    title: '可滚动对话与回到底部',
    component: dynamic(() =>
      import('@/components/demos/chat-demos').then((m) => m.MessageScrollerDemo)
    ),
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'MessageScrollerDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/message-scroller',
    mobileHeight: 520,
    tabletHeight: 480,
  },
  'code-block-demo': {
    title: '代码块',
    component: dynamic(() =>
      import('@/components/demos/developer-demos').then((m) => m.CodeBlockDemo)
    ),
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'CodeBlockDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/code-block',
    mobileHeight: 400,
    tabletHeight: 360,
  },
  'code-block-diff': {
    title: '差异行、终端与错误',
    component: dynamic(() =>
      import('@/components/demos/developer-demos').then((m) => m.CodeBlockDiffDemo)
    ),
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'CodeBlockDiffDemo',
    glassCompare: true,
    mobileHeight: 520,
    tabletHeight: 460,
  },
  'marker-demo': {
    title: '时间与事件标记',
    component: dynamic(() =>
      import('@/components/demos/developer-demos').then((m) => m.MarkerDemo)
    ),
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'MarkerDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/marker',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'trace-demo': {
    title: '执行步骤追踪',
    component: dynamic(() =>
      import('@/components/demos/developer-demos').then((m) => m.TraceDemo)
    ),
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'TraceDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/trace',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'questionnaire-demo': {
    title: '分步问卷',
    component: dynamic(() =>
      import('@/components/demos/questionnaire-demos').then((m) => m.QuestionnaireDemo)
    ),
    filePath: 'components/demos/questionnaire-demos.tsx',
    exportName: 'QuestionnaireDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/questionnaire',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'questionnaire-card': {
    title: '玻璃卡片中的问卷',
    component: dynamic(() =>
      import('@/components/demos/questionnaire-demos').then((m) => m.QuestionnaireCardDemo)
    ),
    filePath: 'components/demos/questionnaire-demos.tsx',
    exportName: 'QuestionnaireCardDemo',
    glassCompare: true,
    mobileHeight: 680,
    tabletHeight: 580,
  },
  'chart-bar-demo': {
    title: '柱状图',
    component: dynamic(() =>
      import('@/components/demos/chart-demos').then((m) => m.ChartBarDemo)
    ),
    filePath: 'components/demos/chart-demos.tsx',
    exportName: 'ChartBarDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/chart',
    mobileHeight: 440,
    tabletHeight: 400,
  },
  'chart-loading': {
    title: '加载占位',
    component: dynamic(() =>
      import('@/components/demos/chart-demos').then((m) => m.ChartLoadingDemo)
    ),
    filePath: 'components/demos/chart-demos.tsx',
    exportName: 'ChartLoadingDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/chart',
    mobileHeight: 440,
    tabletHeight: 400,
  },
  'chart-area-demo': {
    title: '面积图',
    component: dynamic(() =>
      import('@/components/demos/chart-demos').then((m) => m.ChartAreaDemo)
    ),
    filePath: 'components/demos/chart-demos.tsx',
    exportName: 'ChartAreaDemo',
    glassCompare: true,
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'chart-donut-demo': {
    title: '环形图',
    component: dynamic(() =>
      import('@/components/demos/chart-demos').then((m) => m.ChartDonutDemo)
    ),
    filePath: 'components/demos/chart-demos.tsx',
    exportName: 'ChartDonutDemo',
    glassCompare: true,
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'aspect-ratio-demo': {
    title: '固定宽高比',
    component: dynamic(() =>
      import('@/components/demos/utility-demos').then((m) => m.AspectRatioDemo)
    ),
    filePath: 'components/demos/utility-demos.tsx',
    exportName: 'AspectRatioDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/aspect-ratio',
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'direction-demo': {
    title: '从左到右 / 从右到左',
    component: dynamic(() =>
      import('@/components/demos/utility-demos').then((m) => m.DirectionDemo)
    ),
    filePath: 'components/demos/utility-demos.tsx',
    exportName: 'DirectionDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/direction',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'upload-liquid-hero': {
    title: '液态玻璃拖拽上传',
    component: dynamic(() =>
      import('@/components/demos/upload-demos').then((m) => m.UploadLiquidHeroDemo)
    ),
    filePath: 'components/demos/upload-demos.tsx',
    exportName: 'UploadLiquidHeroDemo',
    glassCompare: true,
    installCommand: 'npx shadcn@latest add @liquid-glass/upload',
    mobileHeight: 460,
    tabletHeight: 400,
  },
  'upload-custom-trigger': {
    title: '自定义触发器样式',
    component: dynamic(() =>
      import('@/components/demos/upload-demos').then((m) => m.UploadCustomTriggerDemo)
    ),
    filePath: 'components/demos/upload-demos.tsx',
    exportName: 'UploadCustomTriggerDemo',
    glassCompare: true,
    mobileHeight: 540,
    tabletHeight: 460,
  },
  'upload-compact': {
    title: '紧凑模式与卡片内嵌（Over-Glass）',
    component: dynamic(() =>
      import('@/components/demos/upload-demos').then((m) => m.UploadCompactDemo)
    ),
    filePath: 'components/demos/upload-demos.tsx',
    exportName: 'UploadCompactDemo',
    glassCompare: true,
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'upload-gallery': {
    title: '图片画廊预览',
    component: dynamic(() =>
      import('@/components/demos/upload-demos').then((m) => m.UploadGalleryDemo)
    ),
    filePath: 'components/demos/upload-demos.tsx',
    exportName: 'UploadGalleryDemo',
    glassCompare: true,
    mobileHeight: 420,
    tabletHeight: 360,
  },
} as const satisfies Record<string, DemoRegistryEntry>;

export type DemoName = keyof typeof DEMO_REGISTRY;

export const DEMO_NAMES = Object.keys(DEMO_REGISTRY) as DemoName[];

export function isDemoName(value: string): value is DemoName {
  return Object.prototype.hasOwnProperty.call(DEMO_REGISTRY, value);
}
