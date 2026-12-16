import type { LiquidGlassLocale } from "@/components/ui/liquid-glass-provider"

export interface ChapterSplitMessages {
  /** Default title of the chapter list (and its accessible name). */
  contents: string
  /** Label of the phone back button that returns to the list. */
  back: string
  /** Label of the divider between the list and the content (desktop). */
  resize: string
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
    resize: "Drag to resize, double-click to reset",
    previous: "Previous",
    next: "Next",
    empty: "Select a chapter to start reading",
  },
  "zh-CN": {
    contents: "目录",
    back: "返回目录",
    resize: "拖动调整宽度，双击恢复默认",
    previous: "上一章",
    next: "下一章",
    empty: "选择一个章节开始阅读",
  },
  "zh-TW": {
    contents: "目錄",
    back: "返回目錄",
    resize: "拖曳調整寬度，雙擊恢復預設",
    previous: "上一章",
    next: "下一章",
    empty: "選擇一個章節開始閱讀",
  },
  ja: {
    contents: "目次",
    back: "目次に戻る",
    resize: "ドラッグで幅を調整、ダブルクリックで元に戻す",
    previous: "前の章",
    next: "次の章",
    empty: "章を選んで読み始めましょう",
  },
  ko: {
    contents: "목차",
    back: "목차로 돌아가기",
    resize: "드래그해 너비 조정, 더블 클릭해 초기화",
    previous: "이전 장",
    next: "다음 장",
    empty: "읽을 장을 선택하세요",
  },
  es: {
    contents: "Índice",
    back: "Volver al índice",
    resize: "Arrastra para cambiar el ancho; doble clic para restablecer",
    previous: "Anterior",
    next: "Siguiente",
    empty: "Elige un capítulo para empezar a leer",
  },
  fr: {
    contents: "Sommaire",
    back: "Retour au sommaire",
    resize: "Glisser pour redimensionner, double-cliquer pour réinitialiser",
    previous: "Précédent",
    next: "Suivant",
    empty: "Choisissez un chapitre pour commencer la lecture",
  },
  de: {
    contents: "Inhalt",
    back: "Zurück zum Inhalt",
    resize: "Ziehen zum Anpassen, Doppelklick zum Zurücksetzen",
    previous: "Zurück",
    next: "Weiter",
    empty: "Wähle ein Kapitel, um mit dem Lesen zu beginnen",
  },
  pt: {
    contents: "Sumário",
    back: "Voltar ao sumário",
    resize: "Arraste para redimensionar; clique duas vezes para redefinir",
    previous: "Anterior",
    next: "Próximo",
    empty: "Escolha um capítulo para começar a ler",
  },
  ru: {
    contents: "Содержание",
    back: "К содержанию",
    resize: "Потяните, чтобы изменить ширину; двойной щелчок — сброс",
    previous: "Назад",
    next: "Далее",
    empty: "Выберите главу, чтобы начать чтение",
  },
  it: {
    contents: "Indice",
    back: "Torna all’indice",
    resize: "Trascina per ridimensionare, doppio clic per ripristinare",
    previous: "Precedente",
    next: "Successivo",
    empty: "Scegli un capitolo per iniziare a leggere",
  },
  ar: {
    contents: "المحتويات",
    back: "العودة إلى المحتويات",
    resize: "اسحب لتغيير العرض، وانقر مرتين للاستعادة",
    previous: "السابق",
    next: "التالي",
    empty: "اختر فصلًا لبدء القراءة",
  },
}
