"use client"

import {
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
} from "@/components/ui/liquid-glass-provider"

/** All user-facing text of the file preview. Resolves automatically from `<LiquidGlassProvider locale={...}>`; override via the `messages` prop. */
export interface FilePreviewMessages {
  loading: string
  failed: string
  download: string
  timeout: string
  requestFailed: string
  unsupported: string
  toolbar: string
  previous: string
  next: string
  zoomOut: string
  zoomIn: string
  zoomReset: string
  rotateLeft: string
  rotateRight: string
  downloadFile: string
  print: string
  search: string
  matches: (count: number) => string
  maximize: string
  restore: string
  close: string
  /** Code view (the viewer's own header). `{count}` / `{size}` are filled in. */
  codePlainText: string
  codeLineCount: string
  codeWrap: string
  codeCopy: string
  codeCopied: string
  codeCopyFailed: string
  codeTruncated: string
  codeHighlightSkipped: string
}

export const FILE_PREVIEW_MESSAGES: Record<
  LiquidGlassLocale,
  FilePreviewMessages
> = {
  en: {
    loading: "Loading preview…",
    failed: "This file could not be previewed. Download it to open locally.",
    download: "Download file",
    timeout: "The preview timed out.",
    requestFailed:
      "Could not read the file. Request a fresh link or check the network and cross-origin access configuration.",
    unsupported: "This format cannot be previewed.",
    toolbar: "File preview toolbar",
    previous: "Previous file",
    next: "Next file",
    zoomOut: "Zoom out",
    zoomIn: "Zoom in",
    zoomReset: "Reset zoom",
    rotateLeft: "Rotate left",
    rotateRight: "Rotate right",
    downloadFile: "Download",
    print: "Print",
    search: "Search text",
    matches: (count) => (count === 1 ? "1 match" : `${count} matches`),
    maximize: "Maximize",
    restore: "Restore",
    close: "Close",
    codePlainText: "plain text",
    codeLineCount: "{count} lines",
    codeWrap: "Wrap",
    codeCopy: "Copy",
    codeCopied: "Copied",
    codeCopyFailed: "Copy failed",
    codeTruncated:
      "Large file, showing the first {size}. Copy and download still use the full content.",
    codeHighlightSkipped:
      "Large content, syntax highlighting was skipped to keep scrolling smooth.",
  },
  "zh-CN": {
    loading: "正在加载预览…",
    failed: "此文件无法预览，可下载后在本地打开。",
    download: "下载文件",
    timeout: "预览超时。",
    requestFailed: "无法读取文件，请刷新链接，或检查网络与跨域访问配置。",
    unsupported: "暂不支持预览此格式。",
    toolbar: "文件预览工具栏",
    previous: "上一个文件",
    next: "下一个文件",
    zoomOut: "缩小",
    zoomIn: "放大",
    zoomReset: "重置缩放",
    rotateLeft: "向左旋转",
    rotateRight: "向右旋转",
    downloadFile: "下载",
    print: "打印",
    search: "搜索文字",
    matches: (count) => `${count} 处匹配`,
    maximize: "最大化",
    restore: "还原",
    close: "关闭",
    codePlainText: "纯文本",
    codeLineCount: "{count} 行",
    codeWrap: "换行",
    codeCopy: "复制",
    codeCopied: "已复制",
    codeCopyFailed: "复制失败",
    codeTruncated: "文件较大，仅显示前 {size}，复制与下载仍为完整内容。",
    codeHighlightSkipped: "内容较大，已跳过语法高亮以保持滚动流畅。",
  },
  "zh-TW": {
    loading: "正在載入預覽…",
    failed: "此檔案無法預覽，請下載後於本機開啟。",
    download: "下載檔案",
    timeout: "預覽逾時。",
    requestFailed: "無法讀取檔案，請重新整理連結，或檢查網路與跨來源設定。",
    unsupported: "暫不支援預覽此格式。",
    toolbar: "檔案預覽工具列",
    previous: "上一個檔案",
    next: "下一個檔案",
    zoomOut: "縮小",
    zoomIn: "放大",
    zoomReset: "重設縮放",
    rotateLeft: "向左旋轉",
    rotateRight: "向右旋轉",
    downloadFile: "下載",
    print: "列印",
    search: "搜尋文字",
    matches: (count) => `${count} 筆符合`,
    maximize: "最大化",
    restore: "還原",
    close: "關閉",
    codePlainText: "純文字",
    codeLineCount: "{count} 行",
    codeWrap: "自動換行",
    codeCopy: "複製",
    codeCopied: "已複製",
    codeCopyFailed: "複製失敗",
    codeTruncated: "檔案較大，僅顯示前 {size}，複製與下載仍為完整內容。",
    codeHighlightSkipped: "內容較大，已略過語法醒目提示以維持捲動流暢。",
  },
  ja: {
    loading: "プレビューを読み込み中…",
    failed:
      "このファイルはプレビューできません。ダウンロードしてローカルで開いてください。",
    download: "ファイルをダウンロード",
    timeout: "プレビューがタイムアウトしました。",
    requestFailed:
      "ファイルを読み込めません。リンクを更新するか、ネットワークとクロスオリジン設定を確認してください。",
    unsupported: "この形式はプレビューに対応していません。",
    toolbar: "ファイルプレビューのツールバー",
    previous: "前のファイル",
    next: "次のファイル",
    zoomOut: "縮小",
    zoomIn: "拡大",
    zoomReset: "ズームをリセット",
    rotateLeft: "左に回転",
    rotateRight: "右に回転",
    downloadFile: "ダウンロード",
    print: "印刷",
    search: "テキストを検索",
    matches: (count) => `${count} 件一致`,
    maximize: "最大化",
    restore: "元に戻す",
    close: "閉じる",
    codePlainText: "プレーンテキスト",
    codeLineCount: "{count} 行",
    codeWrap: "折り返し",
    codeCopy: "コピー",
    codeCopied: "コピーしました",
    codeCopyFailed: "コピーできませんでした",
    codeTruncated:
      "ファイルが大きいため先頭 {size} のみ表示しています。コピーとダウンロードは全内容が対象です。",
    codeHighlightSkipped:
      "内容が大きいため、スクロールを滑らかに保つよう構文ハイライトを省略しました。",
  },
  ko: {
    loading: "미리보기를 불러오는 중…",
    failed: "이 파일은 미리 볼 수 없습니다. 다운로드해 로컬에서 여세요.",
    download: "파일 다운로드",
    timeout: "미리보기 시간이 초과되었습니다.",
    requestFailed:
      "파일을 읽을 수 없습니다. 링크를 새로 고치거나 네트워크와 교차 출처 설정을 확인하세요.",
    unsupported: "이 형식은 미리 볼 수 없습니다.",
    toolbar: "파일 미리보기 도구 막대",
    previous: "이전 파일",
    next: "다음 파일",
    zoomOut: "축소",
    zoomIn: "확대",
    zoomReset: "확대/축소 재설정",
    rotateLeft: "왼쪽으로 회전",
    rotateRight: "오른쪽으로 회전",
    downloadFile: "다운로드",
    print: "인쇄",
    search: "텍스트 검색",
    matches: (count) => `${count}개 일치`,
    maximize: "최대화",
    restore: "복원",
    close: "닫기",
    codePlainText: "일반 텍스트",
    codeLineCount: "{count}줄",
    codeWrap: "줄 바꿈",
    codeCopy: "복사",
    codeCopied: "복사됨",
    codeCopyFailed: "복사하지 못했습니다",
    codeTruncated:
      "파일이 커서 처음 {size}만 표시합니다. 복사와 다운로드는 전체 내용을 사용합니다.",
    codeHighlightSkipped:
      "내용이 커서 스크롤이 부드럽도록 구문 강조를 생략했습니다.",
  },
  es: {
    loading: "Cargando vista previa…",
    failed: "No se pudo previsualizar este archivo. Descárgalo para abrirlo localmente.",
    download: "Descargar archivo",
    timeout: "La vista previa agotó el tiempo de espera.",
    requestFailed:
      "No se pudo leer el archivo. Solicita un enlace nuevo o revisa la red y CORS.",
    unsupported: "Este formato no se puede previsualizar.",
    toolbar: "Barra de vista previa",
    previous: "Archivo anterior",
    next: "Archivo siguiente",
    zoomOut: "Alejar",
    zoomIn: "Acercar",
    zoomReset: "Restablecer zoom",
    rotateLeft: "Girar a la izquierda",
    rotateRight: "Girar a la derecha",
    downloadFile: "Descargar",
    print: "Imprimir",
    search: "Buscar texto",
    matches: (count) => (count === 1 ? "1 coincidencia" : `${count} coincidencias`),
    maximize: "Maximizar",
    restore: "Restaurar",
    close: "Cerrar",
    codePlainText: "texto plano",
    codeLineCount: "{count} líneas",
    codeWrap: "Ajustar",
    codeCopy: "Copiar",
    codeCopied: "Copiado",
    codeCopyFailed: "Error al copiar",
    codeTruncated:
      "Archivo grande, mostrando los primeros {size}. Copiar y descargar usan todo el contenido.",
    codeHighlightSkipped:
      "Contenido grande; se omitió el resaltado de sintaxis para mantener fluidez.",
  },
  fr: {
    loading: "Chargement de l’aperçu…",
    failed: "Impossible de prévisualiser ce fichier. Téléchargez-le pour l’ouvrir localement.",
    download: "Télécharger le fichier",
    timeout: "Délai d’aperçu dépassé.",
    requestFailed:
      "Impossible de lire le fichier. Actualisez le lien ou vérifiez le réseau et CORS.",
    unsupported: "Ce format ne peut pas être prévisualisé.",
    toolbar: "Barre d’outils d’aperçu",
    previous: "Fichier précédent",
    next: "Fichier suivant",
    zoomOut: "Zoom arrière",
    zoomIn: "Zoom avant",
    zoomReset: "Réinitialiser le zoom",
    rotateLeft: "Pivoter à gauche",
    rotateRight: "Pivoter à droite",
    downloadFile: "Télécharger",
    print: "Imprimer",
    search: "Rechercher du texte",
    matches: (count) => (count === 1 ? "1 résultat" : `${count} résultats`),
    maximize: "Agrandir",
    restore: "Restaurer",
    close: "Fermer",
    codePlainText: "texte brut",
    codeLineCount: "{count} lignes",
    codeWrap: "Retour à la ligne",
    codeCopy: "Copier",
    codeCopied: "Copié",
    codeCopyFailed: "Échec de la copie",
    codeTruncated:
      "Fichier volumineux, affichage des premiers {size}. Copier et télécharger conservent tout.",
    codeHighlightSkipped:
      "Contenu volumineux : coloration syntaxique désactivée pour la fluidité.",
  },
  de: {
    loading: "Vorschau wird geladen…",
    failed: "Diese Datei kann nicht angezeigt werden. Lade sie lokal herunter.",
    download: "Datei herunterladen",
    timeout: "Zeitüberschreitung bei der Vorschau.",
    requestFailed:
      "Datei konnte nicht gelesen werden. Link erneuern oder Netzwerk/CORS prüfen.",
    unsupported: "Dieses Format wird in der Vorschau nicht unterstützt.",
    toolbar: "Vorschau-Symbolleiste",
    previous: "Vorherige Datei",
    next: "Nächste Datei",
    zoomOut: "Verkleinern",
    zoomIn: "Vergrößern",
    zoomReset: "Zoom zurücksetzen",
    rotateLeft: "Nach links drehen",
    rotateRight: "Nach rechts drehen",
    downloadFile: "Herunterladen",
    print: "Drucken",
    search: "Text suchen",
    matches: (count) => (count === 1 ? "1 Treffer" : `${count} Treffer`),
    maximize: "Maximieren",
    restore: "Wiederherstellen",
    close: "Schließen",
    codePlainText: "Klartext",
    codeLineCount: "{count} Zeilen",
    codeWrap: "Umbruch",
    codeCopy: "Kopieren",
    codeCopied: "Kopiert",
    codeCopyFailed: "Kopieren fehlgeschlagen",
    codeTruncated:
      "Große Datei, zeigt die ersten {size}. Kopieren und Download enthalten alles.",
    codeHighlightSkipped:
      "Großer Inhalt: Syntaxhervorhebung für flüssiges Scrollen übersprungen.",
  },
  pt: {
    loading: "Carregando visualização…",
    failed: "Não foi possível visualizar este arquivo. Baixe-o para abrir localmente.",
    download: "Baixar arquivo",
    timeout: "Tempo limite da visualização excedido.",
    requestFailed:
      "Não foi possível ler o arquivo. Atualize o link ou verifique a rede e CORS.",
    unsupported: "Este formato não suporta visualização.",
    toolbar: "Barra de visualização",
    previous: "Arquivo anterior",
    next: "Próximo arquivo",
    zoomOut: "Diminuir zoom",
    zoomIn: "Aumentar zoom",
    zoomReset: "Redefinir zoom",
    rotateLeft: "Girar à esquerda",
    rotateRight: "Girar à direita",
    downloadFile: "Baixar",
    print: "Imprimir",
    search: "Pesquisar texto",
    matches: (count) => (count === 1 ? "1 resultado" : `${count} resultados`),
    maximize: "Maximizar",
    restore: "Restaurar",
    close: "Fechar",
    codePlainText: "texto simples",
    codeLineCount: "{count} linhas",
    codeWrap: "Quebrar linha",
    codeCopy: "Copiar",
    codeCopied: "Copiado",
    codeCopyFailed: "Falha ao copiar",
    codeTruncated:
      "Arquivo grande, exibindo os primeiros {size}. Copiar e baixar usam o conteúdo completo.",
    codeHighlightSkipped:
      "Conteúdo grande; destaque de sintaxe ignorado para manter a rolagem fluida.",
  },
  ru: {
    loading: "Загрузка предпросмотра…",
    failed: "Не удалось открыть предпросмотр. Скачайте файл, чтобы открыть локально.",
    download: "Скачать файл",
    timeout: "Превышено время ожидания предпросмотра.",
    requestFailed:
      "Не удалось прочитать файл. Обновите ссылку или проверьте сеть и CORS.",
    unsupported: "Этот формат не поддерживается для предпросмотра.",
    toolbar: "Панель предпросмотра",
    previous: "Предыдущий файл",
    next: "Следующий файл",
    zoomOut: "Уменьшить",
    zoomIn: "Увеличить",
    zoomReset: "Сбросить масштаб",
    rotateLeft: "Повернуть влево",
    rotateRight: "Повернуть вправо",
    downloadFile: "Скачать",
    print: "Печать",
    search: "Поиск текста",
    matches: (count) => `Совпадений: ${count}`,
    maximize: "Развернуть",
    restore: "Восстановить",
    close: "Закрыть",
    codePlainText: "обычный текст",
    codeLineCount: "{count} строк",
    codeWrap: "Перенос",
    codeCopy: "Копировать",
    codeCopied: "Скопировано",
    codeCopyFailed: "Ошибка копирования",
    codeTruncated:
      "Большой файл, показаны первые {size}. Копирование и скачивание сохраняют всё содержимое.",
    codeHighlightSkipped:
      "Большой объём: подсветка синтаксиса отключена для плавной прокрутки.",
  },
  it: {
    loading: "Caricamento anteprima…",
    failed: "Impossibile visualizzare questo file. Scaricalo per aprirlo localmente.",
    download: "Scarica file",
    timeout: "Tempo scaduto per l’anteprima.",
    requestFailed:
      "Impossibile leggere il file. Aggiorna il link o controlla rete e CORS.",
    unsupported: "Questo formato non supporta l’anteprima.",
    toolbar: "Barra anteprima file",
    previous: "File precedente",
    next: "File successivo",
    zoomOut: "Riduci zoom",
    zoomIn: "Aumenta zoom",
    zoomReset: "Ripristina zoom",
    rotateLeft: "Ruota a sinistra",
    rotateRight: "Ruota a destra",
    downloadFile: "Scarica",
    print: "Stampa",
    search: "Cerca testo",
    matches: (count) => (count === 1 ? "1 risultato" : `${count} risultati`),
    maximize: "Ingrandisci",
    restore: "Ripristina",
    close: "Chiudi",
    codePlainText: "testo semplice",
    codeLineCount: "{count} righe",
    codeWrap: "A capo",
    codeCopy: "Copia",
    codeCopied: "Copiato",
    codeCopyFailed: "Copia non riuscita",
    codeTruncated:
      "File grande, mostrati i primi {size}. Copia e download usano l’intero contenuto.",
    codeHighlightSkipped:
      "Contenuto esteso: evidenziazione sintassi saltata per scorrimento fluido.",
  },
  ar: {
    loading: "جارٍ تحميل المعاينة…",
    failed: "تعذرت معاينة هذا الملف. قم بتنزيله لفتحه محليًا.",
    download: "تنزيل الملف",
    timeout: "انتهت مهلة المعاينة.",
    requestFailed:
      "تعذرت قراءة الملف. جدّد الرابط أو تحقق من الشبكة وإعدادات CORS.",
    unsupported: "لا يمكن معاينة هذا التنسيق.",
    toolbar: "شريط أدوات المعاينة",
    previous: "الملف السابق",
    next: "الملف التالي",
    zoomOut: "تصغير",
    zoomIn: "تكبير",
    zoomReset: "إعادة ضبط التكبير",
    rotateLeft: "تدوير لليسار",
    rotateRight: "تدوير لليمين",
    downloadFile: "تنزيل",
    print: "طباعة",
    search: "بحث في النص",
    matches: (count) => `${count} مطابقة`,
    maximize: "تكبير",
    restore: "استعادة",
    close: "إغلاق",
    codePlainText: "نص عادي",
    codeLineCount: "{count} سطر",
    codeWrap: "التفاف النص",
    codeCopy: "نسخ",
    codeCopied: "تم النسخ",
    codeCopyFailed: "فشل النسخ",
    codeTruncated:
      "ملف كبير، يُعرض أول {size} فقط. النسخ والتنزيل يشملان المحتوى الكامل.",
    codeHighlightSkipped:
      "محتوى كبير؛ تم تخطي تلوين الشيفرة للحفاظ على سلاسة التمرير.",
  },
}

export const FILE_PREVIEW_MESSAGES_EN: FilePreviewMessages =
  FILE_PREVIEW_MESSAGES.en

export function useFilePreviewMessages(
  local?: Partial<FilePreviewMessages>
): FilePreviewMessages {
  const provider = useLiquidGlassTranslation(FILE_PREVIEW_MESSAGES)
  return { ...provider, ...local }
}
