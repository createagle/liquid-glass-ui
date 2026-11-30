import type { LiquidGlassLocales } from '@/components/ui/liquid-glass-provider';
import type { AppLocale } from './i18n';

export interface SiteMessages {
  metaDescription: string;
  home: {
    badge: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
  };
  search: {
    dialogTitle: string;
    dialogDescription: string;
    placeholder: string;
    clearAriaLabel: string;
    quickLinksHeading: string;
    quickStart: string;
    liquidGlass: string;
    componentsOverview: string;
    loading: string;
    error: string;
    empty: (query: string) => string;
    triggerPlaceholder: string;
    triggerAriaLabel: string;
  };
  preview: {
    backdrops: {
      wallpaper: string;
      editorial: string;
      aurora: string;
      clean: string;
    };
    themeTriggerAriaLabel: string;
    themeTitle: string;
    themeDescription: string;
    resetAriaLabel: string;
    resetTitle: string;
    reset: string;
    accentLabel: string;
    tintLabel: string;
    tintClear: string;
    tintTinted: string;
    backdropLabel: string;
    backdropGroupAriaLabel: string;
    githubAriaLabel: string;
    languageAriaLabel: string;
    languageTitle: string;
    colorModeAriaLabel: string;
    colorModeTitle: string;
    colorModeLight: string;
    colorModeDark: string;
    colorModeSystem: string;
    tabsAriaLabel: string;
    deviceAriaLabel: string;
    desktopLabel: string;
    mobileLabel: string;
    openNewTab: string;
    refreshPreview: string;
    copyCode: string;
    copiedCode: string;
    copiedAriaLabel: string;
    glassDefault: string;
    glassToggleAriaLabel: string;
  };
}

export const SITE_MESSAGES: Record<AppLocale, SiteMessages> = {
  en: {
    metaDescription:
      'Responsive Apple Liquid Glass component library built on shadcn/ui, with static docs and one-command shadcn Registry installation.',
    home: {
      badge:
        'macOS 27 & iOS 27 Responsive · @liqui-design/glass · Motion · shadcn Registry',
      description:
        'A responsive Apple Liquid Glass component library built on shadcn/ui. Follows macOS 27 proportions on desktop, adapts to iOS 27 touch ergonomics on mobile, and installs cleanly via the shadcn Registry.',
      primaryCta: 'Try Liquid Button',
      secondaryCta: 'Browse Docs',
    },
    search: {
      dialogTitle: 'Search Documentation',
      dialogDescription: 'Search components, props, or documentation content',
      placeholder: 'Search components, props, or docs…',
      clearAriaLabel: 'Clear search query',
      quickLinksHeading: 'Quick Links',
      quickStart: 'Quick Start',
      liquidGlass: 'Liquid Glass Opacity',
      componentsOverview: 'Components Overview',
      loading: 'Searching docs…',
      error: 'Search failed. Please try again later.',
      empty: (query) => `No documentation found for "${query}"`,
      triggerPlaceholder: 'Search docs…',
      triggerAriaLabel: 'Search docs',
    },
    preview: {
      backdrops: {
        wallpaper: 'Color Waves',
        editorial: 'Refraction Lines',
        aurora: 'Dark Aurora',
        clean: 'Solid',
      },
      themeTriggerAriaLabel: 'Customize theme and preview appearance',
      themeTitle: 'Appearance',
      themeDescription:
        'Adjust accent color, Liquid Glass opacity, and preview wallpaper in real time.',
      resetAriaLabel: 'Reset default appearance',
      resetTitle: 'Reset to defaults',
      reset: 'Reset',
      accentLabel: 'Accent Color',
      tintLabel: 'Glass Opacity',
      tintClear: 'Clear',
      tintTinted: 'Tinted',
      backdropLabel: 'Preview Backdrop',
      backdropGroupAriaLabel: 'Global preview backdrop',
      githubAriaLabel: 'GitHub repository',
      languageAriaLabel: 'Switch language',
      languageTitle: 'Language',
      colorModeAriaLabel: 'Switch color mode',
      colorModeTitle: 'Theme',
      colorModeLight: 'Light',
      colorModeDark: 'Dark',
      colorModeSystem: 'System',
      tabsAriaLabel: 'Switch between preview and code',
      deviceAriaLabel: 'Switch device viewport',
      desktopLabel: 'Desktop (MacBook · macOS 27)',
      mobileLabel: 'Mobile (iPhone · iOS 27)',
      openNewTab: 'Open preview in new tab',
      refreshPreview: 'Refresh preview',
      copyCode: 'Copy code',
      copiedCode: 'Copied',
      copiedAriaLabel: 'Code copied',
      glassDefault: 'Glass (Default)',
      glassToggleAriaLabel: 'Toggle glass and opaque styles',
    },
  },
  zh: {
    metaDescription:
      '基于 shadcn/ui 构建的 Apple Liquid Glass 风格组件库，支持纯静态文档站与 shadcn Registry 一键安装。',
    home: {
      badge:
        'macOS 27 & iOS 27 响应式 · @liqui-design/glass · Motion · shadcn Registry',
      description:
        '基于 shadcn/ui 构建的响应式 Apple Liquid Glass 组件库。桌面端遵循 macOS 27 交互与比例，移动端自动切换 iOS 27 触控形态，所有组件均可通过 shadcn Registry 一键安装。',
      primaryCta: '体验 Liquid Button',
      secondaryCta: '浏览文档',
    },
    search: {
      dialogTitle: '搜索文档',
      dialogDescription: '搜索组件名称、关键词或文档内容',
      placeholder: '搜索组件、属性或文档内容…',
      clearAriaLabel: '清空搜索关键词',
      quickLinksHeading: '快速跳转',
      quickStart: '快速开始',
      liquidGlass: 'Liquid Glass 通透度',
      componentsOverview: '组件总览',
      loading: '正在检索文档…',
      error: '检索失败，请稍后重试',
      empty: (query) => `未找到与“${query}”相关的文档`,
      triggerPlaceholder: '搜索文档…',
      triggerAriaLabel: '搜索文档',
    },
    preview: {
      backdrops: {
        wallpaper: '彩色波浪',
        editorial: '文字折射线',
        aurora: '深色极光',
        clean: '纯色',
      },
      themeTriggerAriaLabel: '自定义主题与预览外观',
      themeTitle: '主题与外观',
      themeDescription: '实时调整全站强调色、玻璃通透度与预览壁纸。',
      resetAriaLabel: '重置默认外观',
      resetTitle: '重置默认',
      reset: '重置',
      accentLabel: '主题强调色',
      tintLabel: '玻璃通透度',
      tintClear: '透明',
      tintTinted: '色调',
      backdropLabel: '预览背景',
      backdropGroupAriaLabel: '全局预览背景',
      githubAriaLabel: 'GitHub 仓库',
      languageAriaLabel: '切换语言',
      languageTitle: '语言',
      colorModeAriaLabel: '切换明暗模式',
      colorModeTitle: '明暗模式',
      colorModeLight: '浅色',
      colorModeDark: '深色',
      colorModeSystem: '跟随系统',
      tabsAriaLabel: '预览与代码切换',
      deviceAriaLabel: '设备视口切换',
      desktopLabel: 'PC 端 (MacBook · macOS 27)',
      mobileLabel: '移动端 (iPhone · iOS 27)',
      openNewTab: '在新标签页打开预览',
      refreshPreview: '刷新预览',
      copyCode: '复制代码',
      copiedCode: '已复制',
      copiedAriaLabel: '已复制代码',
      glassDefault: '玻璃（默认）',
      glassToggleAriaLabel: '切换玻璃与非玻璃样式',
    },
  },
  ja: {
    metaDescription:
      'shadcn/ui ベースのレスポンシブ Apple Liquid Glass コンポーネントライブラリ。静的ドキュメントと shadcn Registry によるワンコマンド導入に対応。',
    home: {
      badge:
        'macOS 27 & iOS 27 レスポンシブ · @liqui-design/glass · Motion · shadcn Registry',
      description:
        'shadcn/ui をベースに構築されたレスポンシブな Apple Liquid Glass コンポーネントライブラリ。デスクトップでは macOS 27 の比率と操作感に準拠し、モバイルでは iOS 27 のタッチ操作へ自動適応します。',
      primaryCta: 'Liquid Button を試す',
      secondaryCta: 'ドキュメントを見る',
    },
    search: {
      dialogTitle: 'ドキュメントを検索',
      dialogDescription: 'コンポーネント名、プロパティ、ドキュメント内容を検索',
      placeholder: 'コンポーネント、プロパティ、ドキュメントを検索…',
      clearAriaLabel: '検索キーワードをクリア',
      quickLinksHeading: 'クイックリンク',
      quickStart: 'クイックスタート',
      liquidGlass: 'Liquid Glass 透過度',
      componentsOverview: 'コンポーネント一覧',
      loading: 'ドキュメントを検索中…',
      error: '検索に失敗しました。しばらくしてから再試行してください。',
      empty: (query) => `「${query}」に一致するドキュメントが見つかりません`,
      triggerPlaceholder: 'ドキュメントを検索…',
      triggerAriaLabel: 'ドキュメントを検索',
    },
    preview: {
      backdrops: {
        wallpaper: 'カラーウェーブ',
        editorial: '屈折ライン',
        aurora: 'ダークオーロラ',
        clean: '単色',
      },
      themeTriggerAriaLabel: 'テーマとプレビュー外観をカスタマイズ',
      themeTitle: 'テーマと外観',
      themeDescription:
        'アクセントカラー、Liquid Glass 透過度、プレビュー背景をリアルタイム調整します。',
      resetAriaLabel: 'デフォルト外観にリセット',
      resetTitle: 'デフォルトにリセット',
      reset: 'リセット',
      accentLabel: 'アクセントカラー',
      tintLabel: 'ガラス透過度',
      tintClear: 'クリア',
      tintTinted: 'ティント',
      backdropLabel: 'プレビュー背景',
      backdropGroupAriaLabel: 'グローバルプレビュー背景',
      githubAriaLabel: 'GitHub リポジトリ',
      languageAriaLabel: '言語を切り替え',
      languageTitle: '言語',
      colorModeAriaLabel: '外観モードを切り替え',
      colorModeTitle: '外観モード',
      colorModeLight: 'ライト',
      colorModeDark: 'ダーク',
      colorModeSystem: 'システム',
      tabsAriaLabel: 'プレビューとコードを切り替え',
      deviceAriaLabel: 'デバイス表示を切り替え',
      desktopLabel: 'デスクトップ (MacBook · macOS 27)',
      mobileLabel: 'モバイル (iPhone · iOS 27)',
      openNewTab: '新しいタブでプレビューを開く',
      refreshPreview: 'プレビューを再読み込み',
      copyCode: 'コードをコピー',
      copiedCode: 'コピー済み',
      copiedAriaLabel: 'コードをコピーしました',
      glassDefault: 'ガラス（デフォルト）',
      glassToggleAriaLabel: 'ガラス表示と不透明表示を切り替え',
    },
  },
  ko: {
    metaDescription:
      'shadcn/ui 기반의 반응형 Apple Liquid Glass 컴포넌트 라이브러리. 정적 문서 사이트와 shadcn Registry 원클릭 설치를 지원합니다.',
    home: {
      badge:
        'macOS 27 & iOS 27 반응형 · @liqui-design/glass · Motion · shadcn Registry',
      description:
        'shadcn/ui 기반으로 구축된 반응형 Apple Liquid Glass 컴포넌트 라이브러리입니다. 데스크톱에서는 macOS 27 비율과 인터랙션을 따르고, 모바일에서는 iOS 27 터치 형태로 자동 전환됩니다.',
      primaryCta: 'Liquid Button 체험하기',
      secondaryCta: '문서 둘러보기',
    },
    search: {
      dialogTitle: '문서 검색',
      dialogDescription: '컴포넌트 이름, 속성 또는 문서 내용 검색',
      placeholder: '컴포넌트, 속성 또는 문서 검색…',
      clearAriaLabel: '검색어 지우기',
      quickLinksHeading: '빠른 이동',
      quickStart: '빠른 시작',
      liquidGlass: 'Liquid Glass 투명도',
      componentsOverview: '컴포넌트 개요',
      loading: '문서 검색 중…',
      error: '검색에 실패했습니다. 잠시 후 다시 시도해 주세요.',
      empty: (query) => `"${query}"와 일치하는 문서를 찾을 수 없습니다`,
      triggerPlaceholder: '문서 검색…',
      triggerAriaLabel: '문서 검색',
    },
    preview: {
      backdrops: {
        wallpaper: '컬러 웨이브',
        editorial: '굴절 텍스트',
        aurora: '다크 오로라',
        clean: '단색',
      },
      themeTriggerAriaLabel: '테마 및 미리보기 외관 사용자 지정',
      themeTitle: '테마 및 외관',
      themeDescription:
        '강조 색상, Liquid Glass 투명도 및 미리보기 배경을 실시간으로 조절합니다.',
      resetAriaLabel: '기본 외관으로 초기화',
      resetTitle: '기본값으로 초기화',
      reset: '초기화',
      accentLabel: '강조 색상',
      tintLabel: '유리 투명도',
      tintClear: '투명',
      tintTinted: '틴트',
      backdropLabel: '미리보기 배경',
      backdropGroupAriaLabel: '전역 미리보기 배경',
      githubAriaLabel: 'GitHub 저장소',
      languageAriaLabel: '언어 전환',
      languageTitle: '언어',
      colorModeAriaLabel: '색상 모드 전환',
      colorModeTitle: '색상 모드',
      colorModeLight: '라이트',
      colorModeDark: '다크',
      colorModeSystem: '시스템',
      tabsAriaLabel: '미리보기와 코드 전환',
      deviceAriaLabel: '디바이스 뷰포트 전환',
      desktopLabel: '데스크톱 (MacBook · macOS 27)',
      mobileLabel: '모바일 (iPhone · iOS 27)',
      openNewTab: '새 탭에서 미리보기 열기',
      refreshPreview: '미리보기 새로고침',
      copyCode: '코드 복사',
      copiedCode: '복사됨',
      copiedAriaLabel: '코드 복사됨',
      glassDefault: '글래스(기본)',
      glassToggleAriaLabel: '글래스 및 불투명 스타일 전환',
    },
  },
};

/**
 * Localized UI copy passed to `<LiquidGlassProvider locales={...}>`.
 * English (`en`) omits `locales` because every component defaults to English.
 */
export const COMPONENT_LOCALES: Record<
  AppLocale,
  LiquidGlassLocales | undefined
> = {
  en: undefined,
  zh: {
    provider: {
      tintLabel: 'Liquid Glass 通透度',
      tintClear: '透明',
      tintTinted: '色调',
      tintClearTitle: '透明（Clear）',
      tintTintedTitle: '色调（Tinted）',
      tintClearAriaLabel: '设为透明（更通透）',
      tintTintedAriaLabel: '设为色调（更高不透明度）',
      tintSliderAriaLabel: 'Liquid Glass 通透度（0 为透明，1 为色调）',
      tintDescription:
        '“透明”更通透，“色调”可增加不透明度，提升内容和控制项的对比度。',
      accentLabel: '强调色',
      accentGroupAriaLabel: '主题强调色',
      accentCustom: '自定义',
      accentItemAriaLabel: (label) => `强调色：${label}`,
      accents: {
        blue: '蓝色',
        purple: '紫色',
        pink: '粉色',
        red: '红色',
        orange: '橙色',
        yellow: '黄色',
        green: '绿色',
        graphite: '石墨灰',
      },
    },
    breadcrumb: { label: '面包屑导航', more: '更多' },
    carousel: { previous: '上一张', next: '下一张' },
    codeBlock: {
      copy: '复制代码',
      copied: '已复制',
      enableWrap: '自动换行',
      disableWrap: '关闭自动换行',
    },
    combobox: {
      searchPlaceholder: '搜索选项…',
      selectPlaceholder: '请选择…',
      multiplePlaceholder: '点击选择…',
      addMorePlaceholder: '添加…',
      mobileTitleSingle: '搜索并选择',
      mobileTitleMultiple: '选择多项',
      clearSelection: '清除已选',
      clearSearch: '清空搜索',
      removeTag: '移除标签',
      done: '完成',
    },
    command: {
      title: '命令面板',
      description: '输入关键词以快速搜索或执行命令…',
      mobileTriggerPlaceholder: '搜索命令或应用…',
    },
    contextMenu: { back: '返回', title: '上下文菜单' },
    dialog: { close: '关闭', maximize: '最大化', restore: '还原' },
    dropdownMenu: { back: '返回', title: '菜单' },
    messageScroller: {
      scrollToEnd: '滚动到底部',
      scrollToStart: '滚动到顶部',
    },
    navigationMenu: { title: '导航菜单' },
    pagination: {
      label: '分页',
      previous: '上一页',
      next: '下一页',
      morePages: '更多页',
    },
    questionnaire: {
      previous: '上一步',
      skip: '跳过',
      next: '下一步',
      submit: '提交',
    },
    select: { title: '请选择' },
    sheet: { close: '关闭' },
    sidebar: {
      title: '侧边栏',
      toggle: '切换侧边栏',
      expandDragAriaLabel: '拖动展开侧边栏',
      resizeAriaLabel: '调整侧边栏宽度',
      expandDragTitle: '拖动展开侧边栏，双击重置展开',
      resizeTitle: '拖动调整宽度，双击重置',
      railAriaLabel: '调整侧边栏宽度或切换折叠',
      railTitle: '拖动调整宽度，点击切换折叠，双击重置',
    },
    spinner: { loading: '加载中' },
    toast: { close: '关闭通知' },
    tree: {
      title: '请选择',
      empty: '暂无选项',
      clear: '清除',
      back: '返回',
      done: '完成',
    },
    colorPicker: {
      trigger: '选择颜色',
      title: '颜色',
      placeholder: '如 #0088FF',
      clear: '清除颜色',
      presets: '预设颜色',
    },
    dataTable: {
      sort: '排序',
      asc: '升序',
      desc: '降序',
      clearSort: '取消排序',
      filter: '筛选',
      search: '查询',
      filterCount: (count) => `${count} 个筛选条件`,
      filterPanelTitle: '筛选条件',
      filterPanelDescription: '修改筛选条件后，点「查询」才会生效。',
      notSet: '未设置',
      back: '返回',
      reset: '重置',
      apply: '确定',
      clearFilters: '清空筛选',
      removeFilter: '移除筛选',
      refresh: '刷新',
      columns: '显示列',
      selected: (count) => `已选 ${count} 项`,
      total: (count) => `共 ${count} 条`,
      rowsPerPage: '每页条数',
      page: (page, count) => `${page} / ${count} 页`,
      firstPage: '第一页',
      previousPage: '上一页',
      nextPage: '下一页',
      lastPage: '最后一页',
      empty: '暂无数据',
      emptyDescription: '当前条件下没有找到记录。',
      filterHints: {
        input: '输入部分内容即可模糊匹配。',
        select: '只显示与所选项匹配的记录。',
        dateRange: '选择起止日期，可只选其中一端。',
      },
    },
  },
  ja: {
    provider: {
      tintLabel: 'Liquid Glass 透過度',
      tintClear: 'クリア',
      tintTinted: 'ティント',
      tintClearTitle: 'クリア（Clear）',
      tintTintedTitle: 'ティント（Tinted）',
      tintClearAriaLabel: 'クリアに設定（より透明）',
      tintTintedAriaLabel: 'ティントに設定（不透明度を高める）',
      tintSliderAriaLabel: 'Liquid Glass 透過度（0: クリア、1: ティント）',
      tintDescription:
        '「クリア」は透明度を高め、「ティント」は不透明度を上げてコンテンツとコントロールのコントラストを高めます。',
      accentLabel: 'アクセントカラー',
      accentGroupAriaLabel: 'テーマのアクセントカラー',
      accentCustom: 'カスタム',
      accentItemAriaLabel: (label) => `アクセントカラー：${label}`,
      accents: {
        blue: 'ブルー',
        purple: 'パープル',
        pink: 'ピンク',
        red: 'レッド',
        orange: 'オレンジ',
        yellow: 'イエロー',
        green: 'グリーン',
        graphite: 'グラファイト',
      },
    },
    breadcrumb: { label: 'パンくずリスト', more: 'その他' },
    carousel: { previous: '前のスライド', next: '次のスライド' },
    codeBlock: {
      copy: 'コードをコピー',
      copied: 'コピーしました',
      enableWrap: '折り返しを有効化',
      disableWrap: '折り返しを無効化',
    },
    combobox: {
      searchPlaceholder: '選択肢を検索…',
      selectPlaceholder: '選択してください…',
      multiplePlaceholder: 'タップして選択…',
      addMorePlaceholder: '追加…',
      mobileTitleSingle: '検索して選択',
      mobileTitleMultiple: '複数選択',
      clearSelection: '選択をクリア',
      clearSearch: '検索をクリア',
      removeTag: 'タグを削除',
      done: '完了',
    },
    command: {
      title: 'コマンドパレット',
      description: 'キーワードを入力してコマンドを検索または実行…',
      mobileTriggerPlaceholder: 'コマンドやアプリを検索…',
    },
    contextMenu: { back: '戻る', title: 'コンテキストメニュー' },
    dialog: { close: '閉じる', maximize: '最大化', restore: '元に戻す' },
    dropdownMenu: { back: '戻る', title: 'メニュー' },
    messageScroller: {
      scrollToEnd: '最下部へスクロール',
      scrollToStart: '最上部へスクロール',
    },
    navigationMenu: { title: 'ナビゲーションメニュー' },
    pagination: {
      label: 'ページネーション',
      previous: '前へ',
      next: '次へ',
      morePages: 'その他のページ',
    },
    questionnaire: {
      previous: '戻る',
      skip: 'スキップ',
      next: '次へ',
      submit: '送信',
    },
    select: { title: '選択してください' },
    sheet: { close: '閉じる' },
    sidebar: {
      title: 'サイドバー',
      toggle: 'サイドバーを切り替え',
      expandDragAriaLabel: 'ドラッグしてサイドバーを展開',
      resizeAriaLabel: 'サイドバーの幅を調整',
      expandDragTitle: 'ドラッグして展開、ダブルクリックでリセット',
      resizeTitle: 'ドラッグして幅を調整、ダブルクリックでリセット',
      railAriaLabel: 'サイドバーの幅調整または折りたたみ切り替え',
      railTitle: 'ドラッグで幅調整、クリックで切り替え、ダブルクリックでリセット',
    },
    spinner: { loading: '読み込み中' },
    toast: { close: '通知を閉じる' },
    tree: {
      title: '選択してください',
      empty: '項目がありません',
      clear: 'クリア',
      back: '戻る',
      done: '完了',
    },
    colorPicker: {
      trigger: '色を選択',
      title: 'カラー',
      placeholder: '例: #0088FF',
      clear: '色をクリア',
      presets: 'プリセットカラー',
    },
    dataTable: {
      sort: '並び替え',
      asc: '昇順',
      desc: '降順',
      clearSort: '並び替えを解除',
      filter: 'フィルター',
      search: '検索',
      filterCount: (count) => `${count} 件のフィルター`,
      filterPanelTitle: 'フィルター条件',
      filterPanelDescription: '条件を変更したら「検索」を押して適用します。',
      notSet: '未設定',
      back: '戻る',
      reset: 'リセット',
      apply: '適用',
      clearFilters: 'すべてクリア',
      removeFilter: 'フィルターを削除',
      refresh: '更新',
      columns: '表示列',
      selected: (count) => `${count} 件選択中`,
      total: (count) => `全 ${count} 件`,
      rowsPerPage: '表示件数',
      page: (page, count) => `${page} / ${count} ページ`,
      firstPage: '最初のページ',
      previousPage: '前のページ',
      nextPage: '次のページ',
      lastPage: '最後のページ',
      empty: 'データがありません',
      emptyDescription: '現在の条件に一致するレコードが見つかりませんでした。',
      filterHints: {
        input: '入力した文字列を含むレコードを検索します。',
        select: '選択した値に一致するレコードのみ表示します。',
        dateRange: '開始日と終了日を選択します（片方のみでも可）。',
      },
    },
  },
  ko: {
    provider: {
      tintLabel: 'Liquid Glass 투명도',
      tintClear: '투명',
      tintTinted: '틴트',
      tintClearTitle: '투명 (Clear)',
      tintTintedTitle: '틴트 (Tinted)',
      tintClearAriaLabel: '투명으로 설정 (더 투명하게)',
      tintTintedAriaLabel: '틴트로 설정 (더 불투명하게)',
      tintSliderAriaLabel: 'Liquid Glass 투명도 (0: 투명, 1: 틴트)',
      tintDescription:
        '“투명”은 더 맑게 보이고, “틴트”는 불투명도를 높여 콘텐츠와 컨트롤의 대비를 강화합니다.',
      accentLabel: '강조 색상',
      accentGroupAriaLabel: '테마 강조 색상',
      accentCustom: '사용자 지정',
      accentItemAriaLabel: (label) => `강조 색상: ${label}`,
      accents: {
        blue: '블루',
        purple: '퍼플',
        pink: '핑크',
        red: '레드',
        orange: '오렌지',
        yellow: '옐로',
        green: '그린',
        graphite: '그래파이트',
      },
    },
    breadcrumb: { label: '탐색 경로', more: '더 보기' },
    carousel: { previous: '이전 슬라이드', next: '다음 슬라이드' },
    codeBlock: {
      copy: '코드 복사',
      copied: '복사됨',
      enableWrap: '자동 줄 바꿈 켜기',
      disableWrap: '자동 줄 바꿈 끄기',
    },
    combobox: {
      searchPlaceholder: '옵션 검색…',
      selectPlaceholder: '선택하세요…',
      multiplePlaceholder: '탭하여 선택…',
      addMorePlaceholder: '추가…',
      mobileTitleSingle: '검색 및 선택',
      mobileTitleMultiple: '다중 선택',
      clearSelection: '선택 지우기',
      clearSearch: '검색어 지우기',
      removeTag: '태그 제거',
      done: '완료',
    },
    command: {
      title: '명령 팔레트',
      description: '키워드를 입력하여 명령을 검색하거나 실행하세요…',
      mobileTriggerPlaceholder: '명령 또는 앱 검색…',
    },
    contextMenu: { back: '뒤로', title: '컨텍스트 메뉴' },
    dialog: { close: '닫기', maximize: '최대화', restore: '원래 크기로' },
    dropdownMenu: { back: '뒤로', title: '메뉴' },
    messageScroller: {
      scrollToEnd: '맨 아래로 스크롤',
      scrollToStart: '맨 위로 스크롤',
    },
    navigationMenu: { title: '내비게이션 메뉴' },
    pagination: {
      label: '페이지네이션',
      previous: '이전',
      next: '다음',
      morePages: '더 많은 페이지',
    },
    questionnaire: {
      previous: '이전',
      skip: '건너뛰기',
      next: '다음',
      submit: '제출',
    },
    select: { title: '선택하세요' },
    sheet: { close: '닫기' },
    sidebar: {
      title: '사이드바',
      toggle: '사이드바 전환',
      expandDragAriaLabel: '드래그하여 사이드바 펼치기',
      resizeAriaLabel: '사이드바 너비 조절',
      expandDragTitle: '드래그하여 펼치기, 더블 클릭하여 초기화',
      resizeTitle: '드래그하여 너비 조절, 더블 클릭하여 초기화',
      railAriaLabel: '사이드바 너비 조절 또는 접기 전환',
      railTitle: '드래그로 너비 조절, 클릭으로 전환, 더블 클릭으로 초기화',
    },
    spinner: { loading: '로딩 중' },
    toast: { close: '알림 닫기' },
    tree: {
      title: '선택하세요',
      empty: '항목이 없습니다',
      clear: '지우기',
      back: '뒤로',
      done: '완료',
    },
    colorPicker: {
      trigger: '색상 선택',
      title: '색상',
      placeholder: '예: #0088FF',
      clear: '색상 지우기',
      presets: '기본 색상',
    },
    dataTable: {
      sort: '정렬',
      asc: '오름차순',
      desc: '내림차순',
      clearSort: '정렬 해제',
      filter: '필터',
      search: '검색',
      filterCount: (count) => `필터 ${count}개`,
      filterPanelTitle: '필터 조건',
      filterPanelDescription: '조건을 변경한 후 "검색"을 누르면 적용됩니다.',
      notSet: '미설정',
      back: '뒤로',
      reset: '초기화',
      apply: '적용',
      clearFilters: '필터 초기화',
      removeFilter: '필터 제거',
      refresh: '새로고침',
      columns: '표시 열',
      selected: (count) => `${count}개 선택됨`,
      total: (count) => `총 ${count}개`,
      rowsPerPage: '페이지당 행 수',
      page: (page, count) => `${page} / ${count} 페이지`,
      firstPage: '첫 페이지',
      previousPage: '이전 페이지',
      nextPage: '다음 페이지',
      lastPage: '마지막 페이지',
      empty: '데이터 없음',
      emptyDescription: '현재 조건과 일치하는 항목이 없습니다.',
      filterHints: {
        input: '입력한 내용이 포함된 항목을 검색합니다.',
        select: '선택한 항목과 일치하는 레코드만 표시합니다.',
        dateRange: '시작일과 종료일을 선택합니다(한쪽만 선택 가능).',
      },
    },
  },
};
