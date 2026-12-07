import type { AppLocale } from './i18n';

export interface NotFoundMessages {
  title: string;
  description: string;
  home: string;
  docs: string;
  search: string;
}

export const NOT_FOUND_MESSAGES: Record<AppLocale, NotFoundMessages> = {
  en: {
    title: 'Page not found',
    description: 'This page may have moved or never existed. Search the docs or start from one of the pages below.',
    home: 'Home',
    docs: 'Docs',
    search: 'Search docs',
  },
  zh: {
    title: '页面不存在',
    description: '这个页面可能已经移动或从未存在。可以搜索文档，或从下面的页面重新开始。',
    home: '首页',
    docs: '文档',
    search: '搜索文档',
  },
  'zh-TW': {
    title: '找不到頁面',
    description: '這個頁面可能已經移動或從未存在。可以搜尋文件，或從下面的頁面重新開始。',
    home: '首頁',
    docs: '文件',
    search: '搜尋文件',
  },
  ja: {
    title: 'ページが見つかりません',
    description: 'このページは移動したか、存在しない可能性があります。ドキュメントを検索するか、下のページから探してください。',
    home: 'ホーム',
    docs: 'ドキュメント',
    search: 'ドキュメントを検索',
  },
  ko: {
    title: '페이지를 찾을 수 없습니다',
    description: '페이지가 이동되었거나 존재하지 않습니다. 문서를 검색하거나 아래 페이지에서 다시 시작하세요.',
    home: '홈',
    docs: '문서',
    search: '문서 검색',
  },
  es: {
    title: 'Página no encontrada',
    description: 'Puede que esta página se haya movido o que nunca haya existido. Busca en la documentación o empieza desde una de estas páginas.',
    home: 'Inicio',
    docs: 'Documentación',
    search: 'Buscar en la documentación',
  },
  fr: {
    title: 'Page introuvable',
    description: 'Cette page a peut-être été déplacée ou n’a jamais existé. Recherchez dans la documentation ou repartez de l’une des pages ci-dessous.',
    home: 'Accueil',
    docs: 'Documentation',
    search: 'Rechercher dans la documentation',
  },
  de: {
    title: 'Seite nicht gefunden',
    description: 'Diese Seite wurde verschoben oder hat nie existiert. Durchsuche die Dokumentation oder starte auf einer der Seiten unten.',
    home: 'Startseite',
    docs: 'Dokumentation',
    search: 'Dokumentation durchsuchen',
  },
  pt: {
    title: 'Página não encontrada',
    description: 'Esta página pode ter sido movida ou nunca ter existido. Pesquise na documentação ou comece por uma das páginas abaixo.',
    home: 'Início',
    docs: 'Documentação',
    search: 'Pesquisar documentação',
  },
  ru: {
    title: 'Страница не найдена',
    description: 'Возможно, страница была перемещена или никогда не существовала. Воспользуйтесь поиском по документации или начните с одной из страниц ниже.',
    home: 'Главная',
    docs: 'Документация',
    search: 'Поиск по документации',
  },
  it: {
    title: 'Pagina non trovata',
    description: 'Questa pagina potrebbe essere stata spostata o non essere mai esistita. Cerca nella documentazione o riparti da una delle pagine qui sotto.',
    home: 'Home',
    docs: 'Documentazione',
    search: 'Cerca nella documentazione',
  },
  ar: {
    title: 'الصفحة غير موجودة',
    description: 'ربما نُقلت هذه الصفحة أو لم تكن موجودة أصلًا. ابحث في التوثيق أو ابدأ من إحدى الصفحات أدناه.',
    home: 'الرئيسية',
    docs: 'التوثيق',
    search: 'ابحث في التوثيق',
  },
};
