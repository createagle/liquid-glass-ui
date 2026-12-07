import {
  ArchiveIcon,
  BoxIcon,
  DatabaseIcon,
  FileCodeIcon,
  FileTextIcon,
  ImageIcon,
  type LucideIcon,
} from 'lucide-react';
import { normalizeLocale, type AppLocale } from '@/lib/i18n';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card';

interface FormatCategory {
  id: string;
  icon: LucideIcon;
  iconClass: string;
  title: Record<AppLocale, string>;
  subtitle: Record<AppLocale, string>;
  note?: Record<AppLocale, string>;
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
      'zh-TW': 'PDF / Office 文件',
      ja: 'PDF / Office',
      ko: 'PDF / Office',
      es: 'PDF / Office',
      fr: 'PDF / Office',
      de: 'PDF / Office',
      pt: 'PDF / Office',
      ru: 'PDF / Office',
      it: 'PDF / Office',
      ar: 'PDF / Office',
    },
    subtitle: {
      en: 'Business documents',
      zh: '商务办公与版式文档',
      'zh-TW': '商務辦公與版式文件',
      ja: 'ビジネス文書・固定レイアウト',
      ko: '비즈니스 및 고정 레이아웃 문서',
      es: 'Documentos de oficina y diseño fijo',
      fr: 'Documents bureautiques et mise en page fixe',
      de: 'Geschäfts- und Layoutdokumente',
      pt: 'Documentos corporativos e layout fixo',
      ru: 'Офисные и вёрсточные документы',
      it: 'Documenti aziendali e layout fisso',
      ar: 'مستندات الأعمال والتخطيط الثابت',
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
      'zh-TW': '影像與影音',
      ja: '画像 / メディア',
      ko: '이미지 / 미디어',
      es: 'Imagen / Multimedia',
      fr: 'Image / Média',
      de: 'Bild / Medien',
      pt: 'Imagem / Mídia',
      ru: 'Изображения / Медиа',
      it: 'Immagini / Media',
      ar: 'الصور / الوسائط',
    },
    subtitle: {
      en: 'Native and enhanced',
      zh: '原生与增强解码渲染',
      'zh-TW': '原生與增強解碼算繪',
      ja: 'ネイティブおよび拡張デコード',
      ko: '네이티브 및 확장 디코딩',
      es: 'Decodificación nativa y mejorada',
      fr: 'Décodage natif et avancé',
      de: 'Nativ und erweitert dekodiert',
      pt: 'Decodificação nativa e avançada',
      ru: 'Нативное и расширенное декодирование',
      it: 'Decodifica nativa e avanzata',
      ar: 'فك ترميز أصلي ومحسّن',
    },
    note: {
      en: 'FLV and M2TS require optional mpegts.js in the host app; otherwise a download fallback is shown.',
      zh: 'FLV 与 M2TS 需要宿主应用可选安装 mpegts.js，未安装时自动回退为下载卡片。',
      'zh-TW': 'FLV 與 M2TS 需要宿主應用程式選擇性安裝 mpegts.js，未安裝時會自動退回為下載卡片。',
      ja: 'FLV と M2TS はホストアプリに任意の mpegts.js が必要です。未導入の場合はダウンロードカードにフォールバックします。',
      ko: 'FLV와 M2TS는 호스트 앱에 선택적 mpegts.js가 필요하며, 미설치 시 다운로드 카드로 폴백됩니다.',
      es: 'FLV y M2TS requieren el paquete opcional mpegts.js en la aplicación; de lo contrario, se muestra una tarjeta de descarga.',
      fr: 'FLV et M2TS nécessitent le paquet optionnel mpegts.js dans l’application hôte ; sinon une carte de téléchargement s’affiche.',
      de: 'FLV und M2TS erfordern optional mpegts.js in der Host-App; andernfalls wird eine Download-Karte angezeigt.',
      pt: 'FLV e M2TS exigem o pacote opcional mpegts.js no aplicativo; caso contrário, é exibido um cartão de download.',
      ru: 'Для FLV и M2TS требуется опциональный пакет mpegts.js в хост-приложении; иначе отображается карточка скачивания.',
      it: 'FLV e M2TS richiedono il pacchetto opzionale mpegts.js nell’app host; in caso contrario viene mostrata una scheda di download.',
      ar: 'يتطلب FLV وM2TS تثبيت حزمة mpegts.js الاختيارية في التطبيق المضيف؛ وإلا تظهر بطاقة تنزيل بديلة.',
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
      'zh-TW': '文字與原始碼',
      ja: 'テキスト / コード',
      ko: '텍스트 / 코드',
      es: 'Texto / Código',
      fr: 'Texte / Code',
      de: 'Text / Code',
      pt: 'Texto / Código',
      ru: 'Текст / Код',
      it: 'Testo / Codice',
      ar: 'النصوص / الشيفرة',
    },
    subtitle: {
      en: 'Highlight and editor mode',
      zh: '语法高亮与代码阅读视图',
      'zh-TW': '語法突顯與程式碼閱讀檢視',
      ja: 'シンタックスハイライト・閲覧モード',
      ko: '구문 강조 및 코드 뷰어 모드',
      es: 'Resaltado de sintaxis y vista de código',
      fr: 'Coloration syntaxique et mode lecteur',
      de: 'Syntaxhervorhebung und Code-Ansicht',
      pt: 'Destaque de sintaxe e modo de leitura',
      ru: 'Подсветка синтаксиса и режим редактора',
      it: 'Evidenziazione sintassi e vista codice',
      ar: 'تمييز الصياغة ووضع قراءة الشيفرة',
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
      'zh-TW': '工程、3D、GIS 與圖表',
      ja: 'エンジニアリング・図面',
      ko: '엔지니어링 · 3D · GIS · 다이어그램',
      es: 'Ingeniería, 3D, GIS y diagramas',
      fr: 'Ingénierie, 3D, SIG et schémas',
      de: 'Technik, 3D, GIS & Diagramme',
      pt: 'Engenharia, 3D, GIS e diagramas',
      ru: 'Инженерия, 3D, ГИС и схемы',
      it: 'Ingegneria, 3D, GIS e diagrammi',
      ar: 'الهندسة و3D وGIS والمخططات',
    },
    subtitle: {
      en: 'Engineering, layout and structure',
      zh: 'CAD 图纸、3D 模型、地理信息与流程图',
      'zh-TW': 'CAD 圖面、3D 模型、地理資訊與流程圖',
      ja: 'CAD・3D・GIS・レイアウト図面',
      ko: 'CAD, 3D 모델, GIS, 다이어그램 및 구조도',
      es: 'Planos CAD, modelos 3D, GIS y diagramas',
      fr: 'Plans CAO, modèles 3D, SIG et diagrammes',
      de: 'CAD-Pläne, 3D-Modelle, GIS und Diagramme',
      pt: 'Desenhos CAD, modelos 3D, GIS e fluxogramas',
      ru: 'Чертежи CAD, 3D-модели, ГИС и схемы',
      it: 'Disegni CAD, modelli 3D, GIS e diagrammi',
      ar: 'مخططات CAD ونماذج 3D وGIS والرسوم التخطيطية',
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
      'zh-TW': '壓縮檔與郵件',
      ja: 'アーカイブ / メール',
      ko: '압축 파일 / 이메일',
      es: 'Archivos / Correo',
      fr: 'Archives / E-mail',
      de: 'Archive / E-Mail',
      pt: 'Arquivos / E-mail',
      ru: 'Архивы / Почта',
      it: 'Archivi / Email',
      ar: 'الأرشيف / البريد الإلكتروني',
    },
    subtitle: {
      en: 'Structure, body and attachments',
      zh: '目录树递归预览、正文与附件解析',
      'zh-TW': '目錄樹遞迴預覽、內文與附件解析',
      ja: 'ディレクトリ構造・本文・添付ファイル',
      ko: '구조 트리, 본문 및 첨부 파일',
      es: 'Estructura de carpetas, cuerpo y adjuntos',
      fr: 'Arborescence, contenu et pièces jointes',
      de: 'Ordnerstruktur, Inhalt und Anhänge',
      pt: 'Árvore de diretórios, corpo e anexos',
      ru: 'Структура папок, текст и вложения',
      it: 'Struttura cartelle, corpo e allegati',
      ar: 'بنية المجلدات والمحتوى والمرفقات',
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
      'zh-TW': '設計資產與資料檔案',
      ja: 'アセット / データ',
      ko: '에셋 / 데이터',
      es: 'Recursos / Datos',
      fr: 'Ressources / Données',
      de: 'Assets / Daten',
      pt: 'Recursos / Dados',
      ru: 'Ассеты / Данные',
      it: 'Risorse / Dati',
      ar: 'الأصول / البيانات',
    },
    subtitle: {
      en: 'Structure parsing and safe summaries',
      zh: '字体样张、设计稿与结构化数据摘要',
      'zh-TW': '字體樣張、設計稿與結構化資料摘要',
      ja: '構造解析と安全なサマリー表示',
      ko: '구조 파싱 및 안전한 요약 보기',
      es: 'Análisis estructural y resúmenes seguros',
      fr: 'Analyse de structure et résumés sécurisés',
      de: 'Strukturanalyse und sichere Zusammenfassungen',
      pt: 'Análise estrutural e resumos seguros',
      ru: 'Разбор структуры и безопасные сводки',
      it: 'Analisi strutturale e riepiloghi sicuri',
      ar: 'تحليل البنية والملخصات الآمنة',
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

/** The matrix as Markdown, for the docs served to AI tools (`lib/llms.ts`). */
export function filePreviewFormatsMarkdown(locale: AppLocale): string {
  return FORMAT_CATEGORIES.map((category) =>
    [
      `- **${category.title[locale]}** (${category.subtitle[locale]}): ${category.formats.map((ext) => `\`${ext}\``).join(', ')}`,
      category.note ? `  - ${category.note[locale]}` : null,
    ]
      .filter(Boolean)
      .join('\n')
  ).join('\n');
}

export function FilePreviewFormatMatrix({ locale = 'en' }: { locale?: string }) {
  const resolvedLocale = normalizeLocale(locale);
  return (
    <div className="not-prose my-6 grid grid-cols-1 gap-4 md:grid-cols-2">
      {FORMAT_CATEGORIES.map((category) => {
        const Icon = category.icon;
        return (
          <Card key={category.id} glass={false} surface="default">
            <CardContent className="flex flex-col gap-3.5">
              <div className="flex items-start gap-3">
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${category.iconClass}`}
                >
                  <Icon className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle>
                      <h3>{category.title[resolvedLocale]}</h3>
                    </CardTitle>
                    <Badge
                      variant="secondary"
                      size="sm"
                      className="text-muted-foreground tabular-nums"
                    >
                      {category.formats.length}
                    </Badge>
                  </div>
                  <CardDescription className="mt-0.5">
                    {category.subtitle[resolvedLocale]}
                  </CardDescription>
                </div>
              </div>

              {category.note ? (
                // Static hint, not a live announcement
                <Alert role="note">
                  <AlertDescription className="text-[13px] md:text-[12px]">
                    {category.note[resolvedLocale]}
                  </AlertDescription>
                </Alert>
              ) : null}

              <div className="flex flex-wrap gap-1.5">
                {category.formats.map((ext) => (
                  <Badge key={ext} variant="outline" className="font-mono">
                    {ext}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
