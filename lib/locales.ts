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
