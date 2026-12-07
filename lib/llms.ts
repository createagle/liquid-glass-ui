import { llms } from 'fumadocs-core/source';

import { filePreviewFormatsMarkdown } from '@/components/file-preview-format-matrix';
import { DEMO_META, getDemoSourceCode } from '@/lib/demo-source';
import {
  DEFAULT_LANGUAGE,
  i18nUI,
  localizeHref,
  normalizeLocale,
  PREFIXED_LANGUAGES,
  type AppLocale,
} from '@/lib/i18n';
import { absoluteUrl } from '@/lib/metadata';
import { source } from '@/lib/source';

/**
 * Files for AI tools, one set per language so a tool never loads 12
 * translations of the same docs:
 *
 * - `/llms.txt`, `/llms-full.txt`: English; `/<lang>/llms.txt`, `/<lang>/llms-full.txt`: the others
 * - `/llms.mdx/<page url>.md`: one page
 *
 * Pages are rewritten for agents: previews become their demo source, card
 * grids become link lists and site links point at the Markdown of the page.
 */
export const docsLlms = llms(source, {
  renderPage: async (page) => {
    const locale = normalizeLocale(page.locale);
    const body = toAgentMarkdown(await page.data.getText('processed'), locale);
    const description = page.data.description ? `\n> ${page.data.description}\n` : '';
    return `# ${page.data.title}\n\nURL: ${absoluteUrl(page.url)}\nMarkdown: ${markdownUrl(page.url)}\n${description}\n${body}`;
  },
  renderUrl: (item) => (/^\/.*\.(md|txt)$/.test(item.url) ? markdownUrl(item.url) : absoluteUrl(item.url)),
});

/** `/llms.txt` or `/llms-full.txt` of one language. */
export async function serveLlmsFile(
  file: '/llms.txt' | '/llms-full.txt',
  lang: AppLocale
): Promise<Response> {
  const res = (await docsLlms.serve(file, lang))!;
  if (file !== '/llms-full.txt') {
    const text = await res.text();
    return new Response(`${text.trimEnd()}\n\n${otherLanguages(lang)}\n`, { headers: res.headers });
  }
  return res;
}

/** The `.md` URL of a page, or the absolute URL of a file already ending in `.md` / `.txt`. */
function markdownUrl(url: string): string {
  if (/\.(md|txt)$/.test(url)) return absoluteUrl(`/llms.mdx${url}`);
  return absoluteUrl(`/llms.mdx${url.replace(/\/$/, '')}.md`);
}

/** Links to the other languages' indexes, at the end of every `llms.txt`. */
function otherLanguages(lang: AppLocale): string {
  const lines = [DEFAULT_LANGUAGE, ...PREFIXED_LANGUAGES]
    .filter((l) => l !== lang)
    .map((l) => {
      const name = i18nUI.provider(l).translations?.displayName ?? l;
      return `- [${name}](${absoluteUrl(localizeHref('/llms.txt', l))}): ${absoluteUrl(localizeHref('/llms-full.txt', l))}`;
    });
  return ['## Other languages', '', ...lines].join('\n');
}

/** Processed MDX → Markdown an agent can use, leaving code fences alone. */
function toAgentMarkdown(markdown: string, locale: AppLocale): string {
  // Odd parts are fenced code blocks
  return markdown
    .split(/(^```[\s\S]*?^```)/m)
    .map((part, i) => (i % 2 === 1 ? part : rewriteProse(part, locale)))
    .join('')
    .replace(/\n{3,}/g, '\n\n');
}

function rewriteProse(text: string, locale: AppLocale): string {
  return (
    text
      // Live previews → the demo's source
      .replace(/<ComponentPreview\b([\s\S]*?)\/>/g, (_, attrs: string) => {
        const name = readAttr(attrs, 'name');
        const code = name ? getDemoSourceCode(name) : null;
        if (!name || !code) return '';
        return `\`\`\`tsx title="${DEMO_META[name]?.title ?? name}"\n${code}\n\`\`\``;
      })
      .replace(/<FilePreviewFormatMatrix\b[\s\S]*?\/>/g, () => filePreviewFormatsMarkdown(locale))
      // Card grids → link lists
      .replace(/<\/?Cards>/g, '')
      .replace(/<Card\b([\s\S]*?)\/>/g, (_, attrs: string) => {
        const title = readAttr(attrs, 'title') ?? '';
        const href = readAttr(attrs, 'href');
        const description = readAttr(attrs, 'description');
        const link = href ? `[${title}](${siteLink(href)})` : title;
        return `- ${link}${description ? `: ${description}` : ''}`;
      })
      // Heading anchors such as `## Title [#title]`
      .replace(/^(#{1,6} .*?) \[#[^\]\s]+\]$/gm, '$1')
      // Links inside the docs → the page's Markdown
      .replace(/\]\((\/[^)\s]*)\)/g, (_, href: string) => `](${siteLink(href)})`)
  );
}

function siteLink(href: string): string {
  const [path, hash = ''] = href.split('#');
  if (/^(\/[a-z]{2}(-[A-Z]{2})?)?\/docs(\/|$)/.test(path)) return markdownUrl(path) + (hash ? `#${hash}` : '');
  return absoluteUrl(href);
}

function readAttr(attrs: string, name: string): string | undefined {
  return attrs.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
}
