import type { AppLocale } from './i18n';

export type HomeCategoryKey =
  | 'forms'
  | 'overlays'
  | 'navigation'
  | 'display'
  | 'chat'
  | 'blocks';

export interface HomeMessages {
  nav: { quickStart: string; components: string; blocks: string; label: string };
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
  nav: { quickStart: 'Quick Start', components: 'Components', blocks: 'Blocks', label: 'Main' },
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
    { value: '67', label: 'Components' },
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
  nav: { quickStart: '快速开始', components: '组件', blocks: '区块', label: '主导航' },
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
    { value: '67', label: '个组件' },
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
  nav: { quickStart: 'クイックスタート', components: 'コンポーネント', blocks: 'ブロック', label: 'メイン' },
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
    { value: '67', label: 'コンポーネント' },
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
  nav: { quickStart: '빠른 시작', components: '컴포넌트', blocks: '블록', label: '주 메뉴' },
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
    { value: '67', label: '개 컴포넌트' },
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

export const HOME_MESSAGES: Record<AppLocale, HomeMessages> = { en, zh, ja, ko };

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
      { slug: 'data-table', name: 'Data Table' },
      { slug: 'filter-panel', name: 'Filter Panel' },
      { slug: 'file-preview', name: 'File Preview' },
      { slug: 'settings-split', name: 'Settings Split' },
      { slug: 'vellum', name: 'Vellum Editor' },
    ],
  },
];
