/**
 * Embed provider registry: turns pasted links or platform `<iframe>` embed
 * snippets into canonical, allowlisted iframe URLs. One generic embed node
 * consumes these; adding a platform means adding a descriptor here — no new
 * node type, no schema change.
 *
 * Security contract: pasted markup is untrusted. Only the iframe `src` is
 * ever extracted (every other attribute is discarded), the URL must
 * normalize through a provider's `toEmbedUrl`, and consumers rebuild the
 * iframe themselves with controlled attributes. Stored srcs are re-run
 * through this module at render time too — documents can be imported from
 * local files, so persisted data is just as untrusted as a paste.
 *
 * Kept free of Tiptap imports so the static content renderer can validate
 * embeds without pulling ProseMirror into its bundle.
 */

export interface EmbedProvider {
  name: string
  /** iframe `allow` feature policy for this provider's player/viewer. */
  allow: string
  /** Initial block height in px (adjustable by drag afterwards). */
  defaultHeight: number
  /** Optional default aspect ratio for newly inserted embeds. */
  defaultAspectRatio?: string
  /**
   * iframe `sandbox` tokens. Set for providers that frame arbitrary pages;
   * platform players stay unsandboxed because they need their own origin's
   * full feature set.
   */
  sandbox?: string
  /**
   * Catch-all provider: matches any page, so an `<iframe>` pasted inside
   * foreign markup is not turned into an embed by it — only an explicit
   * insert (dialog, saved document) is.
   */
  generic?: boolean
  /**
   * Convert an accepted URL — page link *or* embed link — into the canonical
   * iframe src. Returns null when the URL isn't this provider's. Must accept
   * its own output, so stored srcs re-validate on render.
   */
  toEmbedUrl: (url: URL) => string | null
}

const bilibili: EmbedProvider = {
  name: "bilibili",
  allow: "encrypted-media; picture-in-picture; fullscreen",
  defaultHeight: 480,
  defaultAspectRatio: "16 / 9",
  toEmbedUrl: (url) => {
    const host = url.hostname
    const params = new URLSearchParams()

    if (host === "player.bilibili.com" && url.pathname === "/player.html") {
      // Share-dialog embed code. Rebuild the query from known params only.
      for (const key of ["bvid", "aid", "cid", "p", "t"]) {
        const value = url.searchParams.get(key)
        if (value) params.set(key, value)
      }
    } else if (/(^|\.)bilibili\.com$/.test(host)) {
      // Page link: /video/BVxxxx or /video/av12345. The player resolves cid
      // from bvid itself, so the page URL carries everything needed.
      const match = /^\/video\/(BV\w+|av\d+)\/?/i.exec(url.pathname)
      if (!match) return null
      const id = match[1]
      if (/^av/i.test(id)) params.set("aid", id.slice(2))
      else params.set("bvid", id)
      const page = url.searchParams.get("p")
      if (page) params.set("p", page)
    } else {
      return null
    }

    if (!params.has("bvid") && !params.has("aid")) return null
    // The player autoplays by default when embedded; readers should opt in.
    params.set("autoplay", "0")
    return `https://player.bilibili.com/player.html?${params.toString()}`
  },
}

const youtube: EmbedProvider = {
  name: "youtube",
  allow:
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen",
  defaultHeight: 480,
  defaultAspectRatio: "16 / 9",
  toEmbedUrl: (url) => {
    const host = url.hostname.replace(/^(www|m)\./, "")
    let id: string | null = null

    if (host === "youtu.be") {
      id = url.pathname.slice(1).split("/")[0] || null
    } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (url.pathname === "/watch") {
        id = url.searchParams.get("v")
      } else {
        const match = /^\/(embed|shorts|live)\/([\w-]+)/.exec(url.pathname)
        if (match) id = match[2]
      }
    }
    if (!id || !/^[\w-]{6,20}$/.test(id)) return null

    // Keep only a start offset; si= and friends are tracking payload. The
    // nocookie host serves the identical player without the tracking cookies.
    const start = /^(\d+)s?$/.exec(
      url.searchParams.get("start") ?? url.searchParams.get("t") ?? "",
    )?.[1]
    const query = start ? `?start=${start}` : ""
    return `https://www.youtube-nocookie.com/embed/${id}${query}`
  },
}

const FIGMA_PATH = /^\/(design|file|proto|board|slides|deck)\/[\w-]+/

const figma: EmbedProvider = {
  name: "figma",
  allow: "fullscreen",
  defaultHeight: 600,
  toEmbedUrl: (url) => {
    const host = url.hostname

    if (host === "embed.figma.com" && FIGMA_PATH.test(url.pathname)) {
      // Current embed form — keep it, just guarantee the required param.
      const out = new URL(url.href)
      if (!out.searchParams.get("embed-host")) {
        out.searchParams.set("embed-host", "share")
      }
      return out.href
    }

    if (host === "figma.com" || host === "www.figma.com") {
      // Legacy embed form wraps the real file URL in a `url` query param.
      if (url.pathname === "/embed") {
        const inner = url.searchParams.get("url")
        if (!inner) return null
        try {
          return figma.toEmbedUrl(new URL(inner))
        } catch {
          return null
        }
      }
      if (FIGMA_PATH.test(url.pathname)) {
        return `https://embed.figma.com${url.pathname}?embed-host=share`
      }
    }
    return null
  },
}

/**
 * Any other https page (online demos, docs sites). The page runs in its own
 * origin inside a sandbox without top-navigation, so it can't redirect or
 * script the host page. Framing this site itself is refused: a same-origin
 * frame with `allow-scripts allow-same-origin` could lift its own sandbox.
 * Pages that forbid framing (X-Frame-Options / CSP) simply stay blank.
 */
const web: EmbedProvider = {
  name: "web",
  allow: "clipboard-write; fullscreen",
  defaultHeight: 480,
  sandbox:
    "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox",
  generic: true,
  toEmbedUrl: (url) => {
    if (url.protocol !== "https:" || url.username || url.password) return null
    const host = url.hostname
    // Intranet names and IP literals are never public demo pages.
    if (!host.includes(".") || /^[\d.]+$/.test(host) || host.startsWith("[")) {
      return null
    }
    if (typeof window !== "undefined" && host === window.location.hostname) {
      return null
    }
    return url.href
  },
}

// Specific platforms first: their links become canonical player URLs
// before the catch-all `web` provider sees them.
export const EMBED_PROVIDERS: EmbedProvider[] = [bilibili, youtube, figma, web]

export interface ResolvedEmbed {
  provider: EmbedProvider
  /** Canonical https iframe src on the provider's embed host. */
  src: string
}

/**
 * Normalize a URL string into a renderable embed, or null when no provider
 * claims it. Accepts protocol-relative (`//player.bilibili.com/…`, what
 * bilibili's share code contains) and bare-host inputs.
 */
export function resolveEmbedUrl(raw: string): ResolvedEmbed | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  let url: URL
  try {
    const withScheme = trimmed.startsWith("//")
      ? `https:${trimmed}`
      : /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`
    url = new URL(withScheme)
  } catch {
    return null
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null

  for (const provider of EMBED_PROVIDERS) {
    const src = provider.toEmbedUrl(url)
    if (src) return { provider, src }
  }
  return null
}

/**
 * Parse dialog input: a plain link, or the full `<iframe …>` snippet from a
 * platform's share dialog. From markup only the src survives — DOMParser
 * with text/html neither executes scripts nor loads the frame.
 */
export function parseEmbedInput(input: string): ResolvedEmbed | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  if (/<iframe[\s>]/i.test(trimmed)) {
    const doc = new DOMParser().parseFromString(trimmed, "text/html")
    const src = doc.querySelector("iframe")?.getAttribute("src") ?? ""
    return src ? resolveEmbedUrl(src) : null
  }
  return resolveEmbedUrl(trimmed)
}
