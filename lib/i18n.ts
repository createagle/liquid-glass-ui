import { defineI18n } from 'fumadocs-core/i18n';
import { defineI18nUI } from 'fumadocs-ui/i18n';

export const SUPPORTED_LANGUAGES = [
  'en',
  'zh',
  'zh-TW',
  'ja',
  'ko',
  'es',
  'fr',
  'de',
  'pt',
  'ru',
  'it',
  'ar',
] as const;
export type AppLocale = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: AppLocale = 'en';

export const PREFIXED_LANGUAGES = [
  'zh',
  'zh-TW',
  'ja',
  'ko',
  'es',
  'fr',
  'de',
  'pt',
  'ru',
  'it',
  'ar',
] as const;
export type PrefixedLocale = (typeof PREFIXED_LANGUAGES)[number];

export const HTML_LANG_MAP: Record<AppLocale, string> = {
  en: 'en',
  zh: 'zh-CN',
  'zh-TW': 'zh-TW',
  ja: 'ja',
  ko: 'ko',
  es: 'es',
  fr: 'fr',
  de: 'de',
  pt: 'pt',
  ru: 'ru',
  it: 'it',
  ar: 'ar',
};

export function isRtlLocale(locale: AppLocale): boolean {
  return locale === 'ar';
}

export function isAppLocale(value: string | undefined): value is AppLocale {
  return (
    typeof value === 'string' &&
    (SUPPORTED_LANGUAGES as readonly string[]).includes(value)
  );
}

export function isPrefixedLocale(
  value: string | undefined
): value is PrefixedLocale {
  return (
    typeof value === 'string' &&
    (PREFIXED_LANGUAGES as readonly string[]).includes(value)
  );
}

export function normalizeLocale(value: string | undefined): AppLocale {
  return isAppLocale(value) ? value : DEFAULT_LANGUAGE;
}

export function resolveLocaleFromPathname(
  pathname: string | null | undefined
): AppLocale {
  if (!pathname) return DEFAULT_LANGUAGE;
  const firstSegment = pathname.split('/').filter(Boolean)[0];
  return isPrefixedLocale(firstSegment) ? firstSegment : DEFAULT_LANGUAGE;
}

export function localizeHref(path: string, locale: AppLocale): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LANGUAGE) return normalized;
  return normalized === '/' ? `/${locale}` : `/${locale}${normalized}`;
}

export const i18n = defineI18n({
  defaultLanguage: DEFAULT_LANGUAGE,
  languages: [...SUPPORTED_LANGUAGES],
  hideLocale: 'default-locale',
  fallbackLanguage: DEFAULT_LANGUAGE,
});

export const i18nUI = defineI18nUI(i18n, {
  en: {
    displayName: 'English',
  },
  zh: {
    displayName: '简体中文',
    'Search(search dialog)': '搜索文档',
    'Search(search trigger)': '搜索文档',
    'No results found(search dialog)': '未找到相关结果',
    'On this page(table of contents)': '本页目录',
    'No Headings(table of contents)': '暂无目录',
    'Last updated on(page footer)': '最后更新于',
    'Choose a language(language switcher)': '选择语言',
    'Language(language switcher)': '语言',
    'Next Page(pagination)': '下一页',
    'Previous Page(pagination)': '上一页',
    'Edit on GitHub(edit page)': '在 GitHub 上编辑',
    'Copy Markdown(page actions)': '复制 Markdown',
    'Copied Markdown(page actions)': '已复制 Markdown',
    'Open(page actions)': '打开',
    'Table of Contents(inline table of contents)': '目录',
  },
  'zh-TW': {
    displayName: '繁體中文',
    'Search(search dialog)': '搜尋文件',
    'Search(search trigger)': '搜尋文件',
    'No results found(search dialog)': '找不到相關結果',
    'On this page(table of contents)': '本頁目錄',
    'No Headings(table of contents)': '暫無目錄',
    'Last updated on(page footer)': '最後更新於',
    'Choose a language(language switcher)': '選擇語言',
    'Language(language switcher)': '語言',
    'Next Page(pagination)': '下一頁',
    'Previous Page(pagination)': '上一頁',
    'Edit on GitHub(edit page)': '在 GitHub 上編輯',
    'Copy Markdown(page actions)': '複製 Markdown',
    'Copied Markdown(page actions)': '已複製 Markdown',
    'Open(page actions)': '開啟',
    'Table of Contents(inline table of contents)': '目錄',
  },
  ja: {
    displayName: '日本語',
    'Search(search dialog)': 'ドキュメントを検索',
    'Search(search trigger)': 'ドキュメントを検索',
    'No results found(search dialog)': '結果が見つかりません',
    'On this page(table of contents)': 'このページの内容',
    'No Headings(table of contents)': '見出しがありません',
    'Last updated on(page footer)': '最終更新',
    'Choose a language(language switcher)': '言語を選択',
    'Language(language switcher)': '言語',
    'Next Page(pagination)': '次のページ',
    'Previous Page(pagination)': '前のページ',
    'Edit on GitHub(edit page)': 'GitHub で編集',
    'Copy Markdown(page actions)': 'Markdown をコピー',
    'Copied Markdown(page actions)': 'Markdown をコピーしました',
    'Open(page actions)': '開く',
    'Table of Contents(inline table of contents)': '目次',
  },
  ko: {
    displayName: '한국어',
    'Search(search dialog)': '문서 검색',
    'Search(search trigger)': '문서 검색',
    'No results found(search dialog)': '검색 결과가 없습니다',
    'On this page(table of contents)': '이 페이지 목차',
    'No Headings(table of contents)': '제목 없음',
    'Last updated on(page footer)': '마지막 업데이트',
    'Choose a language(language switcher)': '언어 선택',
    'Language(language switcher)': '언어',
    'Next Page(pagination)': '다음 페이지',
    'Previous Page(pagination)': '이전 페이지',
    'Edit on GitHub(edit page)': 'GitHub에서 편집',
    'Copy Markdown(page actions)': 'Markdown 복사',
    'Copied Markdown(page actions)': 'Markdown 복사됨',
    'Open(page actions)': '열기',
    'Table of Contents(inline table of contents)': '목차',
  },
  es: {
    displayName: 'Español',
    'Search(search dialog)': 'Buscar en la documentación',
    'Search(search trigger)': 'Buscar documentación',
    'No results found(search dialog)': 'No se encontraron resultados',
    'On this page(table of contents)': 'En esta página',
    'No Headings(table of contents)': 'Sin encabezados',
    'Last updated on(page footer)': 'Última actualización el',
    'Choose a language(language switcher)': 'Elegir idioma',
    'Language(language switcher)': 'Idioma',
    'Next Page(pagination)': 'Página siguiente',
    'Previous Page(pagination)': 'Página anterior',
    'Edit on GitHub(edit page)': 'Editar en GitHub',
    'Copy Markdown(page actions)': 'Copiar Markdown',
    'Copied Markdown(page actions)': 'Markdown copiado',
    'Open(page actions)': 'Abrir',
    'Table of Contents(inline table of contents)': 'Tabla de contenidos',
  },
  fr: {
    displayName: 'Français',
    'Search(search dialog)': 'Rechercher dans la documentation',
    'Search(search trigger)': 'Rechercher',
    'No results found(search dialog)': 'Aucun résultat trouvé',
    'On this page(table of contents)': 'Sur cette page',
    'No Headings(table of contents)': 'Aucun titre',
    'Last updated on(page footer)': 'Dernière mise à jour le',
    'Choose a language(language switcher)': 'Choisir une langue',
    'Language(language switcher)': 'Langue',
    'Next Page(pagination)': 'Page suivante',
    'Previous Page(pagination)': 'Page précédente',
    'Edit on GitHub(edit page)': 'Modifier sur GitHub',
    'Copy Markdown(page actions)': 'Copier le Markdown',
    'Copied Markdown(page actions)': 'Markdown copié',
    'Open(page actions)': 'Ouvrir',
    'Table of Contents(inline table of contents)': 'Sommaire',
  },
  de: {
    displayName: 'Deutsch',
    'Search(search dialog)': 'Dokumentation durchsuchen',
    'Search(search trigger)': 'Suchen',
    'No results found(search dialog)': 'Keine Ergebnisse gefunden',
    'On this page(table of contents)': 'Auf dieser Seite',
    'No Headings(table of contents)': 'Keine Überschriften',
    'Last updated on(page footer)': 'Zuletzt aktualisiert am',
    'Choose a language(language switcher)': 'Sprache wählen',
    'Language(language switcher)': 'Sprache',
    'Next Page(pagination)': 'Nächste Seite',
    'Previous Page(pagination)': 'Vorherige Seite',
    'Edit on GitHub(edit page)': 'Auf GitHub bearbeiten',
    'Copy Markdown(page actions)': 'Markdown kopieren',
    'Copied Markdown(page actions)': 'Markdown kopiert',
    'Open(page actions)': 'Öffnen',
    'Table of Contents(inline table of contents)': 'Inhaltsverzeichnis',
  },
  pt: {
    displayName: 'Português',
    'Search(search dialog)': 'Pesquisar documentação',
    'Search(search trigger)': 'Pesquisar',
    'No results found(search dialog)': 'Nenhum resultado encontrado',
    'On this page(table of contents)': 'Nesta página',
    'No Headings(table of contents)': 'Sem títulos',
    'Last updated on(page footer)': 'Última atualização em',
    'Choose a language(language switcher)': 'Escolher idioma',
    'Language(language switcher)': 'Idioma',
    'Next Page(pagination)': 'Próxima página',
    'Previous Page(pagination)': 'Página anterior',
    'Edit on GitHub(edit page)': 'Editar no GitHub',
    'Copy Markdown(page actions)': 'Copiar Markdown',
    'Copied Markdown(page actions)': 'Markdown copiado',
    'Open(page actions)': 'Abrir',
    'Table of Contents(inline table of contents)': 'Sumário',
  },
  ru: {
    displayName: 'Русский',
    'Search(search dialog)': 'Поиск по документации',
    'Search(search trigger)': 'Поиск',
    'No results found(search dialog)': 'Ничего не найдено',
    'On this page(table of contents)': 'На этой странице',
    'No Headings(table of contents)': 'Нет заголовков',
    'Last updated on(page footer)': 'Последнее обновление',
    'Choose a language(language switcher)': 'Выбрать язык',
    'Language(language switcher)': 'Язык',
    'Next Page(pagination)': 'Следующая страница',
    'Previous Page(pagination)': 'Предыдущая страница',
    'Edit on GitHub(edit page)': 'Редактировать на GitHub',
    'Copy Markdown(page actions)': 'Копировать Markdown',
    'Copied Markdown(page actions)': 'Markdown скопирован',
    'Open(page actions)': 'Открыть',
    'Table of Contents(inline table of contents)': 'Содержание',
  },
  it: {
    displayName: 'Italiano',
    'Search(search dialog)': 'Cerca nella documentazione',
    'Search(search trigger)': 'Cerca',
    'No results found(search dialog)': 'Nessun risultato trovato',
    'On this page(table of contents)': 'In questa pagina',
    'No Headings(table of contents)': 'Nessuna intestazione',
    'Last updated on(page footer)': 'Ultimo aggiornamento il',
    'Choose a language(language switcher)': 'Scegli lingua',
    'Language(language switcher)': 'Lingua',
    'Next Page(pagination)': 'Pagina successiva',
    'Previous Page(pagination)': 'Pagina precedente',
    'Edit on GitHub(edit page)': 'Modifica su GitHub',
    'Copy Markdown(page actions)': 'Copia Markdown',
    'Copied Markdown(page actions)': 'Markdown copiato',
    'Open(page actions)': 'Apri',
    'Table of Contents(inline table of contents)': 'Indice',
  },
  ar: {
    displayName: 'العربية',
    'Search(search dialog)': 'ابحث في التوثيق',
    'Search(search trigger)': 'بحث',
    'No results found(search dialog)': 'لم يتم العثور على نتائج',
    'On this page(table of contents)': 'في هذه الصفحة',
    'No Headings(table of contents)': 'لا توجد عناوين',
    'Last updated on(page footer)': 'آخر تحديث في',
    'Choose a language(language switcher)': 'اختر اللغة',
    'Language(language switcher)': 'اللغة',
    'Next Page(pagination)': 'الصفحة التالية',
    'Previous Page(pagination)': 'الصفحة السابقة',
    'Edit on GitHub(edit page)': 'تعديل على GitHub',
    'Copy Markdown(page actions)': 'نسخ Markdown',
    'Copied Markdown(page actions)': 'تم نسخ Markdown',
    'Open(page actions)': 'فتح',
    'Table of Contents(inline table of contents)': 'جدول المحتويات',
  },
});
