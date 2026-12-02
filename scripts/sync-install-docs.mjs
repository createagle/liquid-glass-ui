/**
 * Synchronizes the Shadcn Registry installation blocks across all component,
 * block, blocks-overview, and global-settings documentation pages so every page
 * shows both:
 *   1. Direct full-URL installation (`npx shadcn@latest add .../r/<name>.json`)
 *   2. Registering the `@liquid-glass` registry, then installing by namespace
 *
 * Usage: `node scripts/sync-install-docs.mjs`
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = path.join(ROOT, 'content', 'docs');
const REGISTRY_PATH = path.join(ROOT, 'registry.json');

const REGISTRY_BASE_URL = (
  process.env.REGISTRY_BASE_URL || 'https://liquid-glass-ui.createagle.top/r'
).replace(/\/+$/, '');
const REGISTRY_NAMESPACE = '@liquid-glass';

const TITLES = {
  '': {
    url: '1. Install directly via URL',
    registry: '2. Register registry, then install',
  },
  '.zh': {
    url: '1. 直接通过完整 URL 安装',
    registry: '2. 先注册 Registry，再安装',
  },
  '.zh-TW': {
    url: '1. 直接透過完整 URL 安裝',
    registry: '2. 先註冊 Registry，再安裝',
  },
  '.ja': {
    url: '1. URL から直接インストール',
    registry: '2. Registry を登録してからインストール',
  },
  '.ko': {
    url: '1. 전체 URL로 직접 설치',
    registry: '2. Registry 등록 후 설치',
  },
  '.es': {
    url: '1. Instalar directamente por URL',
    registry: '2. Registrar el Registry e instalar',
  },
  '.fr': {
    url: '1. Installer directement par URL',
    registry: '2. Enregistrer le Registry puis installer',
  },
  '.de': {
    url: '1. Direkt per URL installieren',
    registry: '2. Registry registrieren und installieren',
  },
  '.pt': {
    url: '1. Instalar diretamente por URL',
    registry: '2. Registrar o Registry e instalar',
  },
  '.ru': {
    url: '1. Установка напрямую по URL',
    registry: '2. Зарегистрировать Registry и установить',
  },
  '.it': {
    url: '1. Installa direttamente tramite URL',
    registry: '2. Registra il Registry e poi installa',
  },
  '.ar': {
    url: '1. التثبيت مباشرةً عبر الرابط الكامل',
    registry: '2. تسجيل Registry أولًا ثم التثبيت',
  },
};

for (const [suffix, titles] of Object.entries(TITLES)) {
  if (titles.url.includes('"') || titles.registry.includes('"')) {
    throw new Error(`Title for suffix "${suffix}" must not contain ASCII double quotes`);
  }
}

const SUFFIX_RE = /\.(zh-TW|zh|ja|ko|es|fr|de|pt|ru|it|ar)$/;

function parseDocName(filePath) {
  const base = path.basename(filePath, '.mdx');
  const match = base.match(SUFFIX_RE);
  const suffix = match ? match[0] : '';
  const slug = match ? base.slice(0, -suffix.length) : base;
  return { slug, suffix };
}

function buildInstallSnippet(suffix, itemName, eol) {
  const titles = TITLES[suffix];
  if (!titles) {
    throw new Error(`Unsupported locale suffix "${suffix}"`);
  }

  return [
    `\`\`\`bash title="${titles.url}"`,
    `npx shadcn@latest add ${REGISTRY_BASE_URL}/${itemName}.json`,
    '```',
    '',
    `\`\`\`bash title="${titles.registry}"`,
    `npx shadcn@latest registry add "${REGISTRY_NAMESPACE}=${REGISTRY_BASE_URL}/{name}.json"`,
    `npx shadcn@latest add ${REGISTRY_NAMESPACE}/${itemName}`,
    '```',
  ].join(eol);
}

const REGISTRY_SECTION_RE =
  /^(## [^\n]*Shadcn Registry[^\n]*\r?\n\r?\n)((?:```bash[^\n]*\r?\n[\s\S]*?```)(?:\r?\n\r?\n```bash[^\n]*\r?\n[\s\S]*?```)*)/m;

const BLOCKS_INDEX_SECTION_RE =
  /^(## [^\n]+\r?\n\r?\n[^\n]+\r?\n\r?\n)((?:```bash[^\n]*\r?\n[\s\S]*?```)(?:\r?\n\r?\n```bash[^\n]*\r?\n[\s\S]*?```)*)/m;

function collectTargets() {
  const targets = [];

  const listMdx = (dir) =>
    fs
      .readdirSync(dir)
      .filter((name) => name.endsWith('.mdx'))
      .sort()
      .map((name) => path.join(dir, name));

  for (const filePath of listMdx(path.join(DOCS_DIR, 'components'))) {
    const { slug, suffix } = parseDocName(filePath);
    if (slug === 'index') continue;
    targets.push({ filePath, itemName: slug, suffix, mode: 'registry-heading' });
  }

  for (const filePath of listMdx(path.join(DOCS_DIR, 'blocks'))) {
    const { slug, suffix } = parseDocName(filePath);
    if (slug === 'index') {
      targets.push({ filePath, itemName: 'data-table', suffix, mode: 'blocks-index' });
    } else {
      targets.push({ filePath, itemName: slug, suffix, mode: 'registry-heading' });
    }
  }

  for (const filePath of listMdx(DOCS_DIR)) {
    const { slug, suffix } = parseDocName(filePath);
    if (slug !== 'liquid-glass') continue;
    targets.push({
      filePath,
      itemName: 'liquid-glass-provider',
      suffix,
      mode: 'registry-heading',
    });
  }

  return targets;
}

function main() {
  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
  const validItems = new Set(registry.items.map((item) => item.name));

  const targets = collectTargets();
  let updatedCount = 0;

  for (const { filePath, itemName, suffix, mode } of targets) {
    if (!validItems.has(itemName)) {
      throw new Error(`${path.relative(ROOT, filePath)}: "${itemName}" not found in registry.json`);
    }

    const original = fs.readFileSync(filePath, 'utf8');
    const eol = original.includes('\r\n') ? '\r\n' : '\n';
    const snippet = buildInstallSnippet(suffix, itemName, eol);

    const pattern =
      mode === 'blocks-index' ? BLOCKS_INDEX_SECTION_RE : REGISTRY_SECTION_RE;
    const match = original.match(pattern);
    if (!match) {
      throw new Error(
        `${path.relative(ROOT, filePath)}: failed to match installation section (${mode})`
      );
    }

    if (mode === 'blocks-index' && !match[2].includes(itemName)) {
      throw new Error(
        `${path.relative(ROOT, filePath)}: matched bash block does not contain "${itemName}"`
      );
    }

    const updated =
      original.slice(0, match.index) +
      match[1] +
      snippet +
      original.slice(match.index + match[0].length);

    if (updated !== original) {
      fs.writeFileSync(filePath, updated, 'utf8');
      updatedCount++;
    }
  }

  console.log(
    `Checked ${targets.length} install doc files; updated ${updatedCount} file(s).`
  );
}

main();
