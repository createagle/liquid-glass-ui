import type { AppLocale } from './i18n';

export type HomeCategoryKey =
  | 'forms'
  | 'overlays'
  | 'navigation'
  | 'display'
  | 'chat'
  | 'blocks';

export interface HomeMessages {
  nav: {
    /** Phone tab bar only, like `docs`: short enough for one tab. */
    home: string;
    docs: string;
    quickStart: string;
    components: string;
    blocks: string;
    label: string;
  };
  badge: string;
  titleLead: string;
  titleAccent: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  installHint: string;
  copy: string;
  copied: string;
  stage: {
    hint: string;
    searchPlaceholder: string;
    nowPlaying: string;
    track: string;
    artist: string;
    controlCenter: string;
    wifi: string;
    bluetooth: string;
    airdrop: string;
    segments: [string, string, string];
    notificationApp: string;
    notificationTime: string;
    notificationTitle: string;
    notificationBody: string;
    weatherCity: string;
    weatherCondition: string;
    share: string;
    favorite: string;
    more: string;
  };
  stats: Array<{ value: string; label: string }>;
  features: {
    eyebrow: string;
    title: string;
    description: string;
    material: { title: string; description: string; clear: string; regular: string; tinted: string };
    responsive: { title: string; description: string; desktop: string; mobile: string };
    registry: { title: string; description: string };
    i18n: { title: string; description: string };
    motion: { title: string; description: string };
  };
  editor: {
    eyebrow: string;
    title: string;
    description: string;
    docsCta: string;
    loading: string;
    features: Array<{ title: string; description: string }>;
    sample: {
      title: string;
      intro: [string, string, string, string, string];
      calloutTitle: string;
      calloutBody: string;
      tasks: [string, string, string];
      tableHeader: [string, string];
      tableRows: Array<[string, string]>;
      diagramHeading: string;
      flow: [string, string, string, string];
      mathLabel: string;
    };
  };
  gallery: {
    eyebrow: string;
    title: string;
    description: string;
    viewAll: string;
    categories: Record<HomeCategoryKey, string>;
  };
  cta: {
    title: string;
    description: string;
    primary: string;
    secondary: string;
  };
  footer: string;
}

const en: HomeMessages = {
  nav: { home: 'Home', docs: 'Docs', quickStart: 'Quick Start', components: 'Components', blocks: 'Blocks', label: 'Main' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: 'Liquid Glass,',
  titleAccent: 'for every shadcn component.',
  description:
    'A responsive component library that brings Apple’s Liquid Glass to shadcn/ui. macOS density on desktop, iOS touch ergonomics on mobile — install any piece with one command.',
  primaryCta: 'Browse Components',
  secondaryCta: 'Liquid Glass Guide',
  installHint: 'Install any component',
  copy: 'Copy command',
  copied: 'Copied',
  stage: {
    hint: 'Everything here is live — drag the transparency slider and watch every surface react.',
    searchPlaceholder: 'Search',
    nowPlaying: 'Now Playing',
    track: 'Refraction',
    artist: 'The Glass Ensemble',
    controlCenter: 'Control Center',
    wifi: 'Wi‑Fi',
    bluetooth: 'Bluetooth',
    airdrop: 'AirDrop',
    segments: ['Day', 'Week', 'Month'],
    notificationApp: 'Messages',
    notificationTime: 'now',
    notificationTitle: 'Mia',
    notificationBody: 'The new glass sidebar looks unreal 🤩',
    weatherCity: 'Cupertino',
    weatherCondition: 'Mostly Sunny',
    share: 'Share',
    favorite: 'Favorite',
    more: 'More',
  },
  stats: [
    { value: '68', label: 'Components' },
    { value: '5', label: 'Ready-made blocks' },
    { value: '12', label: 'Built-in languages' },
    { value: '1', label: 'Command to install' },
  ],
  features: {
    eyebrow: 'Why Liquid Glass UI',
    title: 'Apple’s material, shadcn’s simplicity.',
    description:
      'Measured from Apple’s official design kits and wired into the same props you already know.',
    material: {
      title: 'One material, Clear to Tinted',
      description:
        'A single optical kernel with SDF edge refraction drives every surface. Turn transparency globally, or scope it to one region.',
      clear: 'Clear',
      regular: 'Regular',
      tinted: 'Tinted',
    },
    responsive: {
      title: 'Responsive by viewport',
      description:
        'macOS density above 768px, iOS touch targets below — menus and selects turn into swipeable drawers.',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: 'One-command install',
      description:
        'Every component ships through the shadcn Registry. You own the code, exactly like shadcn/ui.',
    },
    i18n: {
      title: '12 languages built in',
      description:
        'Each component carries its own dictionary — no i18n framework needed, RTL included.',
    },
    motion: {
      title: 'Spring physics',
      description:
        'Motion springs tuned to macOS and iOS, respecting Reduce Motion automatically.',
    },
  },
  editor: {
    eyebrow: 'Vellum Rich Text Editor',
    title: 'A Notion-style editor, made of glass.',
    description:
      'Built on Tiptap 3 and shipped as a single block: slash commands, a floating format bar, drag-to-reorder blocks, tables, math and four kinds of diagrams — plus a read-only renderer for publishing.',
    docsCta: 'Explore Vellum',
    loading: 'Loading editor…',
    features: [
      { title: 'Slash commands', description: 'Type / to insert any block, from headings to diagrams.' },
      { title: 'Floating toolbar', description: 'Select text for a glass bubble with marks, colors and links.' },
      { title: 'Drag & drop blocks', description: 'Grab the block handle to reorder, duplicate or turn into.' },
      { title: 'Tables & layouts', description: 'Tables, responsive columns, callout cards and toggles.' },
      { title: 'Math & code', description: 'KaTeX formulas and syntax-highlighted code blocks.' },
      { title: 'Four diagram types', description: 'Mermaid, Excalidraw, mind maps and draw.io, loaded on demand.' },
      { title: 'Markdown in & out', description: 'Paste Markdown, import or export whole documents.' },
      { title: 'Your storage', description: 'Uploads go through your adapter; a renderer shows the result.' },
    ],
    sample: {
      title: 'Product Launch Notes',
      intro: ['Vellum supports ', 'bold', ', ', 'highlights', ' and inline math like '],
      calloutTitle: 'Try it',
      calloutBody: 'Type / on an empty line, or select any text to open the glass format bar.',
      tasks: ['Draft the announcement', 'Review light & dark mode', 'Ship to the Registry'],
      tableHeader: ['Platform', 'Layout'],
      tableRows: [
        ['macOS', 'Inline toolbar · hover menus'],
        ['iOS', 'Bottom drawers · docked format bar'],
      ],
      diagramHeading: 'Release flow',
      flow: ['Draft', 'Review', 'Publish', 'Approved?'],
      mathLabel: 'Display math:',
    },
  },
  gallery: {
    eyebrow: 'Components',
    title: 'Everything you need, already glass.',
    description:
      'The full shadcn/ui catalog, rebuilt in Apple’s design language — plus chat, developer tools and complete blocks.',
    viewAll: 'View all components',
    categories: {
      forms: 'Basics & Forms',
      overlays: 'Overlays & Menus',
      navigation: 'Navigation & Layout',
      display: 'Feedback & Display',
      chat: 'Chat & Developer',
      blocks: 'Blocks',
    },
  },
  cta: {
    title: 'Start building with Liquid Glass.',
    description:
      'Add the provider, install a component, and your app is ready for macOS and iOS.',
    primary: 'Get Started',
    secondary: 'Star on GitHub',
  },
  footer: 'Built with shadcn/ui, Base UI, Tailwind CSS and Motion.',
};

const zh: HomeMessages = {
  nav: { home: '首页', docs: '文档', quickStart: '快速开始', components: '组件', blocks: '区块', label: '主导航' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: '把 Liquid Glass',
  titleAccent: '带进每一个 shadcn 组件',
  description:
    '基于 shadcn/ui 的响应式 Liquid Glass 组件库。桌面端遵循 macOS 的密度与交互，移动端自动切换 iOS 触控形态，任何组件都能一条命令安装。',
  primaryCta: '浏览组件',
  secondaryCta: 'Liquid Glass 指南',
  installHint: '一条命令安装任意组件',
  copy: '复制命令',
  copied: '已复制',
  stage: {
    hint: '这里的一切都是真实组件——拖动通透度滑块，看所有玻璃表面实时变化。',
    searchPlaceholder: '搜索',
    nowPlaying: '正在播放',
    track: '折射',
    artist: '玻璃乐团',
    controlCenter: '控制中心',
    wifi: '无线局域网',
    bluetooth: '蓝牙',
    airdrop: '隔空投送',
    segments: ['日', '周', '月'],
    notificationApp: '信息',
    notificationTime: '现在',
    notificationTitle: '小米娅',
    notificationBody: '新的玻璃侧边栏也太好看了吧 🤩',
    weatherCity: '库比蒂诺',
    weatherCondition: '大部晴朗',
    share: '分享',
    favorite: '收藏',
    more: '更多',
  },
  stats: [
    { value: '68', label: '个组件' },
    { value: '5', label: '个开箱即用区块' },
    { value: '12', label: '种内置语言' },
    { value: '1', label: '条命令即可安装' },
  ],
  features: {
    eyebrow: '为什么选择 Liquid Glass UI',
    title: '苹果的材质，shadcn 的简洁。',
    description: '尺寸与材质取自 Apple 官方设计稿，API 仍是你熟悉的 shadcn 写法。',
    material: {
      title: '一种材质，从透明到色调',
      description:
        '所有表面共用同一个带 SDF 边缘折射的光学内核。通透度可全局调节，也可只作用于某个区域。',
      clear: '透明',
      regular: '标准',
      tinted: '色调',
    },
    responsive: {
      title: '按视口自动适配',
      description:
        '768px 以上为 macOS 密度，以下切换 iOS 触控尺寸——菜单与选择器自动变为可下滑关闭的抽屉。',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: '一条命令安装',
      description: '所有组件通过 shadcn Registry 分发，代码完全归你所有，与 shadcn/ui 一致。',
    },
    i18n: {
      title: '内置 12 种语言',
      description: '每个组件自带词典，无需任何 i18n 框架，同时支持从右到左布局。',
    },
    motion: {
      title: '弹簧物理动效',
      description: '按 macOS 与 iOS 调校的 Motion 弹簧，自动遵循系统「减少动态效果」。',
    },
  },
  editor: {
    eyebrow: 'Vellum 富文本编辑器',
    title: 'Notion 式编辑体验，玻璃打造。',
    description:
      '基于 Tiptap 3，作为一个区块整体安装：斜杠菜单、选区浮动工具栏、块拖拽排序、表格、公式与四种图表，另附只读渲染器用于发布展示。',
    docsCta: '了解 Vellum',
    loading: '正在加载编辑器…',
    features: [
      { title: '斜杠菜单', description: '输入 / 即可插入任意块，从标题到图表。' },
      { title: '浮动格式栏', description: '选中文字弹出玻璃气泡，设置样式、颜色与链接。' },
      { title: '块拖拽', description: '按住块手柄拖动排序、复制或转换类型。' },
      { title: '表格与布局', description: '表格、响应式分栏、提示卡片与折叠块。' },
      { title: '公式与代码', description: 'KaTeX 数学公式与语法高亮代码块。' },
      { title: '四种图表', description: 'Mermaid、Excalidraw、思维导图与 draw.io，按需加载。' },
      { title: 'Markdown 互通', description: '粘贴 Markdown 自动转换，整篇导入导出。' },
      { title: '自有存储', description: '上传走你的存储适配器，阅读态渲染器负责展示。' },
    ],
    sample: {
      title: '产品发布笔记',
      intro: ['Vellum 支持', '加粗', '、', '高亮', '以及行内公式，例如 '],
      calloutTitle: '动手试试',
      calloutBody: '在空行输入 /，或选中任意文字打开玻璃格式栏。',
      tasks: ['撰写发布公告', '检查浅色与深色模式', '发布到 Registry'],
      tableHeader: ['平台', '布局'],
      tableRows: [
        ['macOS', '行内工具栏 · 悬浮菜单'],
        ['iOS', '底部抽屉 · 停靠格式栏'],
      ],
      diagramHeading: '发布流程',
      flow: ['起草', '评审', '发布', '通过？'],
      mathLabel: '块级公式：',
    },
  },
  gallery: {
    eyebrow: '组件',
    title: '你需要的一切，都已是玻璃。',
    description: '完整的 shadcn/ui 组件目录按 Apple 设计语言重构，另有聊天、开发者工具与完整区块。',
    viewAll: '查看全部组件',
    categories: {
      forms: '基础与表单',
      overlays: '浮层与菜单',
      navigation: '导航与布局',
      display: '反馈与展示',
      chat: '聊天与开发者',
      blocks: '区块',
    },
  },
  cta: {
    title: '开始用 Liquid Glass 构建。',
    description: '接入 Provider，安装组件，你的应用即刻适配 macOS 与 iOS。',
    primary: '快速开始',
    secondary: '在 GitHub 上 Star',
  },
  footer: '基于 shadcn/ui、Base UI、Tailwind CSS 与 Motion 构建。',
};

const ja: HomeMessages = {
  nav: { home: 'ホーム', docs: 'ガイド', quickStart: 'クイックスタート', components: 'コンポーネント', blocks: 'ブロック', label: 'メイン' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: 'Liquid Glass を、',
  titleAccent: 'すべての shadcn コンポーネントに。',
  description:
    'Apple の Liquid Glass を shadcn/ui にもたらすレスポンシブなコンポーネントライブラリ。デスクトップでは macOS の密度、モバイルでは iOS のタッチ操作に自動で切り替わり、どのコンポーネントもコマンド一つで導入できます。',
  primaryCta: 'コンポーネントを見る',
  secondaryCta: 'Liquid Glass ガイド',
  installHint: 'コマンド一つでインストール',
  copy: 'コマンドをコピー',
  copied: 'コピーしました',
  stage: {
    hint: 'ここにあるのはすべて本物のコンポーネント。透明度スライダーを動かすと、すべてのガラスが反応します。',
    searchPlaceholder: '検索',
    nowPlaying: '再生中',
    track: 'Refraction',
    artist: 'The Glass Ensemble',
    controlCenter: 'コントロールセンター',
    wifi: 'Wi‑Fi',
    bluetooth: 'Bluetooth',
    airdrop: 'AirDrop',
    segments: ['日', '週', '月'],
    notificationApp: 'メッセージ',
    notificationTime: '今',
    notificationTitle: 'ミア',
    notificationBody: '新しいガラスのサイドバー、すごくきれい 🤩',
    weatherCity: 'クパチーノ',
    weatherCondition: 'おおむね晴れ',
    share: '共有',
    favorite: 'お気に入り',
    more: 'その他',
  },
  stats: [
    { value: '68', label: 'コンポーネント' },
    { value: '5', label: 'すぐ使えるブロック' },
    { value: '12', label: '内蔵言語' },
    { value: '1', label: 'コマンドで導入' },
  ],
  features: {
    eyebrow: 'Liquid Glass UI の特長',
    title: 'Apple の素材感と、shadcn のシンプルさ。',
    description: 'Apple 公式 UI Kit から寸法と素材を採寸し、いつもの shadcn の props で使えます。',
    material: {
      title: 'ひとつの素材、クリアからティントまで',
      description:
        'SDF エッジ屈折を備えた単一の光学カーネルがすべての面を描画。透明度は全体にも、特定の領域だけにも適用できます。',
      clear: 'クリア',
      regular: '標準',
      tinted: 'ティント',
    },
    responsive: {
      title: 'ビューポートで自動適応',
      description:
        '768px 以上は macOS、未満は iOS のタッチサイズへ。メニューやセレクトはスワイプで閉じられるドロワーになります。',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: 'コマンド一つで導入',
      description: 'すべて shadcn Registry で配布。shadcn/ui と同じく、コードはあなたのものです。',
    },
    i18n: {
      title: '12 言語を内蔵',
      description: '各コンポーネントが辞書を持つため i18n フレームワーク不要。RTL にも対応します。',
    },
    motion: {
      title: 'スプリング物理',
      description: 'macOS と iOS に合わせて調整した Motion スプリング。視差効果を減らす設定にも自動対応。',
    },
  },
  editor: {
    eyebrow: 'Vellum リッチテキストエディタ',
    title: 'Notion のような編集体験を、ガラスで。',
    description:
      'Tiptap 3 をベースに一つのブロックとして提供。スラッシュコマンド、フローティング書式バー、ブロックのドラッグ並べ替え、表、数式、4 種類の図に加え、公開用の読み取り専用レンダラーも付属します。',
    docsCta: 'Vellum を見る',
    loading: 'エディタを読み込み中…',
    features: [
      { title: 'スラッシュコマンド', description: '/ を入力して見出しから図まで、あらゆるブロックを挿入。' },
      { title: 'フローティングツールバー', description: 'テキストを選択すると書式・色・リンクのガラスバブルが表示。' },
      { title: 'ブロックのドラッグ', description: 'ハンドルをつかんで並べ替え、複製、種類の変換。' },
      { title: '表とレイアウト', description: '表、レスポンシブな段組み、コールアウト、折りたたみ。' },
      { title: '数式とコード', description: 'KaTeX の数式とシンタックスハイライト付きコード。' },
      { title: '4 種類の図', description: 'Mermaid、Excalidraw、マインドマップ、draw.io をオンデマンドで。' },
      { title: 'Markdown 入出力', description: 'Markdown を貼り付けて変換、文書ごとのインポートとエクスポート。' },
      { title: '自前のストレージ', description: 'アップロードはアダプター経由、表示はレンダラーにお任せ。' },
    ],
    sample: {
      title: 'プロダクトローンチメモ',
      intro: ['Vellum は', '太字', '、', 'ハイライト', '、そしてインライン数式に対応します：'],
      calloutTitle: '試してみよう',
      calloutBody: '空の行で / を入力するか、テキストを選択してガラスの書式バーを開きます。',
      tasks: ['告知文を書く', 'ライト／ダークモードを確認', 'Registry に公開'],
      tableHeader: ['プラットフォーム', 'レイアウト'],
      tableRows: [
        ['macOS', 'インラインツールバー · ホバーメニュー'],
        ['iOS', 'ボトムドロワー · 固定書式バー'],
      ],
      diagramHeading: 'リリースフロー',
      flow: ['下書き', 'レビュー', '公開', '承認？'],
      mathLabel: 'ブロック数式：',
    },
  },
  gallery: {
    eyebrow: 'コンポーネント',
    title: '必要なものは、すべてガラスに。',
    description: 'shadcn/ui の全カタログを Apple のデザイン言語で再構築。チャット、開発者向けツール、完成済みブロックも。',
    viewAll: 'すべてのコンポーネント',
    categories: {
      forms: '基本とフォーム',
      overlays: 'オーバーレイとメニュー',
      navigation: 'ナビゲーションとレイアウト',
      display: 'フィードバックと表示',
      chat: 'チャットと開発者',
      blocks: 'ブロック',
    },
  },
  cta: {
    title: 'Liquid Glass で作り始めよう。',
    description: 'Provider を追加してコンポーネントを導入すれば、macOS と iOS に対応完了です。',
    primary: 'はじめる',
    secondary: 'GitHub で Star',
  },
  footer: 'shadcn/ui、Base UI、Tailwind CSS、Motion で構築。',
};

const ko: HomeMessages = {
  nav: { home: '홈', docs: '문서', quickStart: '빠른 시작', components: '컴포넌트', blocks: '블록', label: '주 메뉴' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: 'Liquid Glass를,',
  titleAccent: '모든 shadcn 컴포넌트에.',
  description:
    'Apple의 Liquid Glass를 shadcn/ui에 담은 반응형 컴포넌트 라이브러리입니다. 데스크톱에서는 macOS 밀도, 모바일에서는 iOS 터치 형태로 자동 전환되며, 모든 컴포넌트를 명령어 하나로 설치할 수 있습니다.',
  primaryCta: '컴포넌트 둘러보기',
  secondaryCta: 'Liquid Glass 가이드',
  installHint: '명령어 하나로 설치',
  copy: '명령어 복사',
  copied: '복사됨',
  stage: {
    hint: '여기 있는 모든 것은 실제 컴포넌트입니다. 투명도 슬라이더를 움직여 모든 유리 표면이 반응하는 것을 확인하세요.',
    searchPlaceholder: '검색',
    nowPlaying: '지금 재생 중',
    track: 'Refraction',
    artist: 'The Glass Ensemble',
    controlCenter: '제어 센터',
    wifi: 'Wi‑Fi',
    bluetooth: 'Bluetooth',
    airdrop: 'AirDrop',
    segments: ['일', '주', '월'],
    notificationApp: '메시지',
    notificationTime: '지금',
    notificationTitle: '미아',
    notificationBody: '새 유리 사이드바 진짜 예쁘다 🤩',
    weatherCity: '쿠퍼티노',
    weatherCondition: '대체로 맑음',
    share: '공유',
    favorite: '즐겨찾기',
    more: '더 보기',
  },
  stats: [
    { value: '68', label: '개 컴포넌트' },
    { value: '5', label: '개 즉시 사용 블록' },
    { value: '12', label: '개 내장 언어' },
    { value: '1', label: '줄 명령어로 설치' },
  ],
  features: {
    eyebrow: 'Liquid Glass UI를 선택하는 이유',
    title: 'Apple의 소재, shadcn의 단순함.',
    description: 'Apple 공식 UI Kit에서 치수와 소재를 측정하고, 익숙한 shadcn props 그대로 연결했습니다.',
    material: {
      title: '하나의 소재, 투명에서 틴트까지',
      description:
        'SDF 가장자리 굴절을 갖춘 단일 광학 커널이 모든 표면을 그립니다. 투명도는 전역 또는 특정 영역에만 적용할 수 있습니다.',
      clear: '투명',
      regular: '표준',
      tinted: '틴트',
    },
    responsive: {
      title: '뷰포트 기반 반응형',
      description:
        '768px 이상은 macOS 밀도, 미만은 iOS 터치 크기로. 메뉴와 셀렉트는 스와이프로 닫는 드로어가 됩니다.',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: '명령어 하나로 설치',
      description: '모든 컴포넌트는 shadcn Registry로 배포됩니다. shadcn/ui처럼 코드는 온전히 당신의 것입니다.',
    },
    i18n: {
      title: '12개 언어 내장',
      description: '컴포넌트마다 자체 사전을 갖추어 i18n 프레임워크가 필요 없고, RTL도 지원합니다.',
    },
    motion: {
      title: '스프링 물리',
      description: 'macOS와 iOS에 맞춘 Motion 스프링. 동작 줄이기 설정도 자동으로 따릅니다.',
    },
  },
  editor: {
    eyebrow: 'Vellum 리치 텍스트 에디터',
    title: 'Notion 같은 편집 경험을, 유리로.',
    description:
      'Tiptap 3 기반으로 하나의 블록으로 제공됩니다. 슬래시 명령, 떠 있는 서식 바, 블록 드래그 정렬, 표, 수식, 네 가지 다이어그램에 게시용 읽기 전용 렌더러까지 포함합니다.',
    docsCta: 'Vellum 살펴보기',
    loading: '에디터 불러오는 중…',
    features: [
      { title: '슬래시 명령', description: '/를 입력해 제목부터 다이어그램까지 모든 블록을 삽입.' },
      { title: '떠 있는 툴바', description: '텍스트를 선택하면 서식·색상·링크용 유리 버블이 나타납니다.' },
      { title: '블록 드래그', description: '핸들을 잡아 순서 변경, 복제, 유형 변환.' },
      { title: '표와 레이아웃', description: '표, 반응형 단, 콜아웃 카드, 토글.' },
      { title: '수식과 코드', description: 'KaTeX 수식과 구문 강조 코드 블록.' },
      { title: '네 가지 다이어그램', description: 'Mermaid, Excalidraw, 마인드맵, draw.io를 필요할 때 로드.' },
      { title: 'Markdown 입출력', description: 'Markdown 붙여넣기 변환, 문서 단위 가져오기·내보내기.' },
      { title: '내 저장소', description: '업로드는 어댑터를 거치고, 렌더러가 결과를 보여 줍니다.' },
    ],
    sample: {
      title: '제품 출시 노트',
      intro: ['Vellum은 ', '굵게', ', ', '하이라이트', ', 그리고 인라인 수식을 지원합니다: '],
      calloutTitle: '직접 해 보세요',
      calloutBody: '빈 줄에서 /를 입력하거나 텍스트를 선택해 유리 서식 바를 여세요.',
      tasks: ['출시 공지 작성', '라이트·다크 모드 확인', 'Registry에 배포'],
      tableHeader: ['플랫폼', '레이아웃'],
      tableRows: [
        ['macOS', '인라인 툴바 · 호버 메뉴'],
        ['iOS', '하단 드로어 · 고정 서식 바'],
      ],
      diagramHeading: '출시 흐름',
      flow: ['초안', '검토', '게시', '승인?'],
      mathLabel: '블록 수식:',
    },
  },
  gallery: {
    eyebrow: '컴포넌트',
    title: '필요한 모든 것이 이미 유리로.',
    description: 'shadcn/ui 전체 카탈로그를 Apple 디자인 언어에 맞게 재구성하고, 채팅·개발자 도구·완성형 블록까지 더했습니다.',
    viewAll: '전체 컴포넌트 보기',
    categories: {
      forms: '기본 및 폼',
      overlays: '오버레이 및 메뉴',
      navigation: '내비게이션 및 레이아웃',
      display: '피드백 및 표시',
      chat: '채팅 및 개발자',
      blocks: '블록',
    },
  },
  cta: {
    title: 'Liquid Glass로 만들기 시작하세요.',
    description: 'Provider를 추가하고 컴포넌트를 설치하면 macOS와 iOS 준비가 끝납니다.',
    primary: '시작하기',
    secondary: 'GitHub에서 Star',
  },
  footer: 'shadcn/ui, Base UI, Tailwind CSS, Motion으로 제작되었습니다.',
};

const zhTW: HomeMessages = {
  nav: { home: '首頁', docs: '文件', quickStart: '快速開始', components: '元件', blocks: '區塊', label: '主導覽' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: '將 Liquid Glass',
  titleAccent: '帶進每一個 shadcn 元件',
  description:
    '基於 shadcn/ui 的響應式 Liquid Glass 元件庫。桌面端遵循 macOS 的密度與互動，行動端自動切換 iOS 觸控形態，任何元件都能一條指令安裝。',
  primaryCta: '瀏覽元件',
  secondaryCta: 'Liquid Glass 指南',
  installHint: '一條指令安裝任意元件',
  copy: '複製指令',
  copied: '已複製',
  stage: {
    hint: '這裡的一切都是真實元件——拖動透明度滑桿，看所有玻璃表面即時變化。',
    searchPlaceholder: '搜尋',
    nowPlaying: '正在播放',
    track: '折射',
    artist: '玻璃樂團',
    controlCenter: '控制中心',
    wifi: 'Wi‑Fi',
    bluetooth: '藍牙',
    airdrop: 'AirDrop',
    segments: ['日', '週', '月'],
    notificationApp: '訊息',
    notificationTime: '現在',
    notificationTitle: '小米婭',
    notificationBody: '新的玻璃側邊欄也太好看了吧 🤩',
    weatherCity: '庫比蒂諾',
    weatherCondition: '大致晴朗',
    share: '分享',
    favorite: '收藏',
    more: '更多',
  },
  stats: [
    { value: '68', label: '個元件' },
    { value: '5', label: '個開箱即用區塊' },
    { value: '12', label: '種內建語言' },
    { value: '1', label: '條指令即可安裝' },
  ],
  features: {
    eyebrow: '為什麼選擇 Liquid Glass UI',
    title: '蘋果的材質，shadcn 的簡潔。',
    description: '尺寸與材質取自 Apple 官方設計稿，API 仍是你熟悉的 shadcn 寫法。',
    material: {
      title: '一種材質，從透明到色調',
      description:
        '所有表面共用同一個帶 SDF 邊緣折射的光學核心。透明度可全域調整，也可只作用於某個區域。',
      clear: '透明',
      regular: '標準',
      tinted: '色調',
    },
    responsive: {
      title: '依視口自動適配',
      description:
        '768px 以上為 macOS 密度，以下切換 iOS 觸控尺寸——選單與選擇器自動變為可下滑關閉的抽屜。',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: '一條指令安裝',
      description: '所有元件透過 shadcn Registry 分發，程式碼完全歸你所有，與 shadcn/ui 一致。',
    },
    i18n: {
      title: '內建 12 種語言',
      description: '每個元件自帶詞典，無需任何 i18n 框架，同時支援由右至左版面配置。',
    },
    motion: {
      title: '彈簧物理動效',
      description: '依 macOS 與 iOS 調校的 Motion 彈簧，自動遵循系統「減少動態效果」。',
    },
  },
  editor: {
    eyebrow: 'Vellum 富文本編輯器',
    title: 'Notion 式編輯體驗，玻璃打造。',
    description:
      '基於 Tiptap 3，作為單一區塊整體安裝：斜線選單、選區浮動工具列、區塊拖曳排序、表格、公式與四種圖表，另附唯讀算繪器用於發布展示。',
    docsCta: '了解 Vellum',
    loading: '正在載入編輯器…',
    features: [
      { title: '斜線選單', description: '輸入 / 即可插入任意區塊，從標題到圖表。' },
      { title: '浮動格式列', description: '選取文字彈出玻璃氣泡，設定樣式、顏色與連結。' },
      { title: '區塊拖曳', description: '按住區塊手把拖曳排序、複製或轉換類型。' },
      { title: '表格與版面', description: '表格、響應式分欄、提示卡片與折疊區塊。' },
      { title: '公式與程式碼', description: 'KaTeX 數學公式與語法突顯程式碼區塊。' },
      { title: '四種圖表', description: 'Mermaid、Excalidraw、心智圖與 draw.io，按需載入。' },
      { title: 'Markdown 互通', description: '貼上 Markdown 自動轉換，整篇匯入匯出。' },
      { title: '自有儲存空間', description: '上傳走你的儲存配接器，閱讀態算繪器負責展示。' },
    ],
    sample: {
      title: '產品發布筆記',
      intro: ['Vellum 支援', '粗體', '、', '螢光標記', '以及行內公式，例如 '],
      calloutTitle: '動手試試',
      calloutBody: '在空行輸入 /，或選取任意文字開啟玻璃格式列。',
      tasks: ['撰寫發布公告', '檢查淺色與深色模式', '發布到 Registry'],
      tableHeader: ['平台', '版面配置'],
      tableRows: [
        ['macOS', '行內工具列 · 懸停選單'],
        ['iOS', '底部抽屜 · 停靠格式列'],
      ],
      diagramHeading: '發布流程',
      flow: ['起草', '審查', '發布', '通過？'],
      mathLabel: '區塊公式：',
    },
  },
  gallery: {
    eyebrow: '元件',
    title: '你需要的一切，都已是玻璃。',
    description: '完整的 shadcn/ui 元件目錄依 Apple 設計語言重構，另有聊天、開發者工具與完整區塊。',
    viewAll: '檢視全部元件',
    categories: {
      forms: '基礎與表單',
      overlays: '浮層與選單',
      navigation: '導覽與版面',
      display: '回饋與展示',
      chat: '聊天與開發者',
      blocks: '區塊',
    },
  },
  cta: {
    title: '開始用 Liquid Glass 建構。',
    description: '接入 Provider，安裝元件，你的應用程式即刻適配 macOS 與 iOS。',
    primary: '快速開始',
    secondary: '在 GitHub 上 Star',
  },
  footer: '基於 shadcn/ui、Base UI、Tailwind CSS 與 Motion 建構。',
};

const es: HomeMessages = {
  nav: { home: 'Inicio', docs: 'Guía', quickStart: 'Inicio rápido', components: 'Componentes', blocks: 'Bloques', label: 'Principal' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: 'Liquid Glass,',
  titleAccent: 'para cada componente shadcn.',
  description:
    'Una biblioteca de componentes adaptable que lleva el Liquid Glass de Apple a shadcn/ui. Densidad macOS en escritorio, ergonomía táctil iOS en móvil — instala cualquier pieza con un comando.',
  primaryCta: 'Explorar componentes',
  secondaryCta: 'Guía de Liquid Glass',
  installHint: 'Instala cualquier componente',
  copy: 'Copiar comando',
  copied: 'Copiado',
  stage: {
    hint: 'Todo aquí es interactivo — arrastra el control de transparencia y observa cómo reacciona cada superficie.',
    searchPlaceholder: 'Buscar',
    nowPlaying: 'Reproduciendo',
    track: 'Refraction',
    artist: 'The Glass Ensemble',
    controlCenter: 'Centro de control',
    wifi: 'Wi‑Fi',
    bluetooth: 'Bluetooth',
    airdrop: 'AirDrop',
    segments: ['Día', 'Semana', 'Mes'],
    notificationApp: 'Mensajes',
    notificationTime: 'ahora',
    notificationTitle: 'Mia',
    notificationBody: 'La nueva barra lateral de cristal se ve increíble 🤩',
    weatherCity: 'Cupertino',
    weatherCondition: 'Mayormente soleado',
    share: 'Compartir',
    favorite: 'Favorito',
    more: 'Más',
  },
  stats: [
    { value: '68', label: 'Componentes' },
    { value: '5', label: 'Bloques listos' },
    { value: '12', label: 'Idiomas integrados' },
    { value: '1', label: 'Comando para instalar' },
  ],
  features: {
    eyebrow: 'Por qué Liquid Glass UI',
    title: 'El material de Apple, la simplicidad de shadcn.',
    description:
      'Medido a partir de los kits oficiales de Apple y conectado a las mismas props que ya conoces.',
    material: {
      title: 'Un solo material, de Claro a Tintado',
      description:
        'Un único núcleo óptico con refracción de borde SDF impulsa cada superficie. Ajusta la transparencia globalmente o en una sola región.',
      clear: 'Claro',
      regular: 'Estándar',
      tinted: 'Tintado',
    },
    responsive: {
      title: 'Adaptable por viewport',
      description:
        'Densidad macOS por encima de 768px, objetivos táctiles iOS por debajo — menús y selectores se convierten en cajones deslizables.',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: 'Instalación en un comando',
      description:
        'Cada componente se distribuye mediante shadcn Registry. Eres dueño del código, igual que en shadcn/ui.',
    },
    i18n: {
      title: '12 idiomas integrados',
      description:
        'Cada componente incluye su propio diccionario — sin necesidad de framework i18n, con soporte RTL.',
    },
    motion: {
      title: 'Física de resortes',
      description:
        'Resortes de Motion calibrados para macOS e iOS, respetando Reducir movimiento automáticamente.',
    },
  },
  editor: {
    eyebrow: 'Editor enriquecido Vellum',
    title: 'Un editor al estilo Notion, hecho de cristal.',
    description:
      'Basado en Tiptap 3 y distribuido como un solo bloque: comandos con barra, barra de formato flotante, bloques arrastrables, tablas, fórmulas y cuatro tipos de diagramas, más un renderizador de solo lectura.',
    docsCta: 'Explorar Vellum',
    loading: 'Cargando editor…',
    features: [
      { title: 'Comandos /', description: 'Escribe / para insertar cualquier bloque, de títulos a diagramas.' },
      { title: 'Barra flotante', description: 'Selecciona texto para abrir una burbuja de cristal con formato, colores y enlaces.' },
      { title: 'Arrastrar bloques', description: 'Usa el tirador para reordenar, duplicar o transformar bloques.' },
      { title: 'Tablas y diseños', description: 'Tablas, columnas adaptables, tarjetas destacadas y desplegables.' },
      { title: 'Fórmulas y código', description: 'Fórmulas KaTeX y bloques de código con resaltado de sintaxis.' },
      { title: 'Cuatro diagramas', description: 'Mermaid, Excalidraw, mapas mentales y draw.io bajo demanda.' },
      { title: 'Entrada y salida Markdown', description: 'Pega Markdown e importa o exporta documentos completos.' },
      { title: 'Tu almacenamiento', description: 'Las cargas pasan por tu adaptador; el renderizador muestra el resultado.' },
    ],
    sample: {
      title: 'Notas de lanzamiento',
      intro: ['Vellum admite ', 'negrita', ', ', 'resaltado', ' y fórmulas en línea como '],
      calloutTitle: 'Pruébalo',
      calloutBody: 'Escribe / en una línea vacía o selecciona texto para abrir la barra de cristal.',
      tasks: ['Redactar el anuncio', 'Revisar modo claro y oscuro', 'Publicar en el Registry'],
      tableHeader: ['Plataforma', 'Diseño'],
      tableRows: [
        ['macOS', 'Barra en línea · menús al pasar'],
        ['iOS', 'Cajones inferiores · barra fija'],
      ],
      diagramHeading: 'Flujo de publicación',
      flow: ['Borrador', 'Revisión', 'Publicar', '¿Aprobado?'],
      mathLabel: 'Fórmula en bloque:',
    },
  },
  gallery: {
    eyebrow: 'Componentes',
    title: 'Todo lo que necesitas, ya en cristal.',
    description:
      'El catálogo completo de shadcn/ui reconstruido con el lenguaje de diseño de Apple — además de chat, herramientas de desarrollo y bloques completos.',
    viewAll: 'Ver todos los componentes',
    categories: {
      forms: 'Básicos y formularios',
      overlays: 'Superposiciones y menús',
      navigation: 'Navegación y diseño',
      display: 'Feedback y visualización',
      chat: 'Chat y desarrollo',
      blocks: 'Bloques',
    },
  },
  cta: {
    title: 'Empieza a construir con Liquid Glass.',
    description:
      'Añade el provider, instala un componente y tu app estará lista para macOS e iOS.',
    primary: 'Comenzar',
    secondary: 'Dar estrella en GitHub',
  },
  footer: 'Construido con shadcn/ui, Base UI, Tailwind CSS y Motion.',
};

const fr: HomeMessages = {
  nav: { home: 'Accueil', docs: 'Docs', quickStart: 'Démarrage rapide', components: 'Composants', blocks: 'Blocs', label: 'Principal' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: 'Liquid Glass,',
  titleAccent: 'pour chaque composant shadcn.',
  description:
    'Une bibliothèque responsive qui apporte le Liquid Glass d’Apple à shadcn/ui. Densité macOS sur ordinateur, ergonomie tactile iOS sur mobile — installez chaque composant en une commande.',
  primaryCta: 'Parcourir les composants',
  secondaryCta: 'Guide Liquid Glass',
  installHint: 'Installer n’importe quel composant',
  copy: 'Copier la commande',
  copied: 'Copié',
  stage: {
    hint: 'Tout ici est réel — faites glisser le curseur de transparence et observez chaque surface réagir.',
    searchPlaceholder: 'Rechercher',
    nowPlaying: 'Lecture en cours',
    track: 'Refraction',
    artist: 'The Glass Ensemble',
    controlCenter: 'Centre de contrôle',
    wifi: 'Wi‑Fi',
    bluetooth: 'Bluetooth',
    airdrop: 'AirDrop',
    segments: ['Jour', 'Semaine', 'Mois'],
    notificationApp: 'Messages',
    notificationTime: 'maintenant',
    notificationTitle: 'Mia',
    notificationBody: 'La nouvelle barre latérale en verre est incroyable 🤩',
    weatherCity: 'Cupertino',
    weatherCondition: 'Plutôt ensoleillé',
    share: 'Partager',
    favorite: 'Favori',
    more: 'Plus',
  },
  stats: [
    { value: '68', label: 'Composants' },
    { value: '5', label: 'Blocs prêts à l’emploi' },
    { value: '12', label: 'Langues intégrées' },
    { value: '1', label: 'Commande d’installation' },
  ],
  features: {
    eyebrow: 'Pourquoi Liquid Glass UI',
    title: 'La matière d’Apple, la simplicité de shadcn.',
    description:
      'Mesuré d’après les kits officiels d’Apple et branché sur les mêmes props que vous connaissez déjà.',
    material: {
      title: 'Une matière, de Clair à Teinté',
      description:
        'Un noyau optique unique avec réfraction de bord SDF anime chaque surface. Ajustez la transparence globalement ou localement.',
      clear: 'Clair',
      regular: 'Standard',
      tinted: 'Teinté',
    },
    responsive: {
      title: 'Adaptatif selon le viewport',
      description:
        'Densité macOS au-dessus de 768px, cibles tactiles iOS en dessous — menus et sélecteurs deviennent des tiroirs glissables.',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: 'Installation en une commande',
      description:
        'Chaque composant est distribué via shadcn Registry. Le code vous appartient, exactement comme avec shadcn/ui.',
    },
    i18n: {
      title: '12 langues intégrées',
      description:
        'Chaque composant embarque son propre dictionnaire — aucun framework i18n requis, RTL inclus.',
    },
    motion: {
      title: 'Physique de ressort',
      description:
        'Ressorts Motion calibrés pour macOS et iOS, respectant automatiquement Réduire les animations.',
    },
  },
  editor: {
    eyebrow: 'Éditeur riche Vellum',
    title: 'Un éditeur façon Notion, tout en verre.',
    description:
      'Basé sur Tiptap 3 et livré en un seul bloc : commandes slash, barre de mise en forme flottante, glisser-déposer de blocs, tableaux, formules et quatre types de diagrammes, plus un moteur de rendu lecture seule.',
    docsCta: 'Découvrir Vellum',
    loading: 'Chargement de l’éditeur…',
    features: [
      { title: 'Commandes slash', description: 'Tapez / pour insérer n’importe quel bloc, des titres aux diagrammes.' },
      { title: 'Barre flottante', description: 'Sélectionnez du texte pour ouvrir une bulle de verre avec styles, couleurs et liens.' },
      { title: 'Glisser-déposer', description: 'Saisissez la poignée pour réorganiser, dupliquer ou convertir un bloc.' },
      { title: 'Tableaux et mises en page', description: 'Tableaux, colonnes adaptatives, encadrés et sections repliables.' },
      { title: 'Maths et code', description: 'Formules KaTeX et blocs de code avec coloration syntaxique.' },
      { title: 'Quatre diagrammes', description: 'Mermaid, Excalidraw, cartes mentales et draw.io chargés à la demande.' },
      { title: 'Import/Export Markdown', description: 'Collez du Markdown, importez ou exportez des documents entiers.' },
      { title: 'Votre stockage', description: 'Les téléversements passent par votre adaptateur ; le lecteur affiche le rendu.' },
    ],
    sample: {
      title: 'Notes de lancement',
      intro: ['Vellum prend en charge le ', 'gras', ', le ', 'surlignage', ' et les formules en ligne comme '],
      calloutTitle: 'Essayez',
      calloutBody: 'Tapez / sur une ligne vide ou sélectionnez du texte pour ouvrir la barre de verre.',
      tasks: ['Rédiger l’annonce', 'Vérifier les modes clair et sombre', 'Publier sur le Registry'],
      tableHeader: ['Plateforme', 'Mise en page'],
      tableRows: [
        ['macOS', 'Barre en ligne · menus au survol'],
        ['iOS', 'Tiroirs inférieurs · barre ancrée'],
      ],
      diagramHeading: 'Flux de publication',
      flow: ['Brouillon', 'Revue', 'Publier', 'Approuvé ?'],
      mathLabel: 'Formule en bloc :',
    },
  },
  gallery: {
    eyebrow: 'Composants',
    title: 'Tout ce qu’il vous faut, déjà en verre.',
    description:
      'Tout le catalogue shadcn/ui reconstruit dans le langage d’Apple — plus chat, outils développeur et blocs complets.',
    viewAll: 'Voir tous les composants',
    categories: {
      forms: 'Bases et formulaires',
      overlays: 'Superpositions et menus',
      navigation: 'Navigation et mise en page',
      display: 'Retour et affichage',
      chat: 'Chat et développeur',
      blocks: 'Blocs',
    },
  },
  cta: {
    title: 'Commencez à créer avec Liquid Glass.',
    description:
      'Ajoutez le provider, installez un composant, et votre app est prête pour macOS et iOS.',
    primary: 'Commencer',
    secondary: 'Mettre une étoile sur GitHub',
  },
  footer: 'Construit avec shadcn/ui, Base UI, Tailwind CSS et Motion.',
};

const de: HomeMessages = {
  nav: { home: 'Start', docs: 'Doku', quickStart: 'Schnellstart', components: 'Komponenten', blocks: 'Blöcke', label: 'Hauptmenü' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: 'Liquid Glass,',
  titleAccent: 'für jede shadcn-Komponente.',
  description:
    'Eine responsive Komponentenbibliothek, die Apples Liquid Glass in shadcn/ui bringt. macOS-Dichte auf dem Desktop, iOS-Touch-Ergonomie mobil — jede Komponente mit einem Befehl installierbar.',
  primaryCta: 'Komponenten entdecken',
  secondaryCta: 'Liquid-Glass-Leitfaden',
  installHint: 'Beliebige Komponente installieren',
  copy: 'Befehl kopieren',
  copied: 'Kopiert',
  stage: {
    hint: 'Alles hier ist live — ziehe den Transparenz-Regler und sieh, wie jede Oberfläche reagiert.',
    searchPlaceholder: 'Suchen',
    nowPlaying: 'Läuft gerade',
    track: 'Refraction',
    artist: 'The Glass Ensemble',
    controlCenter: 'Kontrollzentrum',
    wifi: 'WLAN',
    bluetooth: 'Bluetooth',
    airdrop: 'AirDrop',
    segments: ['Tag', 'Woche', 'Monat'],
    notificationApp: 'Nachrichten',
    notificationTime: 'jetzt',
    notificationTitle: 'Mia',
    notificationBody: 'Die neue Glas-Seitenleiste sieht unfassbar gut aus 🤩',
    weatherCity: 'Cupertino',
    weatherCondition: 'Überwiegend sonnig',
    share: 'Teilen',
    favorite: 'Favorit',
    more: 'Mehr',
  },
  stats: [
    { value: '68', label: 'Komponenten' },
    { value: '5', label: 'Fertige Blöcke' },
    { value: '12', label: 'Integrierte Sprachen' },
    { value: '1', label: 'Befehl zur Installation' },
  ],
  features: {
    eyebrow: 'Warum Liquid Glass UI',
    title: 'Apples Material, shadcns Einfachheit.',
    description:
      'Aus Apples offiziellen Design-Kits vermessen und an dieselben Props angebunden, die du bereits kennst.',
    material: {
      title: 'Ein Material, von Klar bis Getönt',
      description:
        'Ein einziger optischer Kernel mit SDF-Kantenbrechung steuert jede Fläche. Steuere Transparenz global oder lokal.',
      clear: 'Klar',
      regular: 'Standard',
      tinted: 'Getönt',
    },
    responsive: {
      title: 'Responsiv nach Viewport',
      description:
        'macOS-Dichte ab 768px, iOS-Touch-Ziele darunter — Menüs und Auswahlfelder werden zu wischbaren Drawern.',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: 'Ein-Befehl-Installation',
      description:
        'Jede Komponente kommt über das shadcn Registry. Der Code gehört dir, genau wie bei shadcn/ui.',
    },
    i18n: {
      title: '12 Sprachen integriert',
      description:
        'Jede Komponente bringt ihr eigenes Wörterbuch mit — kein i18n-Framework nötig, RTL inklusive.',
    },
    motion: {
      title: 'Federphysik',
      description:
        'Auf macOS und iOS abgestimmte Motion-Federn, die „Bewegung reduzieren“ automatisch respektieren.',
    },
  },
  editor: {
    eyebrow: 'Vellum Rich-Text-Editor',
    title: 'Ein Editor im Notion-Stil, aus Glas.',
    description:
      'Auf Tiptap 3 aufgebaut und als einzelner Block geliefert: Slash-Befehle, schwebende Formatierungsleiste, Drag-and-Drop-Blöcke, Tabellen, Mathe und vier Diagrammtypen — plus schreibgeschützter Renderer.',
    docsCta: 'Vellum entdecken',
    loading: 'Editor wird geladen…',
    features: [
      { title: 'Slash-Befehle', description: 'Tippe /, um jeden Block von Überschriften bis Diagrammen einzufügen.' },
      { title: 'Schwebende Toolbar', description: 'Text markieren für eine Glas-Blase mit Stilen, Farben und Links.' },
      { title: 'Drag & Drop', description: 'Blöcke am Griff neu anordnen, duplizieren oder umwandeln.' },
      { title: 'Tabellen & Layouts', description: 'Tabellen, responsive Spalten, Callouts und Aufklappblöcke.' },
      { title: 'Mathe & Code', description: 'KaTeX-Formeln und Codeblöcke mit Syntaxhervorhebung.' },
      { title: 'Vier Diagrammtypen', description: 'Mermaid, Excalidraw, Mindmaps und draw.io bei Bedarf geladen.' },
      { title: 'Markdown-Im-/Export', description: 'Markdown einfügen sowie ganze Dokumente importieren und exportieren.' },
      { title: 'Dein Speicher', description: 'Uploads laufen über deinen Adapter; der Renderer zeigt das Ergebnis.' },
    ],
    sample: {
      title: 'Release-Notizen',
      intro: ['Vellum unterstützt ', 'Fettdruck', ', ', 'Hervorhebungen', ' und Inline-Formeln wie '],
      calloutTitle: 'Ausprobieren',
      calloutBody: 'Tippe / in einer leeren Zeile oder markiere Text für die Glas-Formatleiste.',
      tasks: ['Ankündigung schreiben', 'Hell- & Dunkelmodus prüfen', 'Im Registry veröffentlichen'],
      tableHeader: ['Plattform', 'Layout'],
      tableRows: [
        ['macOS', 'Inline-Toolbar · Hover-Menüs'],
        ['iOS', 'Bottom-Drawer · angedockte Leiste'],
      ],
      diagramHeading: 'Release-Ablauf',
      flow: ['Entwurf', 'Review', 'Veröffentlichen', 'Freigegeben?'],
      mathLabel: 'Block-Formel:',
    },
  },
  gallery: {
    eyebrow: 'Komponenten',
    title: 'Alles was du brauchst, schon aus Glas.',
    description:
      'Der gesamte shadcn/ui-Katalog in Apples Designsprache neu gebaut — plus Chat, Entwicklertools und fertige Blöcke.',
    viewAll: 'Alle Komponenten ansehen',
    categories: {
      forms: 'Basis & Formulare',
      overlays: 'Overlays & Menüs',
      navigation: 'Navigation & Layout',
      display: 'Feedback & Anzeige',
      chat: 'Chat & Entwickler',
      blocks: 'Blöcke',
    },
  },
  cta: {
    title: 'Starte jetzt mit Liquid Glass.',
    description:
      'Provider einbinden, Komponente installieren — schon ist deine App bereit für macOS und iOS.',
    primary: 'Loslegen',
    secondary: 'Auf GitHub markieren',
  },
  footer: 'Erstellt mit shadcn/ui, Base UI, Tailwind CSS und Motion.',
};

const pt: HomeMessages = {
  nav: { home: 'Início', docs: 'Docs', quickStart: 'Início rápido', components: 'Componentes', blocks: 'Blocos', label: 'Principal' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: 'Liquid Glass,',
  titleAccent: 'para cada componente shadcn.',
  description:
    'Uma biblioteca responsiva que traz o Liquid Glass da Apple para o shadcn/ui. Densidade macOS no desktop, ergonomia tátil iOS no celular — instale qualquer item com um comando.',
  primaryCta: 'Explorar componentes',
  secondaryCta: 'Guia Liquid Glass',
  installHint: 'Instale qualquer componente',
  copy: 'Copiar comando',
  copied: 'Copiado',
  stage: {
    hint: 'Tudo aqui é real — arraste o controle de transparência e veja cada superfície reagir.',
    searchPlaceholder: 'Pesquisar',
    nowPlaying: 'Tocando agora',
    track: 'Refraction',
    artist: 'The Glass Ensemble',
    controlCenter: 'Central de Controle',
    wifi: 'Wi‑Fi',
    bluetooth: 'Bluetooth',
    airdrop: 'AirDrop',
    segments: ['Dia', 'Semana', 'Mês'],
    notificationApp: 'Mensagens',
    notificationTime: 'agora',
    notificationTitle: 'Mia',
    notificationBody: 'A nova barra lateral de vidro ficou surreal 🤩',
    weatherCity: 'Cupertino',
    weatherCondition: 'Predominantemente ensolarado',
    share: 'Compartilhar',
    favorite: 'Favorito',
    more: 'Mais',
  },
  stats: [
    { value: '68', label: 'Componentes' },
    { value: '5', label: 'Blocos prontos' },
    { value: '12', label: 'Idiomas integrados' },
    { value: '1', label: 'Comando para instalar' },
  ],
  features: {
    eyebrow: 'Por que Liquid Glass UI',
    title: 'O material da Apple, a simplicidade do shadcn.',
    description:
      'Medido dos kits oficiais da Apple e ligado às mesmas props que você já conhece.',
    material: {
      title: 'Um material, de Claro a Colorido',
      description:
        'Um único núcleo óptico com refração de borda SDF move cada superfície. Ajuste a transparência globalmente ou em uma área.',
      clear: 'Claro',
      regular: 'Padrão',
      tinted: 'Colorido',
    },
    responsive: {
      title: 'Responsivo por viewport',
      description:
        'Densidade macOS acima de 768px, alvos táteis iOS abaixo — menus e selects viram gavetas deslizáveis.',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: 'Instalação em um comando',
      description:
        'Cada componente é distribuído via shadcn Registry. O código é seu, exatamente como no shadcn/ui.',
    },
    i18n: {
      title: '12 idiomas integrados',
      description:
        'Cada componente traz seu próprio dicionário — sem framework i18n, com suporte a RTL.',
    },
    motion: {
      title: 'Física de mola',
      description:
        'Molas do Motion calibradas para macOS e iOS, respeitando Reduzir Movimento automaticamente.',
    },
  },
  editor: {
    eyebrow: 'Editor de texto rico Vellum',
    title: 'Um editor estilo Notion, feito de vidro.',
    description:
      'Baseado em Tiptap 3 e entregue como um único bloco: comandos de barra, barra flutuante, blocos arrastáveis, tabelas, fórmulas e quatro tipos de diagramas, além de um renderizador somente leitura.',
    docsCta: 'Explorar Vellum',
    loading: 'Carregando editor…',
    features: [
      { title: 'Comandos /', description: 'Digite / para inserir qualquer bloco, de títulos a diagramas.' },
      { title: 'Barra flutuante', description: 'Selecione texto para abrir uma bolha de vidro com estilos, cores e links.' },
      { title: 'Arrastar blocos', description: 'Use a alça para reordenar, duplicar ou converter blocos.' },
      { title: 'Tabelas e layouts', description: 'Tabelas, colunas responsivas, avisos e blocos recolhíveis.' },
      { title: 'Fórmulas e código', description: 'Fórmulas KaTeX e blocos de código com destaque de sintaxe.' },
      { title: 'Quatro diagramas', description: 'Mermaid, Excalidraw, mapas mentais e draw.io sob demanda.' },
      { title: 'Entrada e saída Markdown', description: 'Cole Markdown e importe ou exporte documentos inteiros.' },
      { title: 'Seu armazenamento', description: 'Uploads passam pelo seu adaptador; o renderizador exibe o resultado.' },
    ],
    sample: {
      title: 'Notas de lançamento',
      intro: ['Vellum suporta ', 'negrito', ', ', 'destaque', ' e fórmulas em linha como '],
      calloutTitle: 'Experimente',
      calloutBody: 'Digite / em uma linha vazia ou selecione texto para abrir a barra de vidro.',
      tasks: ['Redigir o anúncio', 'Revisar modo claro e escuro', 'Publicar no Registry'],
      tableHeader: ['Plataforma', 'Layout'],
      tableRows: [
        ['macOS', 'Barra em linha · menus ao passar'],
        ['iOS', 'Gavetas inferiores · barra fixa'],
      ],
      diagramHeading: 'Fluxo de lançamento',
      flow: ['Rascunho', 'Revisão', 'Publicar', 'Aprovado?'],
      mathLabel: 'Fórmula em bloco:',
    },
  },
  gallery: {
    eyebrow: 'Componentes',
    title: 'Tudo o que você precisa, já em vidro.',
    description:
      'O catálogo completo do shadcn/ui recriado na linguagem da Apple — além de chat, ferramentas dev e blocos completos.',
    viewAll: 'Ver todos os componentes',
    categories: {
      forms: 'Básicos e formulários',
      overlays: 'Sobreposições e menus',
      navigation: 'Navegação e layout',
      display: 'Feedback e exibição',
      chat: 'Chat e desenvolvedor',
      blocks: 'Blocos',
    },
  },
  cta: {
    title: 'Comece a construir com Liquid Glass.',
    description:
      'Adicione o provider, instale um componente e seu app estará pronto para macOS e iOS.',
    primary: 'Começar',
    secondary: 'Dar estrela no GitHub',
  },
  footer: 'Construído com shadcn/ui, Base UI, Tailwind CSS e Motion.',
};

const ru: HomeMessages = {
  nav: { home: 'Главная', docs: 'Гид', quickStart: 'Быстрый старт', components: 'Компоненты', blocks: 'Блоки', label: 'Главное' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: 'Liquid Glass,',
  titleAccent: 'для каждого компонента shadcn.',
  description:
    'Адаптивная библиотека компонентов, переносящая Apple Liquid Glass в shadcn/ui. Плотность macOS на десктопе, сенсорная эргономика iOS на мобильных — установка любой части одной командой.',
  primaryCta: 'Обзор компонентов',
  secondaryCta: 'Руководство Liquid Glass',
  installHint: 'Установка любого компонента',
  copy: 'Копировать команду',
  copied: 'Скопировано',
  stage: {
    hint: 'Здесь всё интерактивно — перетаскивайте ползунок прозрачности и наблюдайте за реакцией стекла.',
    searchPlaceholder: 'Поиск',
    nowPlaying: 'Сейчас играет',
    track: 'Refraction',
    artist: 'The Glass Ensemble',
    controlCenter: 'Пункт управления',
    wifi: 'Wi‑Fi',
    bluetooth: 'Bluetooth',
    airdrop: 'AirDrop',
    segments: ['День', 'Неделя', 'Месяц'],
    notificationApp: 'Сообщения',
    notificationTime: 'сейчас',
    notificationTitle: 'Мия',
    notificationBody: 'Новая стеклянная боковая панель выглядит потрясающе 🤩',
    weatherCity: 'Купертино',
    weatherCondition: 'Преимущественно солнечно',
    share: 'Поделиться',
    favorite: 'Избранное',
    more: 'Ещё',
  },
  stats: [
    { value: '68', label: 'Компонентов' },
    { value: '5', label: 'Готовых блоков' },
    { value: '12', label: 'Встроенных языков' },
    { value: '1', label: 'Команда установки' },
  ],
  features: {
    eyebrow: 'Почему Liquid Glass UI',
    title: 'Материал Apple, простота shadcn.',
    description:
      'Сверено по официальным UI-китам Apple и подключено к привычным вам пропсам shadcn.',
    material: {
      title: 'Единый материал: от прозрачного к тонированному',
      description:
        'Общее оптическое ядро с SDF-преломлением краёв управляет всеми поверхностями. Настраивайте прозрачность глобально или локально.',
      clear: 'Прозрачный',
      regular: 'Обычный',
      tinted: 'Тонированный',
    },
    responsive: {
      title: 'Адаптация по экрану',
      description:
        'Плотность macOS от 768px и сенсорные размеры iOS ниже — меню и списки превращаются в свайп-шторки.',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: 'Установка одной командой',
      description:
        'Каждый компонент поставляется через shadcn Registry. Код полностью ваш, как в shadcn/ui.',
    },
    i18n: {
      title: '12 языков из коробки',
      description:
        'Каждый компонент содержит собственный словарь — без i18n-фреймворка и с поддержкой RTL.',
    },
    motion: {
      title: 'Пружинная физика',
      description:
        'Пружины Motion, настроенные под macOS и iOS, автоматически учитывают Reduce Motion.',
    },
  },
  editor: {
    eyebrow: 'Редактор Vellum',
    title: 'Редактор в стиле Notion, сделанный из стекла.',
    description:
      'На базе Tiptap 3 и в виде единого блока: слэш-команды, плавающая панель форматирования, перетаскивание блоков, таблицы, формулы и четыре вида диаграмм — плюс рендерер только для чтения.',
    docsCta: 'Изучить Vellum',
    loading: 'Загрузка редактора…',
    features: [
      { title: 'Слэш-команды', description: 'Введите /, чтобы вставить любой блок — от заголовка до схемы.' },
      { title: 'Плавающая панель', description: 'Выделите текст, чтобы открыть стеклянную панель стилей и ссылок.' },
      { title: 'Перетаскивание блоков', description: 'Тяните за маркер для сортировки, копирования или смены типа.' },
      { title: 'Таблицы и макеты', description: 'Таблицы, адаптивные колонки, выноски и раскрывающиеся блоки.' },
      { title: 'Формулы и код', description: 'Формулы KaTeX и блоки кода с подсветкой синтаксиса.' },
      { title: 'Четыре типа диаграмм', description: 'Mermaid, Excalidraw, интеллект-карты и draw.io по требованию.' },
      { title: 'Импорт и экспорт Markdown', description: 'Вставляйте Markdown и экспортируйте целые документы.' },
      { title: 'Ваше хранилище', description: 'Загрузки идут через ваш адаптер, а рендерер отображает результат.' },
    ],
    sample: {
      title: 'Заметки о релизе',
      intro: ['Vellum поддерживает ', 'жирный', ', ', 'выделение', ' и встроенные формулы, например '],
      calloutTitle: 'Попробуйте',
      calloutBody: 'Введите / на пустой строке или выделите текст, чтобы открыть стеклянную панель.',
      tasks: ['Написать анонс', 'Проверить светлую и тёмную темы', 'Опубликовать в Registry'],
      tableHeader: ['Платформа', 'Макет'],
      tableRows: [
        ['macOS', 'Встроенная панель · меню по наведению'],
        ['iOS', 'Нижние шторки · закреплённая панель'],
      ],
      diagramHeading: 'Процесс релиза',
      flow: ['Черновик', 'Ревью', 'Публикация', 'Одобрено?'],
      mathLabel: 'Блочная формула:',
    },
  },
  gallery: {
    eyebrow: 'Компоненты',
    title: 'Всё, что нужно — уже из стекла.',
    description:
      'Полный каталог shadcn/ui на языке дизайна Apple — плюс чат, инструменты разработчика и готовые блоки.',
    viewAll: 'Все компоненты',
    categories: {
      forms: 'Базовые и формы',
      overlays: 'Оверлеи и меню',
      navigation: 'Навигация и макет',
      display: 'Обратная связь и отображение',
      chat: 'Чат и разработка',
      blocks: 'Блоки',
    },
  },
  cta: {
    title: 'Начните создавать с Liquid Glass.',
    description:
      'Подключите провайдер, установите компонент — и приложение готово к macOS и iOS.',
    primary: 'Начать',
    secondary: 'Поставить звезду на GitHub',
  },
  footer: 'Создано с помощью shadcn/ui, Base UI, Tailwind CSS и Motion.',
};

const it: HomeMessages = {
  nav: { home: 'Home', docs: 'Guida', quickStart: 'Avvio rapido', components: 'Componenti', blocks: 'Blocchi', label: 'Principale' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: 'Liquid Glass,',
  titleAccent: 'per ogni componente shadcn.',
  description:
    'Una libreria di componenti responsive che porta il Liquid Glass di Apple in shadcn/ui. Densità macOS su desktop, ergonomia touch iOS su mobile — installa qualsiasi componente con un comando.',
  primaryCta: 'Esplora i componenti',
  secondaryCta: 'Guida Liquid Glass',
  installHint: 'Installa qualsiasi componente',
  copy: 'Copia comando',
  copied: 'Copiato',
  stage: {
    hint: 'Tutto qui è reale — trascina il cursore della trasparenza e guarda reagire ogni superficie.',
    searchPlaceholder: 'Cerca',
    nowPlaying: 'In riproduzione',
    track: 'Refraction',
    artist: 'The Glass Ensemble',
    controlCenter: 'Centro di controllo',
    wifi: 'Wi‑Fi',
    bluetooth: 'Bluetooth',
    airdrop: 'AirDrop',
    segments: ['Giorno', 'Settimana', 'Mese'],
    notificationApp: 'Messaggi',
    notificationTime: 'ora',
    notificationTitle: 'Mia',
    notificationBody: 'La nuova barra laterale in vetro è stupenda 🤩',
    weatherCity: 'Cupertino',
    weatherCondition: 'Prevalentemente soleggiato',
    share: 'Condividi',
    favorite: 'Preferito',
    more: 'Altro',
  },
  stats: [
    { value: '68', label: 'Componenti' },
    { value: '5', label: 'Blocchi pronti' },
    { value: '12', label: 'Lingue integrate' },
    { value: '1', label: 'Comando di installazione' },
  ],
  features: {
    eyebrow: 'Perché Liquid Glass UI',
    title: 'Il materiale di Apple, la semplicità di shadcn.',
    description:
      'Misurato dai design kit ufficiali di Apple e collegato alle stesse prop che già conosci.',
    material: {
      title: 'Un solo materiale, da Chiaro a Colorato',
      description:
        'Un unico kernel ottico con rifrazione SDF dei bordi guida ogni superficie. Regola la trasparenza globalmente o su una singola area.',
      clear: 'Chiaro',
      regular: 'Standard',
      tinted: 'Colorato',
    },
    responsive: {
      title: 'Responsive per viewport',
      description:
        'Densità macOS sopra 768px, aree touch iOS sotto — menu e select diventano drawer scorrevoli.',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: 'Installazione in un comando',
      description:
        'Ogni componente è distribuito via shadcn Registry. Il codice resta tuo, proprio come con shadcn/ui.',
    },
    i18n: {
      title: '12 lingue integrate',
      description:
        'Ogni componente include il proprio dizionario — nessun framework i18n necessario, RTL incluso.',
    },
    motion: {
      title: 'Fisica a molla',
      description:
        'Molle Motion tarate per macOS e iOS, con rispetto automatico di Riduci movimento.',
    },
  },
  editor: {
    eyebrow: 'Editor di testo ricco Vellum',
    title: 'Un editor in stile Notion, fatto di vetro.',
    description:
      'Basato su Tiptap 3 e fornito come blocco unico: comandi slash, barra di formattazione fluttuante, blocchi trascinabili, tabelle, matematica e quattro tipi di diagrammi — più un renderer di sola lettura.',
    docsCta: 'Scopri Vellum',
    loading: 'Caricamento editor…',
    features: [
      { title: 'Comandi slash', description: 'Digita / per inserire qualsiasi blocco, dai titoli ai diagrammi.' },
      { title: 'Toolbar fluttuante', description: 'Seleziona del testo per aprire una bolla di vetro con stili, colori e link.' },
      { title: 'Trascina blocchi', description: 'Usa la maniglia per riordinare, duplicare o convertire i blocchi.' },
      { title: 'Tabelle e layout', description: 'Tabelle, colonne responsive, callout e blocchi espandibili.' },
      { title: 'Formule e codice', description: 'Formule KaTeX e blocchi di codice con evidenziazione sintassi.' },
      { title: 'Quattro diagrammi', description: 'Mermaid, Excalidraw, mappe mentali e draw.io su richiesta.' },
      { title: 'Markdown in/out', description: 'Incolla Markdown, importa o esporta interi documenti.' },
      { title: 'Il tuo storage', description: 'Gli upload passano dal tuo adapter; il renderer mostra il risultato.' },
    ],
    sample: {
      title: 'Note di rilascio',
      intro: ['Vellum supporta ', 'grassetto', ', ', 'evidenziazione', ' e formule in linea come '],
      calloutTitle: 'Provalo',
      calloutBody: 'Digita / su una riga vuota o seleziona del testo per aprire la barra in vetro.',
      tasks: ['Scrivere l’annuncio', 'Verificare modalità chiara e scura', 'Pubblicare nel Registry'],
      tableHeader: ['Piattaforma', 'Layout'],
      tableRows: [
        ['macOS', 'Toolbar in linea · menu al passaggio'],
        ['iOS', 'Drawer inferiori · barra ancorata'],
      ],
      diagramHeading: 'Flusso di rilascio',
      flow: ['Bozza', 'Revisione', 'Pubblica', 'Approvato?'],
      mathLabel: 'Formula a blocco:',
    },
  },
  gallery: {
    eyebrow: 'Componenti',
    title: 'Tutto ciò che serve, già in vetro.',
    description:
      'L’intero catalogo shadcn/ui ricostruito nel linguaggio Apple — più chat, strumenti dev e blocchi completi.',
    viewAll: 'Vedi tutti i componenti',
    categories: {
      forms: 'Base e moduli',
      overlays: 'Overlay e menu',
      navigation: 'Navigazione e layout',
      display: 'Feedback e visualizzazione',
      chat: 'Chat e sviluppatori',
      blocks: 'Blocchi',
    },
  },
  cta: {
    title: 'Inizia a costruire con Liquid Glass.',
    description:
      'Aggiungi il provider, installa un componente e la tua app è pronta per macOS e iOS.',
    primary: 'Inizia ora',
    secondary: 'Metti una stella su GitHub',
  },
  footer: 'Costruito con shadcn/ui, Base UI, Tailwind CSS e Motion.',
};

const ar: HomeMessages = {
  nav: { home: 'الرئيسية', docs: 'الدليل', quickStart: 'البداية السريعة', components: 'المكونات', blocks: 'القوالب', label: 'القائمة الرئيسية' },
  badge: 'macOS & iOS · shadcn Registry',
  titleLead: 'Liquid Glass،',
  titleAccent: 'لكل مكوّن من shadcn.',
  description:
    'مكتبة مكونات متجاوبة تنقل مادة Liquid Glass من Apple إلى shadcn/ui. كثافة macOS على سطح المكتب، وراحة اللمس في iOS على الجوال — ثبّت أي مكوّن بأمر واحد.',
  primaryCta: 'تصفح المكونات',
  secondaryCta: 'دليل Liquid Glass',
  installHint: 'ثبّت أي مكوّن بأمر واحد',
  copy: 'نسخ الأمر',
  copied: 'تم النسخ',
  stage: {
    hint: 'كل ما هنا تفاعلي — اسحب شريط الشفافية وشاهد استجابة كل سطح زجاجي فورًا.',
    searchPlaceholder: 'بحث',
    nowPlaying: 'قيد التشغيل',
    track: 'Refraction',
    artist: 'The Glass Ensemble',
    controlCenter: 'مركز التحكم',
    wifi: 'Wi‑Fi',
    bluetooth: 'Bluetooth',
    airdrop: 'AirDrop',
    segments: ['يوم', 'أسبوع', 'شهر'],
    notificationApp: 'الرسائل',
    notificationTime: 'الآن',
    notificationTitle: 'ميا',
    notificationBody: 'الشريط الجانبي الزجاجي الجديد مذهل للغاية 🤩',
    weatherCity: 'كوبرتينو',
    weatherCondition: 'مشمس غالبًا',
    share: 'مشاركة',
    favorite: 'مفضلة',
    more: 'المزيد',
  },
  stats: [
    { value: '68', label: 'مكوّنًا' },
    { value: '5', label: 'قوالب جاهزة' },
    { value: '12', label: 'لغة مدمجة' },
    { value: '1', label: 'أمر للتثبيت' },
  ],
  features: {
    eyebrow: 'لماذا Liquid Glass UI',
    title: 'مادة Apple، وبساطة shadcn.',
    description:
      'مقاسة بدقة من حزم تصميم Apple الرسمية ومتصلة بنفس الخصائص التي تعرفها بالفعل.',
    material: {
      title: 'مادة واحدة، من الشفاف إلى الملوّن',
      description:
        'نواة بصرية موحّدة بانكسار حواف SDF تقود كل سطح. اضبط الشفافية عالميًا أو على منطقة محددة.',
      clear: 'شفاف',
      regular: 'قياسي',
      tinted: 'ملوّن',
    },
    responsive: {
      title: 'متجاوبة حسب حجم الشاشة',
      description:
        'كثافة macOS فوق 768px وأهداف لمس iOS دونها — تتحول القوائم والاختيارات تلقائيًا إلى أدراج قابلة للسحب.',
      desktop: 'macOS',
      mobile: 'iOS',
    },
    registry: {
      title: 'تثبيت بأمر واحد',
      description:
        'يُوزَّع كل مكوّن عبر shadcn Registry. الشيفرة ملكك بالكامل تمامًا كما في shadcn/ui.',
    },
    i18n: {
      title: '12 لغة مدمجة',
      description:
        'يحمل كل مكوّن قاموسه الخاص دون الحاجة لأي إطار ترجمة، مع دعم كامل لاتجاه RTL.',
    },
    motion: {
      title: 'فيزياء النوابض',
      description:
        'حركات Motion مضبوطة وفق macOS وiOS وتراعي تلقائيًا تفضيل تقليل الحركة.',
    },
  },
  editor: {
    eyebrow: 'محرر النصوص المنسقة Vellum',
    title: 'محرر بأسلوب Notion، مصنوع من الزجاج.',
    description:
      'مبني على Tiptap 3 ومتاح كقالب واحد: أوامر الخط المائل، شريط تنسيق عائم، سحب وإفلات للكتل، جداول، معادلات رياضية وأربعة أنواع مخططات، إضافة إلى عارض للقراءة فقط.',
    docsCta: 'استكشف Vellum',
    loading: 'جارٍ تحميل المحرر…',
    features: [
      { title: 'أوامر /', description: 'اكتب / لإدراج أي كتلة من العناوين حتى المخططات.' },
      { title: 'شريط أدوات عائم', description: 'حدّد النص لظهور فقاعة زجاجية للتنسيق والألوان والروابط.' },
      { title: 'سحب وإفلات الكتل', description: 'اسحب المقبض لإعادة الترتيب أو التكرار أو تحويل النوع.' },
      { title: 'جداول وتخطيطات', description: 'جداول، أعمدة متجاوبة، بطاقات تنبيه وكتل قابلة للطي.' },
      { title: 'معادلات وشيفرة', description: 'معادلات KaTeX وكتل شيفرة بتمييز صياغي.' },
      { title: 'أربعة أنواع مخططات', description: 'Mermaid وExcalidraw والخرائط الذهنية وdraw.io عند الطلب.' },
      { title: 'استيراد وتصدير Markdown', description: 'الصق Markdown أو استورد وصدّر مستندات كاملة.' },
      { title: 'تخزينك الخاص', description: 'تمر الرفوعات عبر محوّلك الخاص ويعرض القارئ النتيجة.' },
    ],
    sample: {
      title: 'ملاحظات إطلاق المنتج',
      intro: ['يدعم Vellum ', 'الخط العريض', ' و', 'التمييز', ' والمعادلات المضمّنة مثل '],
      calloutTitle: 'جرّبه الآن',
      calloutBody: 'اكتب / في سطر فارغ أو حدّد أي نص لفتح شريط التنسيق الزجاجي.',
      tasks: ['صياغة إعلان الإطلاق', 'مراجعة الوضع الفاتح والداكن', 'النشر في Registry'],
      tableHeader: ['المنصة', 'التخطيط'],
      tableRows: [
        ['macOS', 'شريط أدوات مضمّن · قوائم عند التمرير'],
        ['iOS', 'أدراج سفلية · شريط تنسيق مثبّت'],
      ],
      diagramHeading: 'مسار الإطلاق',
      flow: ['مسودة', 'مراجعة', 'نشر', 'معتمد؟'],
      mathLabel: 'معادلة مستقلة:',
    },
  },
  gallery: {
    eyebrow: 'المكونات',
    title: 'كل ما تحتاجه، أصبح زجاجيًا بالفعل.',
    description:
      'كتالوج shadcn/ui الكامل مُعاد بناؤه بلغة تصميم Apple، مع مكونات المحادثة وأدوات المطورين والقوالب الجاهزة.',
    viewAll: 'عرض جميع المكونات',
    categories: {
      forms: 'الأساسيات والنماذج',
      overlays: 'النوافذ المنبثقة والقوائم',
      navigation: 'التنقل والتخطيط',
      display: 'التنبيهات والعرض',
      chat: 'المحادثة والمطورون',
      blocks: 'القوالب',
    },
  },
  cta: {
    title: 'ابدأ البناء باستخدام Liquid Glass.',
    description:
      'أضف المزوّد وثبّت مكوّنًا واحدًا ليصبح تطبيقك جاهزًا لنظامي macOS وiOS.',
    primary: 'ابدأ الآن',
    secondary: 'أضف نجمة على GitHub',
  },
  footer: 'مبني باستخدام shadcn/ui وBase UI وTailwind CSS وMotion.',
};

export const HOME_MESSAGES: Record<AppLocale, HomeMessages> = {
  en,
  zh,
  'zh-TW': zhTW,
  ja,
  ko,
  es,
  fr,
  de,
  pt,
  ru,
  it,
  ar,
};

/** Component slugs per gallery category (`/docs/components/<slug>` or `/docs/blocks/<slug>`). */
export const HOME_CATEGORIES: Array<{
  key: HomeCategoryKey;
  base: 'components' | 'blocks';
  items: Array<{ slug: string; name: string }>;
}> = [
  {
    key: 'forms',
    base: 'components',
    items: [
      { slug: 'button', name: 'Button' },
      { slug: 'input', name: 'Input' },
      { slug: 'select', name: 'Select' },
      { slug: 'combobox', name: 'Combobox' },
      { slug: 'switch', name: 'Switch' },
      { slug: 'slider', name: 'Slider' },
      { slug: 'checkbox', name: 'Checkbox' },
      { slug: 'calendar', name: 'Calendar' },
      { slug: 'color-picker', name: 'Color Picker' },
      { slug: 'input-otp', name: 'Input OTP' },
    ],
  },
  {
    key: 'overlays',
    base: 'components',
    items: [
      { slug: 'dialog', name: 'Dialog' },
      { slug: 'sheet', name: 'Sheet' },
      { slug: 'drawer', name: 'Drawer' },
      { slug: 'popover', name: 'Popover' },
      { slug: 'dropdown-menu', name: 'Dropdown Menu' },
      { slug: 'context-menu', name: 'Context Menu' },
      { slug: 'command', name: 'Command' },
      { slug: 'tooltip', name: 'Tooltip' },
    ],
  },
  {
    key: 'navigation',
    base: 'components',
    items: [
      { slug: 'sidebar', name: 'Sidebar' },
      { slug: 'app-bar', name: 'App Bar' },
      { slug: 'tabs', name: 'Tabs' },
      { slug: 'menubar', name: 'Menubar' },
      { slug: 'navigation-menu', name: 'Navigation Menu' },
      { slug: 'accordion', name: 'Accordion' },
      { slug: 'carousel', name: 'Carousel' },
      { slug: 'resizable', name: 'Resizable' },
      { slug: 'pagination', name: 'Pagination' },
    ],
  },
  {
    key: 'display',
    base: 'components',
    items: [
      { slug: 'card', name: 'Card' },
      { slug: 'toast', name: 'Toast' },
      { slug: 'badge', name: 'Badge' },
      { slug: 'alert', name: 'Alert' },
      { slug: 'table', name: 'Table' },
      { slug: 'progress', name: 'Progress' },
      { slug: 'avatar', name: 'Avatar' },
      { slug: 'chart', name: 'Chart' },
    ],
  },
  {
    key: 'chat',
    base: 'components',
    items: [
      { slug: 'bubble', name: 'Bubble' },
      { slug: 'message', name: 'Message' },
      { slug: 'attachment', name: 'Attachment' },
      { slug: 'code-block', name: 'Code Block' },
      { slug: 'tree', name: 'Tree' },
      { slug: 'icon-picker', name: 'Icon Picker' },
      { slug: 'upload', name: 'Upload' },
      { slug: 'questionnaire', name: 'Questionnaire' },
    ],
  },
  {
    key: 'blocks',
    base: 'blocks',
    items: [
      { slug: 'chapter-split', name: 'Chapter Split' },
      { slug: 'data-table', name: 'Data Table' },
      { slug: 'filter-panel', name: 'Filter Panel' },
      { slug: 'file-preview', name: 'File Preview' },
      { slug: 'settings-split', name: 'Settings Split' },
      { slug: 'vellum', name: 'Vellum Editor' },
    ],
  },
];
