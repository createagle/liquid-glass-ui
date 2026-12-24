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
    // Mermaid measures the diagram in the page. Without a host of its own it
    // appends it to `<body>` in the normal flow, and the whole page jumps.
    const host = document.createElement("div")
    host.setAttribute("aria-hidden", "true")
    host.style.cssText =
      "position:fixed;inset:0 0 auto;visibility:hidden;pointer-events:none"
    document.body.appendChild(host)
    try {
      return await mermaid.render(`mermaid-${crypto.randomUUID()}`, code, host)
    } finally {
      host.remove()
    }
  })
  pending = result.catch(() => undefined)
  return result
}
