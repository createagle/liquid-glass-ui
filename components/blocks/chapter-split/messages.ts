import type { LiquidGlassLocale } from "@/components/ui/liquid-glass-provider"

export interface ChapterSplitMessages {
  /** Default title of the chapter list (and its accessible name). */
  contents: string
  /** Label of the phone back button that returns to the list. */
  back: string
  /** Label of the divider between the list and the content (desktop). */
  resize: string
  /** Label of the desktop toggle button while the list pane is expanded. */
  collapse: string
  /** Label of the desktop toggle button while the list pane is collapsed. */
  expand: string
  /** Pager link to the chapter before the current one. */
  previous: string
  /** Pager link to the chapter after the current one. */
  next: string
  /** Shown in the content pane while no chapter is selected. */
  empty: string
}

export const CHAPTER_SPLIT_MESSAGES: Record<
  LiquidGlassLocale,
  ChapterSplitMessages
> = {
  en: {
    contents: "Contents",
    back: "Back to contents",
    resize: "Drag to resize, click to collapse or expand",
    collapse: "Collapse sidebar",
    expand: "Expand sidebar",
    previous: "Previous",
    next: "Next",
    empty: "Select a chapter to start reading",
  },
  "zh-CN": {
    contents: "目录",
    back: "返回目录",
    resize: "拖动调整宽度，点击收起或展开",
    collapse: "收起目录",
    expand: "展开目录",
    previous: "上一章",
    next: "下一章",
    empty: "选择一个章节开始阅读",
  },
  "zh-TW": {
    contents: "目錄",
    back: "返回目錄",
    resize: "拖曳調整寬度，點擊收合或展開",
    collapse: "收合目錄",
    expand: "展開目錄",
    previous: "上一章",
    next: "下一章",
    empty: "選擇一個章節開始閱讀",
  },
  ja: {
    contents: "目次",
    back: "目次に戻る",
    resize: "ドラッグで幅を調整、クリックで折りたたみ／展開",
    collapse: "サイドバーを折りたたむ",
    expand: "サイドバーを展開",
    previous: "前の章",
    next: "次の章",
    empty: "章を選んで読み始めましょう",
  },
  ko: {
    contents: "목차",
    back: "목차로 돌아가기",
    resize: "드래그해 너비 조정, 클릭해 접기/펼치기",
    collapse: "사이드바 접기",
    expand: "사이드바 펼치기",
    previous: "이전 장",
    next: "다음 장",
    empty: "읽을 장을 선택하세요",
  },
  es: {
    contents: "Índice",
    back: "Volver al índice",
    resize: "Arrastra para cambiar el ancho, clic para contraer o expandir",
    collapse: "Contraer barra lateral",
    expand: "Expandir barra lateral",
    previous: "Anterior",
    next: "Siguiente",
    empty: "Elige un capítulo para empezar a leer",
  },
  fr: {
    contents: "Sommaire",
    back: "Retour au sommaire",
    resize: "Glisser pour redimensionner, cliquer pour réduire ou développer",
    collapse: "Réduire la barre latérale",
    expand: "Développer la barre latérale",
    previous: "Précédent",
    next: "Suivant",
    empty: "Choisissez un chapitre pour commencer la lecture",
  },
  de: {
    contents: "Inhalt",
    back: "Zurück zum Inhalt",
    resize: "Ziehen zum Anpassen, Klick zum Ein- oder Ausklappen",
    collapse: "Seitenleiste einklappen",
    expand: "Seitenleiste ausklappen",
    previous: "Zurück",
    next: "Weiter",
    empty: "Wähle ein Kapitel, um mit dem Lesen zu beginnen",
  },
  pt: {
    contents: "Sumário",
    back: "Voltar ao sumário",
    resize: "Arraste para redimensionar, clique para recolher ou expandir",
    collapse: "Recolher barra lateral",
    expand: "Expandir barra lateral",
    previous: "Anterior",
    next: "Próximo",
    empty: "Escolha um capítulo para começar a ler",
  },
  ru: {
    contents: "Содержание",
    back: "К содержанию",
    resize: "Потяните для изменения ширины, нажмите для сворачивания",
    collapse: "Свернуть боковую панель",
    expand: "Развернуть боковую панель",
    previous: "Назад",
    next: "Далее",
    empty: "Выберите главу, чтобы начать чтение",
  },
  it: {
    contents: "Indice",
    back: "Torna all’indice",
    resize: "Trascina per ridimensionare, clicca per comprimere o espandere",
    collapse: "Comprimi barra laterale",
    expand: "Espandi barra laterale",
    previous: "Precedente",
    next: "Successivo",
    empty: "Scegli un capitolo per iniziare a leggere",
  },
  ar: {
    contents: "المحتويات",
    back: "العودة إلى المحتويات",
    resize: "اسحب لتغيير العرض، انقر للطي أو التوسيع",
    collapse: "طي الشريط الجانبي",
    expand: "توسيع الشريط الجانبي",
    previous: "السابق",
    next: "التالي",
    empty: "اختر فصلًا لبدء القراءة",
  },
}
