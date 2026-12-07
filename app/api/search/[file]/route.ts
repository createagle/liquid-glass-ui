import { SUPPORTED_LANGUAGES, isAppLocale, type AppLocale } from '@/lib/i18n';
import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';

export const revalidate = false;
export const dynamicParams = false;

const COMPONENT_PREVIEW_RE = /^<ComponentPreview\b[^>]*\/?>$/;
const CARD_TAG_RE = /^<Card\b([\s\S]*?)\/?>$/;

function extractAttr(attrs: string, name: string): string | undefined {
  const match = attrs.match(new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)')`));
  return match?.[1] ?? match?.[2];
}

function normalizeContent(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || COMPONENT_PREVIEW_RE.test(trimmed)) {
    return null;
  }

  const cardMatch = trimmed.match(CARD_TAG_RE);
  if (cardMatch) {
    const attrs = cardMatch[1] ?? '';
    const title = extractAttr(attrs, 'title')?.trim();
    const description = extractAttr(attrs, 'description')?.trim();
    if (title && description) return `**${title}** — ${description}`;
    if (title) return `**${title}**`;
    if (description) return description;
    return null;
  }

  return raw;
}

/**
 * 按语言拆分静态索引。
 *
 * 12 种语言合并成单个 `/api/search` 约 31.5 MiB，超过 Cloudflare Pages 单文件 25 MiB 的上限
 * （部署会失败），用户首次搜索也要下载全部语言。这里每种语言单独建索引并导出为
 * `/api/search/<locale>.json`，客户端只拉取当前语言；开发时打开搜索也只加载
 * 当前语言的文档，避免 12 种语言的正文和索引全部常驻内存。
 *
 * 地址必须带 `.json` 后缀：Cloudflare Pages 按扩展名决定 Content-Type，无后缀时返回
 * `application/octet-stream` 且不压缩（约 2.6 MB 原样下发），带后缀后为 `application/json`
 * 并自动 Brotli 压缩（约 270 KB）。
 */
function createLocaleSearch(locale: AppLocale) {
  const localeSource = {
    ...source,
    _i18n: undefined,
    getPages: () => source.getPages(locale),
  } as typeof source;

  return createFromSource(localeSource, {
    language: 'multilingual',
    async buildIndex(page) {
      const structuredData = await page.data.structuredData();
      const keywordsText = page.data.keywords?.join(' ').trim();
      const cleanedContents = structuredData.contents.flatMap((entry) => {
        const normalized = normalizeContent(entry.content);
        return normalized ? [{ ...entry, content: normalized }] : [];
      });

      return {
        id: page.url,
        url: page.url,
        title: page.data.title,
        description: page.data.description,
        structuredData: {
          ...structuredData,
          contents: [
            ...cleanedContents,
            ...(keywordsText ? [{ heading: undefined, content: keywordsText }] : []),
          ],
        },
      };
    },
  });
}

const exported = new Map<AppLocale, Promise<unknown>>();

function loadExported(locale: AppLocale) {
  let promise = exported.get(locale);
  if (!promise) {
    promise = createLocaleSearch(locale).staticGET().then((res) => res.json());
    exported.set(locale, promise);
  }
  return promise;
}

export function generateStaticParams() {
  return SUPPORTED_LANGUAGES.map((locale) => ({ file: `${locale}.json` }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;
  const locale = file.endsWith('.json') ? file.slice(0, -'.json'.length) : '';
  if (!isAppLocale(locale)) return new Response('Not Found', { status: 404 });
  return Response.json(await loadExported(locale));
}
