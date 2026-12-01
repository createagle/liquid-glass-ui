type KatexModule = typeof import("katex").default

let katexInstance: KatexModule | null = null
let katexPromise: Promise<KatexModule> | null = null

/** Lazily loads `katex` once and caches the module for subsequent sync renders. */
export function loadKatex(): Promise<KatexModule> {
  if (katexInstance) return Promise.resolve(katexInstance)
  if (!katexPromise) {
    katexPromise = import("katex").then((module) => {
      katexInstance = module.default
      return katexInstance
    })
  }
  return katexPromise
}

/** Renders LaTeX synchronously if KaTeX is already loaded, otherwise returns `null`. */
export function renderKatexSync(
  latex: string,
  displayMode = false,
): string | null {
  if (!katexInstance) return null
  try {
    return katexInstance.renderToString(latex, {
      displayMode,
      throwOnError: false,
    })
  } catch {
    return null
  }
}
