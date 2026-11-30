import {
  ArchiveIcon,
  BoxIcon,
  DatabaseIcon,
  FileCodeIcon,
  FileTextIcon,
  ImageIcon,
  type LucideIcon,
} from 'lucide-react';

type Locale = 'en' | 'zh' | 'ja' | 'ko';

interface FormatCategory {
  id: string;
  icon: LucideIcon;
  iconClass: string;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  note?: Record<Locale, string>;
  formats: readonly string[];
}

const FORMAT_CATEGORIES: readonly FormatCategory[] = [
  {
    id: 'office',
    icon: FileTextIcon,
    iconClass: 'bg-[#0088ff]/12 text-[#0088ff] dark:bg-[#0a84ff]/18 dark:text-[#409cff]',
    title: {
      en: 'PDF / Office',
      zh: 'PDF / Office 文档',
      ja: 'PDF / Office',
      ko: 'PDF / Office',
    },
    subtitle: {
      en: 'Business documents',
      zh: '商务办公与版式文档',
      ja: 'ビジネス文書・固定レイアウト',
      ko: '비즈니스 및 고정 레이아웃 문서',
    },
    formats: [
      'pdf',
      'doc',
      'docx',
      'docm',
      'dot',
      'dotx',
      'dotm',
      'rtf',
      'odt',
      'xls',
      'xlsx',
      'xlsm',
      'xlsb',
      'ods',
      'csv',
      'tsv',
      'pptx',
      'pptm',
      'odp',
      'ofd',
      'epub',
      'xps',
    ],
  },
  {
    id: 'media',
    icon: ImageIcon,
    iconClass: 'bg-[#cb30e0]/12 text-[#cb30e0] dark:bg-[#da8fff]/18 dark:text-[#e19fff]',
    title: {
      en: 'Image / Media',
      zh: '图像与音视频',
      ja: '画像 / メディア',
      ko: '이미지 / 미디어',
    },
    subtitle: {
      en: 'Native and enhanced',
      zh: '原生与增强解码渲染',
      ja: 'ネイティブおよび拡張デコード',
      ko: '네이티브 및 확장 디코딩',
    },
    note: {
      en: 'FLV and M2TS require optional mpegts.js in the host app; otherwise a download fallback is shown.',
      zh: 'FLV 与 M2TS 需要宿主应用可选安装 mpegts.js，未安装时自动回退为下载卡片。',
      ja: 'FLV と M2TS はホストアプリに任意の mpegts.js が必要です。未導入の場合はダウンロードカードにフォールバックします。',
      ko: 'FLV와 M2TS는 호스트 앱에 선택적 mpegts.js가 필요하며, 미설치 시 다운로드 카드로 폴백됩니다.',
    },
    formats: [
      'jpg',
      'jpeg',
      'png',
      'gif',
      'webp',
      'avif',
      'jxl',
      'svg',
      'bmp',
      'ico',
      'heic',
      'heif',
      'mp4',
      'webm',
      'm3u8',
      'flv',
      'm2ts',
      'mp3',
      'wav',
      'flac',
      'midi',
    ],
  },
  {
    id: 'code',
    icon: FileCodeIcon,
    iconClass: 'bg-[#6155f5]/12 text-[#6155f5] dark:bg-[#7d7aff]/18 dark:text-[#9c99ff]',
    title: {
      en: 'Text / Code',
      zh: '文本与源代码',
      ja: 'テキスト / コード',
      ko: '텍스트 / 코드',
    },
    subtitle: {
      en: 'Highlight and editor mode',
      zh: '语法高亮与代码阅读视图',
      ja: 'シンタックスハイライト・閲覧モード',
      ko: '구문 강조 및 코드 뷰어 모드',
    },
    formats: [
      'txt',
      'md',
      'json',
      'jsonc',
      'json5',
      'ipynb',
      'yaml',
      'toml',
      'ini',
      'proto',
      'hcl',
      'tex',
      'gv',
      'http',
      'js',
      'ts',
      'vue',
      'react',
      'css',
      'html',
      'py',
      'go',
      'rs',
      'rb',
      'swift',
      'kt',
    ],
  },
  {
    id: 'engineering',
    icon: BoxIcon,
    iconClass: 'bg-[#ff8d28]/12 text-[#e07000] dark:bg-[#ff9f0a]/18 dark:text-[#ffb340]',
    title: {
      en: 'Engineering',
      zh: '工程、3D、GIS 与图表',
      ja: 'エンジニアリング・図面',
      ko: '엔지니어링 · 3D · GIS · 다이어그램',
    },
    subtitle: {
      en: 'Engineering, layout and structure',
      zh: 'CAD 图纸、3D 模型、地理信息与流程图',
      ja: 'CAD・3D・GIS・レイアウト図面',
      ko: 'CAD, 3D 모델, GIS, 다이어그램 및 구조도',
    },
    formats: [
      'dxf',
      'dwg',
      'step',
      'ifc',
      'gds',
      'gdsii',
      'oas',
      'oasis',
      'gltf',
      'glb',
      'obj',
      'stl',
      'fbx',
      'dae',
      '3mf',
      'usdz',
      'geojson',
      'kml',
      'kmz',
      'gpx',
      'shp',
      'drawio',
      'excalidraw',
      'xmind',
    ],
  },
  {
    id: 'archive',
    icon: ArchiveIcon,
    iconClass: 'bg-[#a2845e]/15 text-[#8c6d46] dark:bg-[#ac8e68]/20 dark:text-[#c7a983]',
    title: {
      en: 'Archive / Email',
      zh: '压缩包与邮件',
      ja: 'アーカイブ / メール',
      ko: '압축 파일 / 이메일',
    },
    subtitle: {
      en: 'Structure, body and attachments',
      zh: '目录树递归预览、正文与附件解析',
      ja: 'ディレクトリ構造・本文・添付ファイル',
      ko: '구조 트리, 본문 및 첨부 파일',
    },
    formats: ['zip', 'rar', '7z', 'tar', 'gz', 'tgz', 'bz2', 'xz', 'eml', 'msg', 'mbox'],
  },
  {
    id: 'assets',
    icon: DatabaseIcon,
    iconClass: 'bg-[#34c759]/12 text-[#1e9e42] dark:bg-[#30d158]/18 dark:text-[#4cd964]',
    title: {
      en: 'Assets / Data',
      zh: '设计资产与数据文件',
      ja: 'アセット / データ',
      ko: '에셋 / 데이터',
    },
    subtitle: {
      en: 'Structure parsing and safe summaries',
      zh: '字体样张、设计稿与结构化数据摘要',
      ja: '構造解析と安全なサマリー表示',
      ko: '구조 파싱 및 안전한 요약 보기',
    },
    formats: [
      'ttf',
      'otf',
      'woff',
      'woff2',
      'psd',
      'ai',
      'eps',
      'sqlite',
      'wasm',
      'parquet',
      'avro',
      'webarchive',
    ],
  },
];

export function FilePreviewFormatMatrix({ locale = 'en' }: { locale?: Locale }) {
  return (
    <div className="not-prose my-6 grid grid-cols-1 gap-4 md:grid-cols-2">
      {FORMAT_CATEGORIES.map((category) => {
        const Icon = category.icon;
        return (
          <section
            key={category.id}
            className="flex flex-col gap-3.5 rounded-2xl border border-black/[0.08] bg-card/70 p-5 shadow-xs dark:border-white/[0.09] dark:bg-card/55"
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${category.iconClass}`}
              >
                <Icon className="size-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
                    {category.title[locale]}
                  </h3>
                  <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.08]">
                    {category.formats.length}
                  </span>
                </div>
                <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                  {category.subtitle[locale]}
                </p>
              </div>
            </div>

            {category.note ? (
              <p className="rounded-xl border border-black/[0.07] bg-black/[0.025] px-3 py-2 text-[12px] leading-relaxed text-muted-foreground dark:border-white/[0.08] dark:bg-white/[0.04]">
                {category.note[locale]}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-1.5">
              {category.formats.map((ext) => (
                <span
                  key={ext}
                  className="inline-flex items-center rounded-lg border border-black/[0.08] bg-black/[0.03] px-2 py-0.5 font-mono text-[12px] leading-5 text-foreground/85 dark:border-white/[0.1] dark:bg-white/[0.05]"
                >
                  {ext}
                </span>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
