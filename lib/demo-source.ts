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
    title: 'Orders Data Table',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/data-table',
    mobileHeight: 1220,
    tabletHeight: 1200,
  },
  'data-table-grouped-header': {
    title: 'Grouped Header Data Table',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableGroupedHeaderDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/data-table',
    mobileHeight: 900,
    tabletHeight: 560,
  },
  'data-table-tree': {
    title: 'Tree File Table',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableTreeDemo',
    mobileHeight: 900,
    tabletHeight: 820,
  },
  'data-table-tree-paginated': {
    title: 'Paginated Tree Table',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableTreePaginatedDemo',
    mobileHeight: 900,
    tabletHeight: 620,
  },
  'data-table-load-more': {
    title: 'Load Sub-rows in Batches',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableLoadMoreDemo',
    mobileHeight: 900,
    tabletHeight: 660,
  },
  'data-table-row-detail': {
    title: 'Expandable Row Details',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableRowDetailDemo',
    mobileHeight: 900,
    tabletHeight: 620,
  },
  'data-table-custom-card': {
    title: 'Custom Cards and Placeholders',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableCustomCardDemo',
    mobileHeight: 720,
    tabletHeight: 520,
  },
  'data-table-virtualized': {
    title: 'Virtualized Data Table (10,000 rows)',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableVirtualizedDemo',
    mobileHeight: 680,
    tabletHeight: 660,
  },
  'data-table-sortable': {
    title: 'Sortable Rows Data Table',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableSortableDemo',
    mobileHeight: 900,
    tabletHeight: 820,
  },
  'data-table-pinned': {
    title: 'Pinned Columns Data Table',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTablePinnedDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/data-table',
    mobileHeight: 560,
    tabletHeight: 540,
  },
  'data-table-resizable': {
    title: 'Resizable Columns Data Table',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableResizableDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/data-table',
    mobileHeight: 520,
    tabletHeight: 500,
  },
  'data-table-filters': {
    title: 'Multi-type Filters Data Table',
    filePath: 'components/demos/data-table-demos.tsx',
    exportName: 'DataTableFiltersDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/data-table',
    mobileHeight: 620,
    tabletHeight: 560,
  },
  'button-liquid-hero': {
    title: 'Liquid Glass Button',
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/button',
    mobileHeight: 420,
    tabletHeight: 340,
  },
  'button-all-variants': {
    title: 'All Variants',
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonAllVariantsDemo',
    mobileHeight: 540,
    tabletHeight: 380,
  },
  'button-sizes': {
    title: 'Sizes',
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonSizesDemo',
    mobileHeight: 480,
    tabletHeight: 380,
  },
  'button-loading': {
    title: 'Loading',
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonLoadingDemo',
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'button-over-glass': {
    title: 'Over-Glass Surface',
    filePath: 'components/demos/button-demos.tsx',
    exportName: 'ButtonOverGlassDemo',
    mobileHeight: 380,
    tabletHeight: 320,
  },
  'tabs-liquid-hero': {
    title: 'Floating Liquid Glass Tabs',
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/tabs',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'tabs-floating-tab-bar': {
    title: 'Floating Tab Bar',
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsFloatingTabBarDemo',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'tabs-segmented': {
    title: 'Segmented Control',
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsSegmentedDemo',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'tabs-scrollable': {
    title: 'Scrolling Tabs',
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsScrollableDemo',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'tabs-line': {
    title: 'Line Tabs',
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsLineDemo',
    mobileHeight: 420,
    tabletHeight: 360,
  },
  'tabs-vertical': {
    title: 'Vertical Glass Tabs',
    filePath: 'components/demos/tabs-demos.tsx',
    exportName: 'TabsVerticalDemo',
    mobileHeight: 480,
    tabletHeight: 380,
  },
  'tree-liquid-hero': {
    title: 'File Tree',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/tree',
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-mobile-outline': {
    title: 'All Levels in One List',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeMobileOutlineDemo',
    mobileHeight: 680,
    tabletHeight: 520,
  },
  'tree-checkable': {
    title: 'Checkable Tree',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeCheckableDemo',
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-sortable': {
    title: 'Sortable Tree',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeSortableDemo',
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-actions': {
    title: 'Row Actions',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeActionsDemo',
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-lazy': {
    title: 'Lazy Loading Tree',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeLazyDemo',
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'tree-loading': {
    title: 'Loading Placeholder',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeLoadingDemo',
    mobileHeight: 640,
    tabletHeight: 520,
  },
  'tree-select': {
    title: 'TreeSelect',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeSelectDemo',
    mobileHeight: 720,
    tabletHeight: 620,
  },
  'tree-select-in-drawer': {
    title: 'Tree Select in a Drawer',
    filePath: 'components/demos/tree-demos.tsx',
    exportName: 'TreeSelectInDrawerDemo',
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'color-picker-liquid-hero': {
    title: 'Color Input (Swatch + Hex)',
    filePath: 'components/demos/color-picker-demos.tsx',
    exportName: 'ColorPickerLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/color-picker',
    mobileHeight: 640,
    tabletHeight: 460,
  },
  'color-picker-panel': {
    title: 'Inline Color Picker Panel',
    filePath: 'components/demos/color-picker-demos.tsx',
    exportName: 'ColorPickerPanelDemo',
    mobileHeight: 620,
    tabletHeight: 520,
  },
  'color-picker-states': {
    title: 'Sizes, Presets & States',
    filePath: 'components/demos/color-picker-demos.tsx',
    exportName: 'ColorPickerStatesDemo',
    mobileHeight: 600,
    tabletHeight: 480,
  },
  'color-picker-in-drawer': {
    title: 'Color Picker in a Drawer',
    filePath: 'components/demos/color-picker-demos.tsx',
    exportName: 'ColorPickerInDrawerDemo',
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'filter-panel-demo': {
    title: 'Order Filter Panel',
    filePath: 'components/demos/filter-panel-demos.tsx',
    exportName: 'FilterPanelDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/filter-panel',
    mobileHeight: 760,
    tabletHeight: 520,
  },
  'filter-panel-types': {
    title: 'Filter Panel Row Types',
    filePath: 'components/demos/filter-panel-demos.tsx',
    exportName: 'FilterPanelTypesDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/filter-panel',
    mobileHeight: 760,
    tabletHeight: 620,
  },
  'chapter-split-demo': {
    title: 'Chapter List & Content',
    filePath: 'components/demos/chapter-split-demos.tsx',
    exportName: 'ChapterSplitDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/chapter-split',
    mobileHeight: 720,
    tabletHeight: 600,
  },
  'chapter-split-loading': {
    title: 'Loading List',
    filePath: 'components/demos/chapter-split-demos.tsx',
    exportName: 'ChapterSplitLoadingDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/chapter-split',
    mobileHeight: 680,
    tabletHeight: 560,
  },
  'chapter-split-tree': {
    title: 'Tree Navigation & Content',
    filePath: 'components/demos/chapter-split-demos.tsx',
    exportName: 'ChapterSplitTreeDemo',
    mobileHeight: 680,
    tabletHeight: 540,
  },
  'settings-split-demo': {
    title: 'System Settings Split View',
    filePath: 'components/demos/settings-split-demos.tsx',
    exportName: 'SettingsSplitDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/settings-split',
    mobileHeight: 720,
    tabletHeight: 520,
  },
  'vellum-editor-demo': {
    title: 'Rich Text Editor',
    filePath: 'components/demos/vellum-demos.tsx',
    exportName: 'VellumEditorDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/vellum',
    mobileHeight: 760,
    tabletHeight: 760,
  },
  'vellum-editor-limited': {
    title: 'Limited Blocks and Formats',
    filePath: 'components/demos/vellum-demos.tsx',
    exportName: 'VellumEditorLimitedDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/vellum',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'vellum-renderer-demo': {
    title: 'Read-Only Renderer',
    filePath: 'components/demos/vellum-demos.tsx',
    exportName: 'VellumRendererDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/vellum',
    mobileHeight: 900,
    tabletHeight: 900,
  },
  'vellum-renderer-collapsed': {
    title: 'Collapsed Reading View',
    filePath: 'components/demos/vellum-demos.tsx',
    exportName: 'VellumRendererCollapsedDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/vellum',
    mobileHeight: 640,
    tabletHeight: 640,
  },
  'file-preview-demo': {
    title: 'Inline File Preview',
    filePath: 'components/demos/file-preview-demos.tsx',
    exportName: 'FilePreviewDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/file-preview',
    mobileHeight: 720,
    tabletHeight: 720,
  },
  'preview-dialog-demo': {
    title: 'Dialog File Preview',
    filePath: 'components/demos/file-preview-demos.tsx',
    exportName: 'PreviewDialogDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/file-preview',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'icon-picker-liquid-hero': {
    title: 'Icon Picker',
    filePath: 'components/demos/icon-picker-demos.tsx',
    exportName: 'IconPickerLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/icon-picker',
    mobileHeight: 720,
    tabletHeight: 560,
  },
  'dynamic-icon': {
    title: 'Dynamic Icon by Name',
    filePath: 'components/demos/icon-picker-demos.tsx',
    exportName: 'DynamicIconDemo',
    mobileHeight: 420,
    tabletHeight: 300,
  },
  'icon-picker-in-drawer': {
    title: 'Icon Picker in a Drawer',
    filePath: 'components/demos/icon-picker-demos.tsx',
    exportName: 'IconPickerInDrawerDemo',
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'select-liquid-hero': {
    title: 'Responsive Select (Dropdown / Drawer)',
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/select',
    mobileHeight: 560,
    tabletHeight: 420,
  },
  'select-variants': {
    title: 'Trigger Styles & Sizes',
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectVariantsDemo',
    mobileHeight: 560,
    tabletHeight: 420,
  },
  'select-grouped': {
    title: 'Groups & Separators',
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectGroupedDemo',
    mobileHeight: 600,
    tabletHeight: 460,
  },
  'select-controlled': {
    title: 'Controlled State',
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectControlledDemo',
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'select-loading': {
    title: 'Loading Options',
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectLoadingDemo',
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'select-in-drawer': {
    title: 'Select in a Drawer',
    filePath: 'components/demos/select-demos.tsx',
    exportName: 'SelectInDrawerDemo',
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'liquid-glass-settings': {
    title: 'Liquid Glass Opacity (Clear ↔ Tinted)',
    filePath: 'components/demos/liquid-glass-demos.tsx',
    exportName: 'LiquidGlassSettingsDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/liquid-glass-provider',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'liquid-glass-config': {
    title: 'Global Settings & Per-Component Overrides',
    filePath: 'components/demos/liquid-glass-demos.tsx',
    exportName: 'LiquidGlassConfigDemo',
    mobileHeight: 560,
    tabletHeight: 380,
  },
  'liquid-glass-scoped-compare': {
    title: 'Scoped Comparison (Clear vs Tinted)',
    filePath: 'components/demos/liquid-glass-demos.tsx',
    exportName: 'LiquidGlassScopedCompareDemo',
    mobileHeight: 520,
    tabletHeight: 380,
  },
  'switch-liquid-hero': {
    title: 'Liquid Glass Switch',
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/switch',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'switch-variants': {
    title: 'Color Variants & Labels',
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchVariantsDemo',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'switch-sizes': {
    title: 'Sizes & Disabled State',
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchSizesDemo',
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'switch-settings-panel': {
    title: 'System Settings Panel',
    filePath: 'components/demos/switch-demos.tsx',
    exportName: 'SwitchSettingsPanelDemo',
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'slider-liquid-hero': {
    title: 'Liquid Glass Slider',
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/slider',
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'slider-ticks': {
    title: 'macOS Ticks',
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderTicksDemo',
    mobileHeight: 280,
    tabletHeight: 240,
  },
  'slider-range': {
    title: 'Range Slider',
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderRangeDemo',
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'slider-control-center': {
    title: 'Control Center Glass Track',
    filePath: 'components/demos/slider-demos.tsx',
    exportName: 'SliderControlCenterDemo',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'dialog-liquid-hero': {
    title: 'Liquid Glass Dialog',
    filePath: 'components/demos/dialog-demos.tsx',
    exportName: 'DialogLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/dialog',
    mobileHeight: 540,
    tabletHeight: 420,
  },
  'dialog-share-sheet': {
    title: 'Share Settings Dialog',
    filePath: 'components/demos/dialog-demos.tsx',
    exportName: 'DialogShareSheetDemo',
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'dialog-scrollable': {
    title: 'Scrollable Dialog',
    filePath: 'components/demos/dialog-demos.tsx',
    exportName: 'DialogScrollableDemo',
    mobileHeight: 560,
    tabletHeight: 460,
  },
  'alert-dialog-liquid-hero': {
    title: 'Liquid Glass Alert Dialog',
    filePath: 'components/demos/alert-dialog-demos.tsx',
    exportName: 'AlertDialogLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/alert-dialog',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'alert-dialog-destructive': {
    title: 'Destructive Confirmation',
    filePath: 'components/demos/alert-dialog-demos.tsx',
    exportName: 'AlertDialogDestructiveDemo',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'alert-dialog-stacked': {
    title: 'Stacked Actions Alert',
    filePath: 'components/demos/alert-dialog-demos.tsx',
    exportName: 'AlertDialogStackedDemo',
    mobileHeight: 500,
    tabletHeight: 420,
  },
  'dropdown-menu-liquid-hero': {
    title: 'Liquid Glass Dropdown Menu',
    filePath: 'components/demos/dropdown-menu-demos.tsx',
    exportName: 'DropdownMenuLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/dropdown-menu',
    mobileHeight: 560,
    tabletHeight: 440,
  },
  'dropdown-menu-checkboxes': {
    title: 'Checkbox Items',
    filePath: 'components/demos/dropdown-menu-demos.tsx',
    exportName: 'DropdownMenuCheckboxesDemo',
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'dropdown-menu-radio-group': {
    title: 'Radio Group',
    filePath: 'components/demos/dropdown-menu-demos.tsx',
    exportName: 'DropdownMenuRadioGroupDemo',
    mobileHeight: 520,
    tabletHeight: 400,
  },
  'dropdown-menu-in-drawer': {
    title: 'Dropdown Menu in a Drawer',
    filePath: 'components/demos/dropdown-menu-demos.tsx',
    exportName: 'DropdownMenuInDrawerDemo',
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'context-menu-liquid-hero': {
    title: 'Liquid Glass Context Menu',
    filePath: 'components/demos/context-menu-demos.tsx',
    exportName: 'ContextMenuLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/context-menu',
    mobileHeight: 560,
    tabletHeight: 440,
  },
  'context-menu-view-options': {
    title: 'Canvas Options (Checkboxes & Radio)',
    filePath: 'components/demos/context-menu-demos.tsx',
    exportName: 'ContextMenuViewOptionsDemo',
    mobileHeight: 560,
    tabletHeight: 440,
  },
  'context-menu-in-drawer': {
    title: 'Context Menu in a Drawer',
    filePath: 'components/demos/context-menu-demos.tsx',
    exportName: 'ContextMenuInDrawerDemo',
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'popover-liquid-hero': {
    title: 'Liquid Glass Popover',
    filePath: 'components/demos/popover-demos.tsx',
    exportName: 'PopoverLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/popover',
    mobileHeight: 540,
    tabletHeight: 420,
  },
  'popover-alignment': {
    title: 'Placements',
    filePath: 'components/demos/popover-demos.tsx',
    exportName: 'PopoverAlignmentDemo',
    mobileHeight: 440,
    tabletHeight: 360,
  },
  'popover-quick-form': {
    title: 'Compact Form',
    filePath: 'components/demos/popover-demos.tsx',
    exportName: 'PopoverQuickFormDemo',
    mobileHeight: 520,
    tabletHeight: 420,
  },
  'popover-in-drawer': {
    title: 'Popover in a Drawer',
    filePath: 'components/demos/popover-demos.tsx',
    exportName: 'PopoverInDrawerDemo',
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'checkbox-liquid-hero': {
    title: 'Checkbox with Indeterminate State',
    filePath: 'components/demos/checkbox-demos.tsx',
    exportName: 'CheckboxLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/checkbox',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'checkbox-sizes': {
    title: 'Sizes & Disabled State',
    filePath: 'components/demos/checkbox-demos.tsx',
    exportName: 'CheckboxSizesDemo',
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'radio-group-liquid-hero': {
    title: 'Radio Group',
    filePath: 'components/demos/radio-group-demos.tsx',
    exportName: 'RadioGroupLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/radio-group',
    mobileHeight: 380,
    tabletHeight: 340,
  },
  'radio-group-sizes': {
    title: 'Sizes & Disabled State',
    filePath: 'components/demos/radio-group-demos.tsx',
    exportName: 'RadioGroupSizesDemo',
    mobileHeight: 300,
    tabletHeight: 240,
  },
  'input-liquid-hero': {
    title: 'Liquid Glass & Over-Glass Input',
    filePath: 'components/demos/input-demos.tsx',
    exportName: 'InputLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/input',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'input-sizes': {
    title: 'Sizes',
    filePath: 'components/demos/input-demos.tsx',
    exportName: 'InputSizesDemo',
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'input-states': {
    title: 'Validation, Disabled & Password',
    filePath: 'components/demos/input-demos.tsx',
    exportName: 'InputStatesDemo',
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'textarea-liquid-hero': {
    title: 'Quick Note Textarea',
    filePath: 'components/demos/textarea-demos.tsx',
    exportName: 'TextareaLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/textarea',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'textarea-states': {
    title: 'Sizes, Validation & Disabled',
    filePath: 'components/demos/textarea-demos.tsx',
    exportName: 'TextareaStatesDemo',
    mobileHeight: 380,
    tabletHeight: 340,
  },
  'card-liquid-hero': {
    title: 'Liquid Glass Card',
    filePath: 'components/demos/card-demos.tsx',
    exportName: 'CardLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/card',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'card-compact': {
    title: 'Compact Notification Card',
    filePath: 'components/demos/card-demos.tsx',
    exportName: 'CardCompactDemo',
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'card-loading': {
    title: 'Loading Placeholder',
    filePath: 'components/demos/card-demos.tsx',
    exportName: 'CardLoadingDemo',
    mobileHeight: 440,
    tabletHeight: 380,
  },
  'badge-liquid-hero': {
    title: 'Semantic Variants',
    filePath: 'components/demos/badge-demos.tsx',
    exportName: 'BadgeLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/badge',
    mobileHeight: 220,
    tabletHeight: 180,
  },
  'badge-sizes': {
    title: 'Sizes',
    filePath: 'components/demos/badge-demos.tsx',
    exportName: 'BadgeSizesDemo',
    mobileHeight: 180,
    tabletHeight: 160,
  },
  'glass-text-liquid-hero': {
    title: 'Lock Screen Clock',
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/glass-text',
    mobileHeight: 300,
    tabletHeight: 340,
  },
  'glass-text-heading': {
    title: 'Heading',
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextHeadingDemo',
    mobileHeight: 320,
    tabletHeight: 360,
  },
  'glass-text-sizes': {
    title: 'Sizes and Weights',
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextSizesDemo',
    mobileHeight: 400,
    tabletHeight: 400,
  },
  'glass-text-colors': {
    title: 'Colors',
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextColorsDemo',
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'glass-text-timer': {
    title: 'Live Content',
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextTimerDemo',
    mobileHeight: 320,
    tabletHeight: 360,
  },
  'glass-text-on-card': {
    title: 'On a Glass Surface',
    filePath: 'components/demos/glass-text-demos.tsx',
    exportName: 'GlassTextOnCardDemo',
    mobileHeight: 480,
    tabletHeight: 320,
  },
  'drawer-liquid-hero': {
    title: 'Liquid Glass Drawer',
    filePath: 'components/demos/drawer-demos.tsx',
    exportName: 'DrawerLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/drawer',
    mobileHeight: 540,
    tabletHeight: 460,
  },
  'drawer-pages': {
    title: 'Pages',
    filePath: 'components/demos/drawer-demos.tsx',
    exportName: 'DrawerPagesDemo',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'drawer-directions': {
    title: 'Swipe Directions',
    filePath: 'components/demos/drawer-demos.tsx',
    exportName: 'DrawerDirectionsDemo',
    mobileHeight: 520,
    tabletHeight: 420,
  },
  'drawer-snap-points': {
    title: 'Snap Points',
    filePath: 'components/demos/drawer-demos.tsx',
    exportName: 'DrawerSnapPointsDemo',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'sheet-liquid-hero': {
    title: 'Inspector Sheet',
    filePath: 'components/demos/sheet-demos.tsx',
    exportName: 'SheetLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/sheet',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'sheet-sides': {
    title: 'Sheet Sides',
    filePath: 'components/demos/sheet-demos.tsx',
    exportName: 'SheetSidesDemo',
    mobileHeight: 520,
    tabletHeight: 420,
  },
  'sheet-inspector': {
    title: 'File Inspector',
    filePath: 'components/demos/sheet-demos.tsx',
    exportName: 'SheetInspectorDemo',
    mobileHeight: 520,
    tabletHeight: 440,
  },
  'toast-liquid-hero': {
    title: 'Liquid Glass Toast',
    filePath: 'components/demos/toast-demos.tsx',
    exportName: 'ToastLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/toast',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'toast-types': {
    title: 'Semantic Toast Types',
    filePath: 'components/demos/toast-demos.tsx',
    exportName: 'ToastTypesDemo',
    mobileHeight: 360,
    tabletHeight: 300,
  },
  'toast-action': {
    title: 'Toast with Action',
    filePath: 'components/demos/toast-demos.tsx',
    exportName: 'ToastActionDemo',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'tooltip-liquid-hero': {
    title: 'Toolbar Shortcut Tooltips',
    filePath: 'components/demos/tooltip-demos.tsx',
    exportName: 'TooltipLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/tooltip',
    mobileHeight: 220,
    tabletHeight: 200,
  },
  'tooltip-placements': {
    title: 'Placements',
    filePath: 'components/demos/tooltip-demos.tsx',
    exportName: 'TooltipPlacementsDemo',
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'tooltip-shortcut': {
    title: 'Shortcuts & Arrow',
    filePath: 'components/demos/tooltip-demos.tsx',
    exportName: 'TooltipShortcutDemo',
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'hover-card-liquid-hero': {
    title: 'Liquid Glass Hover Card',
    filePath: 'components/demos/hover-card-demos.tsx',
    exportName: 'HoverCardLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/hover-card',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'hover-card-profile': {
    title: 'Inline Profile Card',
    filePath: 'components/demos/hover-card-demos.tsx',
    exportName: 'HoverCardProfileDemo',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'hover-card-link-preview': {
    title: 'Side Placement Preview',
    filePath: 'components/demos/hover-card-demos.tsx',
    exportName: 'HoverCardLinkPreviewDemo',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'command-liquid-hero': {
    title: 'Spotlight Command (⌘J)',
    filePath: 'components/demos/command-demos.tsx',
    exportName: 'CommandLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/command',
    mobileHeight: 520,
    tabletHeight: 440,
  },
  'command-dialog': {
    title: 'Quick Open (⇧⌘K)',
    filePath: 'components/demos/command-demos.tsx',
    exportName: 'CommandDialogDemo',
    mobileHeight: 520,
    tabletHeight: 440,
  },
  'command-in-drawer': {
    title: 'Command in a Drawer',
    filePath: 'components/demos/command-demos.tsx',
    exportName: 'CommandInDrawerDemo',
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'command-async': {
    title: 'Async Command Search',
    filePath: 'components/demos/command-demos.tsx',
    exportName: 'CommandAsyncDemo',
    mobileHeight: 520,
    tabletHeight: 440,
  },
  'combobox-liquid-hero': {
    title: 'Searchable Combobox',
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/combobox',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'combobox-multiple': {
    title: 'Multiple Chips',
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxMultipleDemo',
    mobileHeight: 440,
    tabletHeight: 380,
  },
  'combobox-grouped': {
    title: 'Grouped Search',
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxGroupedDemo',
    mobileHeight: 440,
    tabletHeight: 380,
  },
  'combobox-in-drawer': {
    title: 'Combobox in a Drawer',
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxInDrawerDemo',
    mobileHeight: 640,
    tabletHeight: 480,
  },
  'combobox-async': {
    title: 'Async Combobox Search & Fallback',
    filePath: 'components/demos/combobox-demos.tsx',
    exportName: 'ComboboxAsyncDemo',
    mobileHeight: 520,
    tabletHeight: 460,
  },
  'menubar-liquid-hero': {
    title: 'Liquid Glass Menubar',
    filePath: 'components/demos/menubar-demos.tsx',
    exportName: 'MenubarLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/menubar',
    mobileHeight: 540,
    tabletHeight: 420,
  },
  'menubar-compact': {
    title: 'Text Format Menubar',
    filePath: 'components/demos/menubar-demos.tsx',
    exportName: 'MenubarCompactDemo',
    mobileHeight: 480,
    tabletHeight: 380,
  },
  'navigation-menu-liquid-hero': {
    title: 'Floating Liquid Glass Navigation',
    filePath: 'components/demos/navigation-menu-demos.tsx',
    exportName: 'NavigationMenuLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/navigation-menu',
    mobileHeight: 540,
    tabletHeight: 440,
  },
  'navigation-menu-compact': {
    title: 'Active Highlight',
    filePath: 'components/demos/navigation-menu-demos.tsx',
    exportName: 'NavigationMenuCompactDemo',
    mobileHeight: 460,
    tabletHeight: 380,
  },
  'calendar-liquid-hero': {
    title: 'Single Date Calendar',
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/calendar',
    mobileHeight: 460,
    tabletHeight: 400,
  },
  'calendar-range': {
    title: 'Date Range Calendar',
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarRangeDemo',
    mobileHeight: 480,
    tabletHeight: 420,
  },
  'calendar-dropdown': {
    title: 'Month & Year Dropdown',
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarDropdownDemo',
    mobileHeight: 440,
    tabletHeight: 380,
  },
  'calendar-date-picker': {
    title: 'Responsive Date Picker',
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarDatePickerDemo',
    mobileHeight: 540,
    tabletHeight: 440,
  },
  'calendar-in-drawer': {
    title: 'Calendar & Long Lists in Drawers',
    filePath: 'components/demos/calendar-demos.tsx',
    exportName: 'CalendarInDrawerDemo',
    mobileHeight: 720,
    tabletHeight: 640,
  },
  'app-bar-liquid-hero': {
    title: 'Responsive Site Navigation',
    filePath: 'components/demos/app-bar-demos.tsx',
    exportName: 'AppBarLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/app-bar',
    mobileHeight: 720,
    tabletHeight: 560,
  },
  'app-bar-accessory': {
    title: 'Course and Table of Contents',
    filePath: 'components/demos/app-bar-demos.tsx',
    exportName: 'AppBarAccessoryDemo',
    mobileHeight: 720,
    tabletHeight: 560,
  },
  'app-bar-slots': {
    title: 'Start, Center and End',
    filePath: 'components/demos/app-bar-demos.tsx',
    exportName: 'AppBarSlotsDemo',
    mobileHeight: 720,
    tabletHeight: 560,
  },
  'sidebar-liquid-hero': {
    title: 'Floating Liquid Glass Sidebar',
    filePath: 'components/demos/sidebar-demos.tsx',
    exportName: 'SidebarLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/sidebar',
    mobileHeight: 520,
    tabletHeight: 480,
  },
  'sidebar-inset': {
    title: 'Inset Workspace Sidebar',
    filePath: 'components/demos/sidebar-demos.tsx',
    exportName: 'SidebarInsetDemo',
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'sidebar-right': {
    title: 'Right Inspector Sidebar',
    filePath: 'components/demos/sidebar-demos.tsx',
    exportName: 'SidebarRightDemo',
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'sidebar-double': {
    title: 'Left and Right Sidebars',
    filePath: 'components/demos/sidebar-demos.tsx',
    exportName: 'SidebarDoubleDemo',
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'docs-page-liquid-hero': {
    title: 'DocsPage (Desktop Sidebar ↔ Mobile Collapsible)',
    filePath: 'components/demos/docs-page-demos.tsx',
    exportName: 'DocsPageLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/docs-page',
    mobileHeight: 520,
    tabletHeight: 520,
  },
  'docs-page-loading': {
    title: 'Loading Placeholder',
    filePath: 'components/demos/docs-page-demos.tsx',
    exportName: 'DocsPageLoadingDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/docs-page',
    mobileHeight: 540,
    tabletHeight: 540,
  },
  'docs-page-chapter-split': {
    title: 'Docs Site Layout with ChapterSplit',
    filePath: 'components/demos/docs-page-demos.tsx',
    exportName: 'DocsPageChapterSplitDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/docs-page @liquid-glass/chapter-split',
    mobileHeight: 720,
    tabletHeight: 640,
  },
  'docs-page-clerk-style': {
    title: 'Clerk Rail & Step Markers',
    filePath: 'components/demos/docs-page-demos.tsx',
    exportName: 'DocsPageClerkStyleDemo',
    mobileHeight: 440,
    tabletHeight: 440,
  },
  'toggle-liquid-hero': {
    title: 'Toolbar Toggle Buttons',
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/toggle',
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'toggle-variants': {
    title: 'Variants & Sizes',
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleVariantsDemo',
    mobileHeight: 300,
    tabletHeight: 240,
  },
  'toggle-group-segmented': {
    title: 'Segmented Control',
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleGroupSegmentedDemo',
    mobileHeight: 320,
    tabletHeight: 260,
  },
  'toggle-group-spacing': {
    title: 'Spacing & Vertical Orientation',
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleGroupSpacingDemo',
    mobileHeight: 380,
    tabletHeight: 320,
  },
  'toggle-over-glass': {
    title: 'Over-Glass Surface',
    filePath: 'components/demos/toggle-demos.tsx',
    exportName: 'ToggleOverGlassDemo',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'input-group-liquid-hero': {
    title: 'Search & Address Bar',
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/input-group',
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'input-group-addons': {
    title: 'Prefix & Suffix Addons',
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupAddonsDemo',
    mobileHeight: 380,
    tabletHeight: 320,
  },
  'input-group-textarea': {
    title: 'Textarea with Footer Bar',
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupTextareaDemo',
    mobileHeight: 280,
    tabletHeight: 240,
  },
  'input-group-over-glass': {
    title: 'Over-Glass Surface',
    filePath: 'components/demos/input-group-demos.tsx',
    exportName: 'InputGroupOverGlassDemo',
    mobileHeight: 300,
    tabletHeight: 260,
  },
  'field-liquid-hero': {
    title: 'Form Field Composition',
    filePath: 'components/demos/field-demos.tsx',
    exportName: 'FieldLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/field',
    mobileHeight: 720,
    tabletHeight: 640,
  },
  'field-choice-card': {
    title: 'Choice Card',
    filePath: 'components/demos/field-demos.tsx',
    exportName: 'FieldChoiceCardDemo',
    mobileHeight: 400,
    tabletHeight: 340,
  },
  'label-demo': {
    title: 'Form Label',
    filePath: 'components/demos/field-demos.tsx',
    exportName: 'LabelDemo',
    mobileHeight: 260,
    tabletHeight: 220,
  },
  'progress-liquid-hero': {
    title: 'Linear Progress',
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'ProgressLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/progress',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'spinner-demo': {
    title: 'Activity Indicator',
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'SpinnerDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/spinner',
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'ellipsis-demo': {
    title: 'Text Ellipsis',
    filePath: 'components/demos/ellipsis-demos.tsx',
    exportName: 'EllipsisDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/ellipsis',
    mobileHeight: 360,
    tabletHeight: 340,
  },
  'ellipsis-expandable': {
    title: 'Expand / Collapse',
    filePath: 'components/demos/ellipsis-demos.tsx',
    exportName: 'EllipsisExpandableDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/ellipsis',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'ellipsis-in-components': {
    title: 'In Components',
    filePath: 'components/demos/ellipsis-demos.tsx',
    exportName: 'EllipsisInComponentsDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/ellipsis',
    mobileHeight: 760,
    tabletHeight: 720,
  },
  'skeleton-demo': {
    title: 'Skeleton Placeholder',
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'SkeletonDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/skeleton',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'skeleton-shimmer': {
    title: 'Shimmer Placeholder',
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'SkeletonShimmerDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/skeleton',
    mobileHeight: 280,
    tabletHeight: 260,
  },
  'skeleton-text': {
    title: 'Text Placeholder',
    filePath: 'components/demos/feedback-demos.tsx',
    exportName: 'SkeletonTextDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/skeleton',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'accordion-liquid-hero': {
    title: 'Liquid Glass Accordion',
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'AccordionLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/accordion',
    mobileHeight: 420,
    tabletHeight: 360,
  },
  'accordion-multiple': {
    title: 'Multiple Open Items',
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'AccordionMultipleDemo',
    mobileHeight: 440,
    tabletHeight: 360,
  },
  'collapsible-demo': {
    title: 'Collapsible Folders',
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'CollapsibleDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/collapsible',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'avatar-demo': {
    title: 'Avatar & Avatar Group',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'AvatarDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/avatar',
    mobileHeight: 200,
    tabletHeight: 180,
  },
  'alert-demo': {
    title: 'Inline Alert',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'AlertDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/alert',
    mobileHeight: 320,
    tabletHeight: 260,
  },
  'breadcrumb-demo': {
    title: 'Breadcrumb',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'BreadcrumbDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/breadcrumb',
    mobileHeight: 180,
    tabletHeight: 160,
  },
  'pagination-demo': {
    title: 'Pagination',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'PaginationDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/pagination',
    mobileHeight: 180,
    tabletHeight: 160,
  },
  'table-demo': {
    title: 'File List Table',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'TableDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/table',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'table-loading': {
    title: 'Loading Placeholder',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'TableLoadingDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/table',
    mobileHeight: 760,
    tabletHeight: 420,
  },
  'table-tree': {
    title: 'Tree Table',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'TableTreeDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/table',
    mobileHeight: 760,
    tabletHeight: 560,
  },
  'table-grouped-header': {
    title: 'Grouped Header Table',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'TableGroupedHeaderDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/table',
    mobileHeight: 760,
    tabletHeight: 620,
  },
  'back-to-top-demo': {
    title: 'Back to Top',
    filePath: 'components/demos/back-to-top-demos.tsx',
    exportName: 'BackToTopDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/back-to-top',
    mobileHeight: 480,
    tabletHeight: 480,
  },
  'back-to-top-custom-trigger': {
    title: 'Custom Trigger',
    filePath: 'components/demos/back-to-top-demos.tsx',
    exportName: 'BackToTopCustomTriggerDemo',
    mobileHeight: 480,
    tabletHeight: 480,
  },
  'scroll-area-demo': {
    title: 'Overlay Scrollbar',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ScrollAreaDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/scroll-area',
    mobileHeight: 340,
    tabletHeight: 320,
  },
  'separator-demo': {
    title: 'Separator',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'SeparatorDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/separator',
    mobileHeight: 220,
    tabletHeight: 200,
  },
  'item-demo': {
    title: 'List Item',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ItemDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/item',
    mobileHeight: 280,
    tabletHeight: 240,
  },
  'item-loading': {
    title: 'Loading Placeholder',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ItemLoadingDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/item',
    mobileHeight: 420,
    tabletHeight: 360,
  },
  'empty-demo': {
    title: 'Empty State',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'EmptyDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/empty',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'input-otp-demo': {
    title: 'Verification Code Input',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'InputOTPDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/input-otp',
    mobileHeight: 220,
    tabletHeight: 200,
  },
  'button-group-demo': {
    title: 'Button Group',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ButtonGroupDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/button-group',
    mobileHeight: 240,
    tabletHeight: 200,
  },
  'button-group-glass': {
    title: 'Shared Glass Capsule',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ButtonGroupGlassDemo',
    mobileHeight: 200,
    tabletHeight: 180,
  },
  'icon-dock-demo': {
    title: 'Icon Dock',
    filePath: 'components/demos/icon-dock-demos.tsx',
    exportName: 'IconDockDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/icon-dock',
    mobileHeight: 380,
    tabletHeight: 380,
  },
  'icon-dock-vertical': {
    title: 'Vertical',
    filePath: 'components/demos/icon-dock-demos.tsx',
    exportName: 'IconDockVerticalDemo',
    mobileHeight: 360,
    tabletHeight: 360,
  },
  'kbd-demo': {
    title: 'Keyboard Shortcuts',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'KbdDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/kbd',
    mobileHeight: 200,
    tabletHeight: 180,
  },
  'carousel-demo': {
    title: 'Carousel',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'CarouselDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/carousel',
    mobileHeight: 400,
    tabletHeight: 420,
  },
  'resizable-demo': {
    title: 'Resizable Panels',
    filePath: 'components/demos/display-demos.tsx',
    exportName: 'ResizableDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/resizable',
    mobileHeight: 320,
    tabletHeight: 300,
  },
  'accordion-plain': {
    title: 'Nested in Glass Card',
    filePath: 'components/demos/disclosure-demos.tsx',
    exportName: 'AccordionPlainDemo',
    mobileHeight: 620,
    tabletHeight: 560,
  },
  'bubble-demo': {
    title: 'Message Bubbles',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'BubbleDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/bubble',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'bubble-variants': {
    title: 'All Bubble Variants',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'BubbleVariantsDemo',
    mobileHeight: 560,
    tabletHeight: 500,
  },
  'bubble-glass': {
    title: 'Liquid Glass Bubbles',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'BubbleGlassDemo',
    mobileHeight: 380,
    tabletHeight: 340,
  },
  'message-demo': {
    title: 'Group Chat Messages',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'MessageDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/message',
    mobileHeight: 480,
    tabletHeight: 420,
  },
  'attachment-demo': {
    title: 'Attachment States',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'AttachmentDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/attachment',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'attachment-gallery': {
    title: 'Image Attachments & Sizes',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'AttachmentGalleryDemo',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'attachment-composer': {
    title: 'Composer Attachments',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'AttachmentComposerDemo',
    mobileHeight: 260,
    tabletHeight: 240,
  },
  'message-scroller-demo': {
    title: 'Message Scroller',
    filePath: 'components/demos/chat-demos.tsx',
    exportName: 'MessageScrollerDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/message-scroller',
    mobileHeight: 520,
    tabletHeight: 480,
  },
  'code-block-demo': {
    title: 'Code Block',
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'CodeBlockDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/code-block',
    mobileHeight: 400,
    tabletHeight: 360,
  },
  'code-block-diff': {
    title: 'Diff, Terminal & Error',
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'CodeBlockDiffDemo',
    mobileHeight: 520,
    tabletHeight: 460,
  },
  'marker-demo': {
    title: 'Timeline & Event Markers',
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'MarkerDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/marker',
    mobileHeight: 320,
    tabletHeight: 280,
  },
  'trace-demo': {
    title: 'Execution Trace',
    filePath: 'components/demos/developer-demos.tsx',
    exportName: 'TraceDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/trace',
    mobileHeight: 340,
    tabletHeight: 300,
  },
  'questionnaire-demo': {
    title: 'Step-by-Step Questionnaire',
    filePath: 'components/demos/questionnaire-demos.tsx',
    exportName: 'QuestionnaireDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/questionnaire',
    mobileHeight: 560,
    tabletHeight: 480,
  },
  'questionnaire-card': {
    title: 'Questionnaire in Glass Card',
    filePath: 'components/demos/questionnaire-demos.tsx',
    exportName: 'QuestionnaireCardDemo',
    mobileHeight: 680,
    tabletHeight: 580,
  },
  'chart-bar-demo': {
    title: 'Bar Chart',
    filePath: 'components/demos/chart-demos.tsx',
    exportName: 'ChartBarDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/chart',
    mobileHeight: 440,
    tabletHeight: 400,
  },
  'chart-loading': {
    title: 'Loading Placeholder',
    filePath: 'components/demos/chart-demos.tsx',
    exportName: 'ChartLoadingDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/chart',
    mobileHeight: 500,
    tabletHeight: 460,
  },
  'chart-area-demo': {
    title: 'Area Chart',
    filePath: 'components/demos/chart-demos.tsx',
    exportName: 'ChartAreaDemo',
    mobileHeight: 420,
    tabletHeight: 380,
  },
  'chart-donut-demo': {
    title: 'Donut Chart',
    filePath: 'components/demos/chart-demos.tsx',
    exportName: 'ChartDonutDemo',
    mobileHeight: 480,
    tabletHeight: 440,
  },
  'aspect-ratio-demo': {
    title: 'Aspect Ratio',
    filePath: 'components/demos/utility-demos.tsx',
    exportName: 'AspectRatioDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/aspect-ratio',
    mobileHeight: 240,
    tabletHeight: 220,
  },
  'direction-demo': {
    title: 'LTR / RTL Direction',
    filePath: 'components/demos/utility-demos.tsx',
    exportName: 'DirectionDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/direction',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'upload-liquid-hero': {
    title: 'Liquid Glass Dropzone Upload',
    filePath: 'components/demos/upload-demos.tsx',
    exportName: 'UploadLiquidHeroDemo',
    installCommand: 'npx shadcn@latest add @liquid-glass/upload',
    mobileHeight: 460,
    tabletHeight: 400,
  },
  'upload-custom-trigger': {
    title: 'Custom Trigger Styles',
    filePath: 'components/demos/upload-demos.tsx',
    exportName: 'UploadCustomTriggerDemo',
    mobileHeight: 540,
    tabletHeight: 460,
  },
  'upload-compact': {
    title: 'Compact & Over-Glass Card',
    filePath: 'components/demos/upload-demos.tsx',
    exportName: 'UploadCompactDemo',
    mobileHeight: 360,
    tabletHeight: 320,
  },
  'upload-gallery': {
    title: 'Image Gallery Grid',
    filePath: 'components/demos/upload-demos.tsx',
    exportName: 'UploadGalleryDemo',
    mobileHeight: 420,
    tabletHeight: 360,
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

interface Declaration {
  names: string[];
  code: string;
}

const DECLARATION =
  /^(?:export\s+)?(?:async\s+)?(?:function|const|let|type|interface|class|enum)\s+(\w+|[{[][^}\]]*[}\]])/;

/** Backticks that open or close a template literal: not escaped, not in a regular expression. */
const countBackticks = (line: string) =>
  line.replace(/\\`|\/(?:\\.|\[[^\]]*\]|[^/\\[])+\/\w*(?=[),.;])/g, '').split('`').length - 1;

/** The top-level declarations of a formatted file, each with the comment above it. */
function readDeclarations(source: string): Declaration[] {
  const declarations: { names: string[]; lines: string[] }[] = [];
  let current: string[] | null = null;
  let comment: string[] = [];
  let inTemplate = false;

  for (const line of source.split('\n')) {
    // Text in a template literal can start at the margin without being code
    const isCode = !inTemplate;
    if (countBackticks(line) % 2 === 1) inTemplate = !inTemplate;

    if (!isCode || !/^[^\s)\]}]/.test(line)) {
      if (current) current.push(line);
      else if (comment.length > 0 && line.trim()) comment.push(line);
      else comment = [];
      continue;
    }
    const match = DECLARATION.exec(line);
    if (match) {
      current = [...comment, line];
      declarations.push({ names: match[1].match(/\w+/g) ?? [], lines: current });
      comment = [];
    } else {
      current = null;
      comment = /^\/[/*]/.test(line) ? [...comment, line] : [];
    }
  }

  return declarations.map(({ names, lines }) => ({ names, code: lines.join('\n').trimEnd() }));
}

/** Sample data longer than this only shows its first entries. */
const MAX_DATA_LINES = 40;

function shortenData(code: string): string {
  const lines = code.split('\n');
  const start = lines.findIndex((line) => DECLARATION.test(line));
  if (lines.length <= MAX_DATA_LINES || !/=\s*[[{]$/.test(lines[start])) return code;
  // Cut after a whole entry
  const end = lines.findIndex((line, index) => index >= start + 10 && /^ {2}[)\]}]+,?$/.test(line));
  if (end === -1 || end > lines.length - 4) return code;
  return [...lines.slice(0, end + 1), '  // …', lines[lines.length - 1]].join('\n');
}

/** Whether `code` refers to `name`, other than as a property, in a string or in a class name. */
const refersTo = (code: string, name: string) =>
  new RegExp(`(?<![\\w'"-]|(?<!\\.\\.)\\.)${name}\\b(?!['"])`).test(code);

/** The demo, then everything else of its file that it uses, directly or not. */
function extractDemo(source: string, exportName: string): string | null {
  const declarations = readDeclarations(source);
  const demo = declarations.find(({ names }) => names[0] === exportName);
  if (!demo) return null;

  const used = new Set([demo]);
  for (const { code } of used) {
    for (const other of declarations) {
      if (other.names.some((name) => refersTo(code, name))) used.add(other);
    }
  }
  const helpers = declarations.filter((other) => other !== demo && used.has(other));
  return [demo.code, ...helpers.map(({ code }) => shortenData(code))].join('\n\n');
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
  const code = extractDemo(source, meta.exportName);
  if (!code) return null;

  const imports = filterImportsForBody(source, code);
  const hasUseClient = source.trimStart().startsWith("'use client'") || source.trimStart().startsWith('"use client"');

  return [
    hasUseClient ? "'use client';" : null,
    imports.length > 0 ? imports.join('\n') : null,
    code,
  ]
    .filter(Boolean)
    .join('\n\n');
}
