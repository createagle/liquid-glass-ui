// Mermaid owns global configuration; serialize editor and reader renders so
// a theme change cannot alter another render while it is awaiting layout.
let pending: Promise<unknown> = Promise.resolve()

export function renderMermaidSvg(code: string, isDark: boolean) {
  const result = pending.then(async () => {
    const { default: mermaid } = await import("mermaid")
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: isDark ? "dark" : "default",
      fontFamily: "var(--font-sans, sans-serif)",
    })
    return mermaid.render(`mermaid-${crypto.randomUUID()}`, code)
  })
  pending = result.catch(() => undefined)
  return result
}
