import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const UI_DIR = path.resolve(ROOT_DIR, 'components', 'ui');
/**
 * Multi-file components (DataTable, editors...). Each `components/blocks/<name>/`
 * directory becomes one `registry:block` item; files install to
 * `@components/blocks/<name>/...` so absolute imports stay identical between this
 * repo and consumer projects. Optional `registry-item.json` in the directory
 * overrides title / description / categories / docs and pins dependency versions.
 */
const BLOCKS_DIR = path.resolve(ROOT_DIR, 'components', 'blocks');
const BLOCK_META_FILE = 'registry-item.json';
const BLOCK_SOURCE_EXTENSIONS = new Set(['.ts', '.tsx', '.css']);
const OUTPUT_PATH = path.resolve(ROOT_DIR, 'registry.json');

const REGISTRY_NAME = 'liquid-glass-ui';
const REGISTRY_NAMESPACE = '@liquid-glass';
const REGISTRY_HOMEPAGE =
  process.env.REGISTRY_HOMEPAGE || 'https://liquid-glass-ui.createagle.top';
const REGISTRY_BASE_URL = (
  process.env.REGISTRY_BASE_URL || 'https://liquid-glass-ui.createagle.top/r'
).replace(/\/+$/, '');

const BUILTIN_PACKAGES = new Set(['react', 'react-dom', 'next']);
const IMPORT_PATTERN =
  /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;

function assertWithinRoot(targetPath) {
  const resolved = path.resolve(targetPath);
  if (resolved !== ROOT_DIR && !resolved.startsWith(ROOT_DIR + path.sep)) {
    throw new Error(`Refusing to access path outside repository root: ${targetPath}`);
  }
  return resolved;
}

function toPosixRelative(absPath) {
  return path.relative(ROOT_DIR, absPath).split(path.sep).join('/');
}

function toTitle(slug) {
  return slug
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

function toRootPackageName(specifier) {
  if (specifier.startsWith('@')) {
    const parts = specifier.split('/');
    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : specifier;
  }
  return specifier.split('/')[0];
}

function resolveLocalModule(importPath) {
  const rel = importPath.replace(/^@\//, '');
  const candidates = [
    path.resolve(ROOT_DIR, `${rel}.tsx`),
    path.resolve(ROOT_DIR, `${rel}.ts`),
    path.resolve(ROOT_DIR, rel, 'index.tsx'),
    path.resolve(ROOT_DIR, rel, 'index.ts'),
  ];

  for (const candidate of candidates) {
    assertWithinRoot(candidate);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function extractImports(sourceCode) {
  const specifiers = [];
  for (const match of sourceCode.matchAll(IMPORT_PATTERN)) {
    const specifier = match[1] || match[2];
    if (specifier) {
      specifiers.push(specifier);
    }
  }
  return specifiers;
}

function formatRegistryDep(name) {
  if (REGISTRY_BASE_URL) {
    return `${REGISTRY_BASE_URL}/${name}.json`;
  }
  return `${REGISTRY_NAMESPACE}/${name}`;
}

/**
 * `LiquidGlassProvider` applies accent presets by setting `data-apple-accent`
 * on the root, so consumers need the matching CSS rules. They are generated
 * from `LIQUID_GLASS_ACCENTS` (single source of truth) and shipped unlayered with
 * `:root` / `:root.dark` specificity so they override the default `cssVars`.
 */
function buildAccentPresetCss() {
  const providerPath = assertWithinRoot(
    path.join(UI_DIR, 'liquid-glass-provider.tsx')
  );
  const source = fs.readFileSync(providerPath, 'utf8');
  const block = source.match(
    /export const LIQUID_GLASS_ACCENTS = \{([\s\S]*?)\n\} as const/
  );
  if (!block) {
    throw new Error('LIQUID_GLASS_ACCENTS not found in liquid-glass-provider.tsx');
  }

  const HEX = '"(#[0-9a-fA-F]{3,8})"';
  const entry = new RegExp(
    `(\\w+): \\{[^}]*?light: ${HEX},[^}]*?dark: ${HEX},[^}]*?pressedLight: ${HEX},[^}]*?pressedDark: ${HEX}`,
    'g'
  );

  const css = {};
  for (const [, name, light, dark, pressedLight, pressedDark] of block[1].matchAll(entry)) {
    const attr = `[data-apple-accent="${name}"]`;
    css[`:root${attr}, ${attr}`] = {
      '--apple-accent': light,
      '--apple-accent-pressed': pressedLight,
    };
    css[`:root.dark${attr}, .dark${attr}, .dark ${attr}`] = {
      '--apple-accent': dark,
      '--apple-accent-pressed': pressedDark,
    };
  }

  if (Object.keys(css).length === 0) {
    throw new Error('No accent presets parsed from LIQUID_GLASS_ACCENTS');
  }
  return css;
}

function buildLiquidFoundationItem() {
  const files = [];
  for (const [relPath, type] of [['lib/liquid-motion.ts', 'registry:lib']]) {
    const abs = assertWithinRoot(path.resolve(ROOT_DIR, relPath));
    if (fs.existsSync(abs)) {
      files.push({ path: relPath, type });
    }
  }

  return {
    name: 'liquid-glass',
    type: 'registry:style',
    title: 'Liquid Glass Foundation',
    description:
      'Apple macOS 27 & iOS 27 system color tokens, @liqui-design/glass refraction tokens, and Motion spring physics.',
    dependencies: ['@liqui-design/glass', 'motion'],
    files,
    css: {
      ...buildAccentPresetCss(),
      ...buildTintScopeCss(LIQUID_CSS_VARS),
    },
    cssVars: LIQUID_CSS_VARS,
  };
}

const LIQUID_CSS_VARS = {
      light: {
        'apple-accent': '#0088ff',
        'apple-accent-pressed': '#0078f0',
        'apple-blue': 'var(--apple-accent)',
        'apple-blue-pressed': 'var(--apple-accent-pressed)',
        'apple-green': '#34c759',
        'apple-red': '#ff383c',
        'apple-red-pressed': '#e5292d',
        'apple-fill-bordered-mac': 'color-mix(in srgb, rgb(0 0 0) 8%, var(--background))',
        'apple-fill-bordered-mac-hover': 'color-mix(in srgb, rgb(0 0 0) 12%, var(--background))',
        'apple-fill-bordered-mac-pressed': 'color-mix(in srgb, rgb(0 0 0) 16%, var(--background))',
        'apple-fill-bordered-ios': 'color-mix(in srgb, rgb(118 118 128) 12%, var(--background))',
        'apple-fill-bordered-ios-pressed': 'color-mix(in srgb, rgb(118 118 128) 22%, var(--background))',
        'apple-fill-over-glass': 'rgba(0, 0, 0, 0.12)',
        'apple-fill-over-glass-pressed': 'rgba(0, 0, 0, 0.2)',
        'apple-fill-destructive-ios': 'color-mix(in srgb, rgb(255 56 60) 14%, var(--background))',
        'apple-fill-destructive-ios-pressed': 'color-mix(in srgb, rgb(255 56 60) 22%, var(--background))',
        'apple-fill-destructive-mac': 'color-mix(in srgb, rgb(245 47 50) 23%, var(--background))',
        'apple-fill-destructive-mac-pressed': 'color-mix(in srgb, rgb(245 47 50) 31%, var(--background))',
        'apple-label-destructive-mac': '#f52f32',
        'chart-1': '#0088ff',
        'chart-2': '#34c759',
        'chart-3': '#ff8d28',
        'chart-4': '#cb30e0',
        'chart-5': '#00c0e8',
        'liquid-glass-tint': '0.75',
        'liquid-glass-ease': 'calc(0.1 * var(--liquid-glass-tint, 0.75) + 0.9 * var(--liquid-glass-tint, 0.75) * var(--liquid-glass-tint, 0.75))',
        'liquid-surface-alpha': 'calc(0.14 + var(--liquid-glass-ease) * 0.8)',
        'liquid-surface-menu-alpha': 'calc(0.18 + var(--liquid-glass-ease) * 0.76)',
        'liquid-surface-sheet-alpha': 'calc(0.16 + var(--liquid-glass-ease) * 0.78)',
        'liquid-surface': 'rgb(240 242 246 / var(--liquid-surface-alpha))',
        'liquid-surface-hover': 'rgb(246 247 250 / min(0.98, calc(var(--liquid-surface-alpha) + 0.1)))',
        'liquid-surface-menu': 'rgb(255 255 255 / var(--liquid-surface-menu-alpha))',
        'liquid-surface-sheet': 'rgb(255 255 255 / var(--liquid-surface-sheet-alpha))',
        'liquid-blur': 'calc(2px + var(--liquid-glass-tint, 0.75) * 10px)',
        'liquid-blur-small': 'calc(1.1px + var(--liquid-glass-tint, 0.75) * 1.6px)',
        'liquid-blur-menu': 'calc(1.6px + var(--liquid-glass-tint, 0.75) * 2.4px)',
        'liquid-blur-medium': 'calc(1.8px + var(--liquid-glass-tint, 0.75) * 2.8px)',
        'liquid-blur-large': 'calc(2.2px + var(--liquid-glass-tint, 0.75) * 3.2px)',
        'liquid-saturate': 'calc(0.74 + var(--liquid-glass-tint, 0.75) * 0.4)',
        'lq-text': 'rgba(0, 0, 0, 0.85)',
        'lq-text-dim': 'rgba(0, 0, 0, 0.5)',
        'lq-tint': 'rgb(255 255 255 / calc(0.12 + var(--liquid-glass-ease) * 0.88))',
        'lq-tint-deep': 'rgb(248 249 252 / calc(0.05 + var(--liquid-glass-ease) * 0.87))',
        'lq-rim-hi': 'rgba(255, 255, 255, 0.85)',
        'lq-rim-lo': 'rgba(255, 255, 255, 0.28)',
        'lq-shadow':
          '0 24px 60px rgba(10, 15, 40, 0.35), 0 4px 14px rgba(10, 15, 40, 0.18)',
        'lq-highlight': 'rgba(255, 255, 255, 0.5)',
        'lq-control': 'rgba(255, 255, 255, 0.72)',
        'lq-control-rim': 'rgba(28, 28, 40, 0.16)',
        'lq-accent': 'var(--apple-accent)',
        'lq-danger': '#ff383c',
        'lq-danger-text': '#e0262b',
        'lq-scrim': 'rgba(12, 14, 28, 0.32)',
      },
      dark: {
        'apple-accent': '#0091ff',
        'apple-accent-pressed': '#0a99ff',
        'apple-blue': 'var(--apple-accent)',
        'apple-blue-pressed': 'var(--apple-accent-pressed)',
        'apple-green': '#30d158',
        'apple-red': '#ff4245',
        'apple-red-pressed': '#ff5a5d',
        'apple-fill-bordered-mac': 'color-mix(in srgb, rgb(255 255 255) 8%, var(--background))',
        'apple-fill-bordered-mac-hover': 'color-mix(in srgb, rgb(255 255 255) 13%, var(--background))',
        'apple-fill-bordered-mac-pressed': 'color-mix(in srgb, rgb(255 255 255) 18%, var(--background))',
        'apple-fill-bordered-ios': 'color-mix(in srgb, rgb(120 120 128) 28%, var(--background))',
        'apple-fill-bordered-ios-pressed': 'color-mix(in srgb, rgb(120 120 128) 38%, var(--background))',
        'apple-fill-over-glass': 'rgba(255, 255, 255, 0.15)',
        'apple-fill-over-glass-pressed': 'rgba(255, 255, 255, 0.24)',
        'apple-fill-destructive-ios': 'color-mix(in srgb, rgb(255 66 69) 14%, var(--background))',
        'apple-fill-destructive-ios-pressed': 'color-mix(in srgb, rgb(255 66 69) 22%, var(--background))',
        'apple-fill-destructive-mac': 'color-mix(in srgb, rgb(255 71 71) 25%, var(--background))',
        'apple-fill-destructive-mac-pressed': 'color-mix(in srgb, rgb(255 71 71) 33%, var(--background))',
        'apple-label-destructive-mac': '#ff4747',
        'chart-1': '#0091ff',
        'chart-2': '#30d158',
        'chart-3': '#ff9230',
        'chart-4': '#db34f2',
        'chart-5': '#3cd3fe',
        'liquid-glass-ease': 'calc(0.1 * var(--liquid-glass-tint, 0.75) + 0.9 * var(--liquid-glass-tint, 0.75) * var(--liquid-glass-tint, 0.75))',
        'liquid-surface-alpha': 'calc(0.14 + var(--liquid-glass-ease) * 0.8)',
        'liquid-surface-menu-alpha': 'calc(0.18 + var(--liquid-glass-ease) * 0.76)',
        'liquid-surface-sheet-alpha': 'calc(0.16 + var(--liquid-glass-ease) * 0.78)',
        'liquid-surface': 'rgb(26 26 30 / var(--liquid-surface-alpha))',
        'liquid-surface-hover': 'rgb(38 38 44 / min(0.96, calc(var(--liquid-surface-alpha) + 0.1)))',
        'liquid-surface-menu': 'rgb(26 26 30 / var(--liquid-surface-menu-alpha))',
        'liquid-surface-sheet': 'rgb(22 22 26 / var(--liquid-surface-sheet-alpha))',
        'liquid-blur': 'calc(2px + var(--liquid-glass-tint, 0.75) * 10px)',
        'liquid-blur-small': 'calc(1.1px + var(--liquid-glass-tint, 0.75) * 1.6px)',
        'liquid-blur-menu': 'calc(1.6px + var(--liquid-glass-tint, 0.75) * 2.4px)',
        'liquid-blur-medium': 'calc(1.8px + var(--liquid-glass-tint, 0.75) * 2.8px)',
        'liquid-blur-large': 'calc(2.2px + var(--liquid-glass-tint, 0.75) * 3.2px)',
        'liquid-saturate': 'calc(0.74 + var(--liquid-glass-tint, 0.75) * 0.4)',
        'lq-text': 'rgba(255, 255, 255, 0.85)',
        'lq-text-dim': 'rgba(255, 255, 255, 0.55)',
        'lq-tint': 'color-mix(in srgb, rgb(255 255 255 / 0.08), rgb(64 64 70 / 0.96) calc(var(--liquid-glass-ease) * 100%))',
        'lq-tint-deep': 'color-mix(in srgb, rgb(160 160 175 / 0.05), rgb(44 44 50 / 0.96) calc(var(--liquid-glass-ease) * 100%))',
        'lq-rim-hi': 'rgba(255, 255, 255, 0.5)',
        'lq-rim-lo': 'rgba(255, 255, 255, 0.12)',
        'lq-shadow':
          '0 24px 60px rgba(0, 0, 5, 0.55), 0 4px 14px rgba(0, 0, 5, 0.35)',
        'lq-highlight': 'rgba(255, 255, 255, 0.18)',
        'lq-control': 'rgba(126, 128, 146, 0.3)',
        'lq-control-rim': 'rgba(255, 255, 255, 0.22)',
        'lq-accent': 'var(--apple-accent)',
        'lq-danger': '#ff4245',
        'lq-danger-text': '#ff6467',
        'lq-scrim': 'rgba(0, 0, 6, 0.48)',
      },
};

/**
 * `LiquidGlassProvider syncToRoot={false}` and opaque surfaces (`glass={false}`,
 * `data-liquid-glass-opaque`) change the tint tokens on an inner element.
 * Custom properties derived from it are computed where they are declared, so
 * the scope re-declares every tint-derived token (the same rules as
 * `[data-liquid-glass-scope]` in `app/global.css`).
 */
function buildTintScopeCss(cssVars) {
  const isDerived = ([key, value]) =>
    key !== 'liquid-glass-tint' &&
    typeof value === 'string' &&
    /var\(--(liquid-glass-tint|liquid-glass-ease|liquid-surface-[a-z-]*alpha|apple-accent)/.test(value);
  const pick = (vars) =>
    Object.fromEntries(
      Object.entries(vars)
        .filter(isDerived)
        .map(([key, value]) => [`--${key}`, value])
    );
  return {
    '[data-liquid-glass-scope]': pick(cssVars.light),
    '.dark [data-liquid-glass-scope], [data-liquid-glass-scope].dark': pick(cssVars.dark),
    // `glass={false}` surfaces: Tinted-end colors at 100% opacity (after the scope rules)
    '[data-liquid-glass-scope][data-liquid-glass-opaque]': {
      '--liquid-glass-tint': '1',
      '--liquid-surface-alpha': '1',
      '--liquid-surface-menu-alpha': '1',
      '--liquid-surface-sheet-alpha': '1',
    },
  };
}

/**
 * Walks imports shared by single-file UI items and multi-file blocks: collects npm
 * dependencies, registry dependencies (`@/components/ui/*`, `@/components/blocks/*`)
 * and local hook / lib files. `onRelativeImport` lets blocks validate `./` imports.
 */
function createImportWalker({ selfName, onRelativeImport }) {
  const dependencies = new Set();
  const registryDependencies = new Set();
  const files = new Map();
  const visited = new Set();
  let usesLiquidFoundation = false;

  function walkFile(absPath, fileType, extra = {}) {
    const normalized = assertWithinRoot(absPath);
    if (visited.has(normalized)) return;
    visited.add(normalized);

    const relPath = toPosixRelative(normalized);
    files.set(relPath, { path: relPath, type: fileType, ...extra });

    const code = fs.readFileSync(normalized, 'utf8');
    if (
      code.includes('@liqui-design/glass') ||
      code.includes('@/lib/liquid-motion') ||
      code.includes('--apple-') ||
      code.includes('--liquid-')
    ) {
      usesLiquidFoundation = true;
    }
    if (normalized.endsWith('.css')) return;

    for (const specifier of extractImports(code)) {
      if (specifier.startsWith('@/components/ui/')) {
        const depName = path.basename(specifier.replace(/^@\/components\/ui\//, ''));
        if (depName && depName !== selfName) {
          registryDependencies.add(formatRegistryDep(depName));
        }
        continue;
      }

      if (specifier.startsWith('@/components/blocks/')) {
        const depName = specifier.replace(/^@\/components\/blocks\//, '').split('/')[0];
        if (depName && depName !== selfName) {
          registryDependencies.add(formatRegistryDep(depName));
        } else {
          throw new Error(
            `${relPath}: import files of the same block with relative paths, not "${specifier}"`
          );
        }
        continue;
      }

      if (specifier.startsWith('@/hooks/')) {
        const hookAbs = resolveLocalModule(specifier);
        if (hookAbs) {
          walkFile(hookAbs, 'registry:hook');
        }
        continue;
      }

      if (specifier.startsWith('@/lib/')) {
        if (specifier === '@/lib/utils') {
          continue;
        }
        if (specifier === '@/lib/liquid-motion') {
          usesLiquidFoundation = true;
          continue;
        }
        const libAbs = resolveLocalModule(specifier);
        if (libAbs) {
          walkFile(libAbs, 'registry:lib');
        }
        continue;
      }

      if (specifier.startsWith('.')) {
        onRelativeImport?.(normalized, specifier);
        continue;
      }

      if (specifier.startsWith('@/') || specifier.startsWith('node:')) {
        continue;
      }

      const pkgName = toRootPackageName(specifier);
      if (!BUILTIN_PACKAGES.has(pkgName)) {
        dependencies.add(pkgName);
      }
    }
  }

  return {
    walkFile,
    dependencies,
    registryDependencies,
    files,
    usesLiquidFoundation: () => usesLiquidFoundation,
  };
}

function listBlockSourceFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listBlockSourceFiles(abs));
    } else if (
      entry.name !== BLOCK_META_FILE &&
      BLOCK_SOURCE_EXTENSIONS.has(path.extname(entry.name))
    ) {
      out.push(abs);
    }
  }
  return out.sort((a, b) => a.localeCompare(b));
}

/** Applies `name@version` pins from `registry-item.json` over detected packages. */
function applyDependencyPins(detected, pins = []) {
  const byName = new Map([...detected].map((name) => [name, name]));
  for (const pinned of pins) {
    const name = pinned.startsWith('@')
      ? `@${pinned.slice(1).split('@')[0]}`
      : pinned.split('@')[0];
    byName.set(name, pinned);
  }
  return Array.from(byName.values()).sort();
}

function buildBlockItem(blockName) {
  const blockDir = assertWithinRoot(path.join(BLOCKS_DIR, blockName));
  const metaPath = path.join(blockDir, BLOCK_META_FILE);
  const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, 'utf8')) : {};

  const walker = createImportWalker({
    selfName: blockName,
    onRelativeImport(fromFile, specifier) {
      const target = path.resolve(path.dirname(fromFile), specifier);
      if (target !== blockDir && !target.startsWith(blockDir + path.sep)) {
        throw new Error(
          `${toPosixRelative(fromFile)}: relative import "${specifier}" leaves the block directory`
        );
      }
    },
  });

  for (const abs of listBlockSourceFiles(blockDir)) {
    const inner = path.relative(blockDir, abs).split(path.sep).join('/');
    walker.walkFile(
      abs,
      abs.endsWith('.css') ? 'registry:file' : 'registry:component',
      { target: `@components/blocks/${blockName}/${inner}` }
    );
  }

  if (walker.usesLiquidFoundation()) {
    walker.registryDependencies.add(formatRegistryDep('liquid-glass'));
  }

  const item = {
    name: blockName,
    type: 'registry:block',
    title: meta.title ?? toTitle(blockName),
    description: meta.description ?? `${toTitle(blockName)} block from ${REGISTRY_NAME}.`,
    files: Array.from(walker.files.values()),
  };
  if (meta.categories) item.categories = meta.categories;
  if (meta.docs) item.docs = meta.docs;

  const dependencies = applyDependencyPins(walker.dependencies, meta.dependencies);
  if (dependencies.length > 0) item.dependencies = dependencies;
  if (walker.registryDependencies.size > 0) {
    item.registryDependencies = Array.from(walker.registryDependencies).sort();
  }
  return item;
}

function buildRegistryItem(uiFileName) {
  const safeName = path.basename(uiFileName);
  const componentName = safeName.replace(/\.tsx$/, '');
  const entryAbsPath = assertWithinRoot(path.join(UI_DIR, safeName));

  const walker = createImportWalker({ selfName: componentName });
  walker.walkFile(entryAbsPath, 'registry:ui');

  if (walker.usesLiquidFoundation()) {
    walker.registryDependencies.add(formatRegistryDep('liquid-glass'));
  }

  const item = {
    name: componentName,
    type: 'registry:ui',
    title: toTitle(componentName),
    description: `${toTitle(componentName)} component from ${REGISTRY_NAME}.`,
    files: Array.from(walker.files.values()),
  };

  if (walker.dependencies.size > 0) {
    item.dependencies = Array.from(walker.dependencies).sort();
  }
  if (walker.registryDependencies.size > 0) {
    item.registryDependencies = Array.from(walker.registryDependencies).sort();
  }

  return item;
}

function main() {
  assertWithinRoot(UI_DIR);
  const uiFiles = fs
    .readdirSync(UI_DIR)
    .filter((file) => file.endsWith('.tsx'))
    .sort((a, b) => a.localeCompare(b));

  const blockNames = fs.existsSync(BLOCKS_DIR)
    ? fs
        .readdirSync(BLOCKS_DIR, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort((a, b) => a.localeCompare(b))
    : [];

  const items = [
    buildLiquidFoundationItem(),
    ...uiFiles.map((file) => buildRegistryItem(file)),
    ...blockNames.map((name) => buildBlockItem(name)),
  ];

  const registry = {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: REGISTRY_NAME,
    homepage: REGISTRY_HOMEPAGE,
    items,
  };

  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(registry, null, 2)}\n`, 'utf8');
  console.log(`Synced ${items.length} registry items into ${toPosixRelative(OUTPUT_PATH)}`);
}

main();
