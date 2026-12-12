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
/** Tokens shared by the site and the `liquid-glass` registry item. */
const TOKENS_PATH = path.resolve(ROOT_DIR, 'app', 'liquid-glass.css');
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
 * Accent presets: `LiquidGlassProvider` sets `data-liquid-accent`, which needs matching
 * CSS rules. They are generated from `LIQUID_GLASS_ACCENTS` with `:root` / `:root.dark`
 * specificity so they override the default tokens.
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
  const rule = (selectors, accent, pressed) =>
    `${selectors.join(',\n')} {\n  --liquid-accent: ${accent};\n  --liquid-accent-pressed: ${pressed};\n}`;

  const rules = [];
  for (const [, name, light, dark, pressedLight, pressedDark] of block[1].matchAll(entry)) {
    const attr = `[data-liquid-accent="${name}"]`;
    rules.push(
      rule([`:root${attr}`, attr], light, pressedLight),
      rule([`:root.dark${attr}`, `.dark${attr}`, `.dark ${attr}`], dark, pressedDark)
    );
  }

  if (rules.length === 0) {
    throw new Error('No accent presets parsed from LIQUID_GLASS_ACCENTS');
  }
  return rules.join('\n');
}

/** Rewrites the generated accent section of `app/liquid-glass.css` and returns the file. */
function syncTokensCss() {
  const source = fs.readFileSync(TOKENS_PATH, 'utf8');
  const section = /(\/\* accents:start[^\n]*\*\/\n)[\s\S]*?(\/\* accents:end \*\/)/;
  if (!section.test(source)) {
    throw new Error('accents:start / accents:end markers not found in app/liquid-glass.css');
  }
  const next = source.replace(
    section,
    (_, start, end) => `${start}${buildAccentPresetCss()}\n${end}`
  );
  if (next !== source) fs.writeFileSync(TOKENS_PATH, next, 'utf8');
  return next;
}

/**
 * Splits `app/liquid-glass.css` into registry `cssVars` (`:root` -> light, `.dark` ->
 * dark) and `css` (all other selectors). Only flat rules of custom properties are allowed.
 */
function parseTokensCss(source) {
  const cssVars = { light: {}, dark: {} };
  const css = {};
  const fixed = [];
  const derived = new Set();

  const rest = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/([^{}]+)\{([^{}]*)\}/g, (_, selectorText, body) => {
      const selectors = selectorText.split(',').map((item) => item.trim());
      const declarations = body
        .split(';')
        .map((item) => item.trim().replace(/\s+/g, ' '))
        .filter(Boolean)
        .map((item) => {
          const match = item.match(/^(--[\w-]+): ?(.+)$/);
          if (!match) {
            throw new Error(`app/liquid-glass.css: only custom properties are supported, got "${item}"`);
          }
          return [match[1], match[2]];
        });

      const scoped = selectors.filter((item) => item !== ':root' && item !== '.dark');
      for (const [selector, theme] of [[':root', 'light'], ['.dark', 'dark']]) {
        if (!selectors.includes(selector)) continue;
        for (const [name, value] of declarations) {
          cssVars[theme][name.slice(2)] = value;
          if (scoped.length > 0) derived.add(name);
          else fixed.push([selector, name, value]);
        }
      }
      if (scoped.length > 0) {
        const key = scoped.join(', ');
        css[key] = { ...css[key], ...Object.fromEntries(declarations) };
      }
      return '';
    });
  if (rest.trim()) {
    throw new Error(`app/liquid-glass.css: unsupported content "${rest.trim().slice(0, 80)}"`);
  }

  const inputs = new Set([...derived, '--liquid-glass-tint', '--liquid-accent', '--liquid-accent-pressed']);
  for (const [selector, name, value] of fixed) {
    const input = [...value.matchAll(/var\((--[\w-]+)/g)].find(([, used]) => inputs.has(used));
    if (input) {
      throw new Error(
        `app/liquid-glass.css: ${name} depends on ${input[1]}, so move it from "${selector}" to the block shared with [data-liquid-glass-scope]`
      );
    }
  }
  return { cssVars, css };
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
      'Apple macOS 27 & iOS 27 system color tokens, Liquid Glass material tokens, and Motion spring physics.',
    dependencies: ['motion'],
    files,
    ...parseTokensCss(syncTokensCss()),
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
      code.includes('--lq-') ||
      code.includes('@/lib/liquid-motion') ||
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
