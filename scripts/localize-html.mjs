/**
 * Sets `<html lang dir>` of the exported pages to the language of the page.
 *
 * All languages share one root layout, which cannot know the page it wraps, so Next.js exports
 * every page as `lang="en"` and the client corrects it. (A root layout per language would turn
 * every language switch into a full page load.) The language is read from the page itself: the
 * `hreflang` whose URL is the canonical one.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = 'out';
const RTL_LANGUAGES = new Set(['ar']);

const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'))?.[1];

function pageLanguage(html) {
  const links = html.match(/<link\b[^>]*>/g) ?? [];
  const canonical = links.find((tag) => attr(tag, 'rel') === 'canonical');
  if (!canonical) return null;
  const url = attr(canonical, 'href');
  const self = links.find(
    (tag) =>
      attr(tag, 'rel') === 'alternate' &&
      attr(tag, 'href') === url &&
      attr(tag, 'hreflang') !== 'x-default'
  );
  return (self && attr(self, 'hreflang')) ?? null;
}

const counts = {};
const unknown = [];

for (const file of readdirSync(OUT_DIR, { recursive: true })) {
  if (!file.endsWith('.html')) continue;
  // Demo frames and the 404 page have no language of their own
  if (/^(preview[\\/]|404\.html|_not-found)/.test(file)) continue;
  // Static files copied as they are, such as the file-preview samples
  if (existsSync(join('public', file))) continue;

  const path = join(OUT_DIR, file);
  const html = readFileSync(path, 'utf8');
  const lang = pageLanguage(html);
  if (!lang) {
    unknown.push(file);
    continue;
  }

  const dir = RTL_LANGUAGES.has(lang) ? 'rtl' : 'ltr';
  const localized = html.replace(/<html\b[^>]*>/, (tag) =>
    tag.replace(/\s(?:lang|dir)="[^"]*"/g, '').replace('<html', `<html lang="${lang}" dir="${dir}"`)
  );
  if (localized !== html) writeFileSync(path, localized);
  counts[lang] = (counts[lang] ?? 0) + 1;
}

if (unknown.length > 0) {
  console.error(
    `Pages without a canonical URL or hreflang (see lib/metadata.ts):\n${unknown.join('\n')}`
  );
  process.exit(1);
}
console.log('Localized <html>:', counts);
