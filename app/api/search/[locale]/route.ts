import { SUPPORTED_LANGUAGES } from '@/lib/i18n';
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

const { staticGET } = createFromSource(source, {
  // Zero-config multilingual tokenizer supporting all 12 site languages and mixed queries.
  localeMap: Object.fromEntries(
    SUPPORTED_LANGUAGES.map((locale) => [locale, { language: 'multilingual' }])
  ),
  buildIndex(page) {
    const keywordsText = page.data.keywords?.join(' ').trim();
    const cleanedContents = page.data.structuredData.contents.flatMap((entry) => {
      const normalized = normalizeContent(entry.content);
      return normalized ? [{ ...entry, content: normalized }] : [];
    });

    return {
      id: page.url,
      url: page.url,
      title: page.data.title,
      description: page.data.description,
      structuredData: {
        ...page.data.structuredData,
        contents: [
          ...cleanedContents,
          ...(keywordsText ? [{ heading: undefined, content: keywordsText }] : []),
        ],
      },
    };
  },
});

/**
 * 按语言拆分静态索引。
 *
 * 12 种语言合并成单个 `/api/search` 约 31.5 MiB，超过 Cloudflare Pages 单文件 25 MiB 的上限
 * （部署会失败），用户首次搜索也要下载全部语言。这里把合并导出按语言切成
 * `/api/search/<locale>`，客户端只拉取当前语言（约 3 MB）。
 */
let exported: Promise<Record<string, unknown>> | undefined;

function loadExported() {
  exported ??= (async () => {
    const res = await staticGET();
    const json = (await res.json()) as {
      type: string;
      data: Record<string, unknown>;
    };
    return json.data;
  })();
  return exported;
}

export async function generateStaticParams() {
  return Object.keys(await loadExported()).map((locale) => ({ locale }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> }
) {
  const { locale } = await params;
  const data = (await loadExported())[locale];
  if (!data) return new Response('Not Found', { status: 404 });
  return Response.json(data);
}
