import { defineI18n } from 'fumadocs-core/i18n';
import { defineI18nUI } from 'fumadocs-ui/i18n';

export const SUPPORTED_LANGUAGES = ['en', 'zh', 'ja', 'ko'] as const;
export type AppLocale = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: AppLocale = 'en';

export const PREFIXED_LANGUAGES = ['zh', 'ja', 'ko'] as const;
export type PrefixedLocale = (typeof PREFIXED_LANGUAGES)[number];

export const HTML_LANG_MAP: Record<AppLocale, string> = {
  en: 'en',
  zh: 'zh-CN',
  ja: 'ja',
  ko: 'ko',
};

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
});
