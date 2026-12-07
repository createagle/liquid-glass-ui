/*!
 * DOM painter derived from `liquid-glass` by Bilal Abdullah Gürşen
 * (https://github.com/bilalgursen/liquid-glass, `dom-snapshot.ts`):
 *
 * MIT License
 *
 * Copyright (c) 2026 Bilal Abdullah Gürşen
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

// liquid-snapshot — paints a DOM subtree into a Canvas2D context at its on-screen
// position, for the WebGL2 glass renderer (`liquid-gl`), which cannot read the
// page's pixels. It paints backgrounds (colours, gradients and images), rounded
// borders, text, inline SVG icons, canvases, images and video, `backdrop-filter:
// blur()`, `filter: blur()` and rotated / scaled leaf boxes, in CSS paint order.
// It is not a browser renderer: no shadows, conic gradients, masks or
// ::before / ::after. Images from another origin without CORS are left out.

type Box = { x: number; y: number; w: number; h: number }
type Drawable = HTMLImageElement | HTMLCanvasElement | HTMLVideoElement

const isVisibleColor = (color: string) =>
  !!color && color !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(color) && !/\/\s*0\)$/.test(color)

/** Splits on a separator that is not inside parentheses: "a(1, 2), b" → ["a(1, 2)", "b"]. */
function splitTop(text: string, separator: string) {
  const parts: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === separator && depth === 0) {
      parts.push(text.slice(start, i))
      start = i + 1
    }
  }
  parts.push(text.slice(start))
  return parts.map((part) => part.trim()).filter(Boolean)
}

/** "40%" or "12px" of a span. */
const lengthOf = (token: string, span: number) => (token.endsWith('%') ? (span * parseFloat(token)) / 100 : parseFloat(token) || 0)

/** One axis of a CSS position ("25%", "12px", "right", "calc(100% - 8px)") inside `free` px of room. */
function along(token: string | undefined, free: number) {
  if (!token) return free / 2
  const calc = /^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(token)
  if (calc) return (free * Number(calc[1])) / 100 + (calc[2] === '-' ? -1 : 1) * Number(calc[3])
  if (/^-?[\d.]/.test(token)) return lengthOf(token, free)
  return token === 'left' || token === 'top' ? 0 : token === 'right' || token === 'bottom' ? free : free / 2
}

/** `background-position`, `object-position` and a gradient's `at …` as an offset into the free room. */
function placeOf(position: string, freeX: number, freeY: number): [number, number] {
  let [a, b, c, d] = splitTop(position, ' ')
  // "right 10px bottom 20px": offsets measured from the named edges.
  if (d) return [a === 'right' ? freeX - along(b, freeX) : along(b, freeX), c === 'bottom' ? freeY - along(d, freeY) : along(d, freeY)]
  if (a === 'top' || a === 'bottom' || b === 'left' || b === 'right') [a, b] = [b, a]
  return [along(a, freeX), along(b, freeY)]
}

// ── Sources: loading, and keeping the canvas readable ────────────────────────

const verdicts = new WeakMap<Drawable, { key: string; ok: boolean }>()

/**
 * Is this source safe to draw? One image without CORS (or an SVG, in some browsers)
 * taints the whole canvas and WebGL can then no longer read it, so each source is
 * tried once on a 1×1 canvas first. `key` is whatever makes it a different picture.
 */
function isClean(source: Drawable, key = '') {
  const known = verdicts.get(source)
  if (known && known.key === key) return known.ok
  let ok = false
  try {
    const probe = document.createElement('canvas')
    probe.width = probe.height = 1
    const ctx = probe.getContext('2d', { willReadFrequently: true })
    if (ctx) {
      ctx.drawImage(source, 0, 0, 1, 1)
      ctx.getImageData(0, 0, 1, 1)
      ok = true
    }
  } catch {
    // SecurityError: another origin without CORS. InvalidStateError: a broken image.
  }
  verdicts.set(source, { key, ok })
  return ok
}

const waiting = new WeakMap<HTMLImageElement, Set<() => void>>()

/** True once the image can be drawn. Until then `onStale` is called when it arrives. */
function isLoaded(image: HTMLImageElement, onStale?: () => void) {
  if (image.complete) return image.naturalWidth > 0
  if (!onStale) return false
  let callbacks = waiting.get(image)
  if (!callbacks) {
    const pending = (callbacks = new Set())
    waiting.set(image, pending)
    image.addEventListener(
      'load',
      () => {
        waiting.delete(image)
        pending.forEach((notify) => notify())
      },
      { once: true },
    )
  }
  callbacks.add(onStale)
  return false
}

const isSameOrigin = (src: string) => {
  try {
    const url = new URL(src, location.href)
    return url.protocol === 'data:' || url.protocol === 'blob:' || url.origin === location.origin
  } catch {
    return false
  }
}

const copies = new Map<string, HTMLImageElement>()

/** Our own copy of an image by URL: a CSS background, or an <img> the page loaded without CORS. */
function imageCopy(src: string) {
  let image = copies.get(src)
  if (!image) {
    if (copies.size > 200) copies.clear()
    image = new Image()
    if (!isSameOrigin(src)) image.crossOrigin = 'anonymous'
    image.decoding = 'async'
    image.src = src
    copies.set(src, image)
  }
  return image
}

/** Draws an image or a video frame into its box the way `object-fit` and `object-position` place it. */
function drawFitted(ctx: CanvasRenderingContext2D, source: Drawable, sw: number, sh: number, box: Box, radius: number, style: CSSStyleDeclaration) {
  const fit = style.objectFit
  let w = box.w
  let h = box.h
  if (fit !== 'fill') {
    const contain = Math.min(box.w / sw, box.h / sh)
    const k = fit === 'cover' ? Math.max(box.w / sw, box.h / sh) : fit === 'none' ? 1 : fit === 'scale-down' ? Math.min(1, contain) : contain
    w = sw * k
    h = sh * k
  }
  const [ox, oy] = placeOf(style.objectPosition, box.w - w, box.h - h)
  const clips = radius > 0 || w > box.w + 0.5 || h > box.h + 0.5
  if (clips) {
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(box.x, box.y, box.w, box.h, radius)
    ctx.clip()
  }
  ctx.drawImage(source, box.x + ox, box.y + oy, w, h)
  if (clips) ctx.restore()
}

const svgCache = new WeakMap<Element, { key: string; image: HTMLImageElement }>()
/** Set when this browser treats an SVG image as unreadable: icons are then left out. */
let svgTaints = false

/**
 * Draws an inline SVG as an image. Colours that come from classes are inlined first.
 * Built once per element and rebuilt when the colour, the cache key or the size
 * changes, so an animated SVG keeps its first frame instead of rebuilding every call.
 */
function drawSvg(ctx: CanvasRenderingContext2D, svg: SVGSVGElement, color: string, box: Box, onStale: (() => void) | undefined, cacheKey: string) {
  if (svgTaints) return
  const key = `${color}|${cacheKey}|${Math.round(box.w)}x${Math.round(box.h)}`
  let entry = svgCache.get(svg)
  if (!entry || entry.key !== key) {
    const clone = svg.cloneNode(true) as SVGSVGElement
    const originals = [svg, ...svg.querySelectorAll('*')]
    const clones = [clone, ...clone.querySelectorAll('*')]
    originals.forEach((original, i) => {
      const style = getComputedStyle(original)
      const target = clones[i] as SVGElement
      target.removeAttribute('class')
      target.style.fill = style.fill
      target.style.stroke = style.stroke
      target.style.animation = 'none'
    })
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    clone.setAttribute('width', String(box.w))
    clone.setAttribute('height', String(box.h))
    clone.style.color = color
    const image = new Image()
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`
    entry = { key, image }
    svgCache.set(svg, entry)
  }
  if (!isLoaded(entry.image, onStale)) return
  if (isClean(entry.image)) ctx.drawImage(entry.image, box.x, box.y, box.w, box.h)
  else svgTaints = true
}

// ── Backgrounds: gradients and images ────────────────────────────────────────

type Stop = { color: string; at: number | null; px: boolean }
type Gradient =
  | { kind: 'linear'; repeating: boolean; stops: Stop[]; angle: number; corner: string }
  | { kind: 'radial'; repeating: boolean; stops: Stop[]; circle: boolean; extent: string; size: string[]; at: string }
type BackgroundImage = { kind: 'url'; src: string } | Gradient

function parseStops(args: string[], currentColor: string): Stop[] | null {
  const stops: Stop[] = []
  for (const arg of args) {
    const tokens = splitTop(arg, ' ')
    const positions: string[] = []
    while (tokens.length && /^-?[\d.]+(%|px)$/.test(tokens[tokens.length - 1])) positions.unshift(tokens.pop() as string)
    if (!tokens.length) continue // a colour hint (a position alone) is skipped
    const color = tokens.join(' ').replace(/currentcolor/gi, currentColor)
    if (!positions.length) stops.push({ color, at: null, px: false })
    for (const position of positions) stops.push({ color, at: parseFloat(position), px: position.endsWith('px') })
  }
  return stops.length > 1 ? stops : null
}

/** One layer of a computed `background-image`; null for what is not supported (conic gradients, image-set…). */
function parseImage(text: string, currentColor: string): BackgroundImage | null {
  const url = /^url\((['"]?)(.*)\1\)$/.exec(text)
  if (url) return { kind: 'url', src: url[2] }
  const gradient = /^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(text)
  if (!gradient) return null
  const repeating = !!gradient[1]
  const args = splitTop(gradient[3], ',')
  // The first argument is the direction or the shape, unless it is already a colour.
  // "in oklab" (the interpolation space) is dropped: canvas always blends in sRGB.
  const first = args[0] ?? ''
  const head = first.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i, '').trim()
  const spaceOnly = head === '' && first !== ''
  if (gradient[2] === 'linear') {
    let angle = Math.PI
    let corner = ''
    let isDirection = spaceOnly
    if (/^to\s/.test(head)) {
      const v = /top/.test(head) ? 't' : /bottom/.test(head) ? 'b' : ''
      const hz = /left/.test(head) ? 'l' : /right/.test(head) ? 'r' : ''
      if (v && hz) corner = v + hz
      else angle = ({ t: 0, r: Math.PI / 2, b: Math.PI, l: Math.PI * 1.5 } as Record<string, number>)[v || hz] ?? Math.PI
      isDirection = true
    } else if (/^-?[\d.]+(deg|grad|rad|turn)$/.test(head)) {
      const n = parseFloat(head)
      angle = head.endsWith('turn') ? n * Math.PI * 2 : head.endsWith('grad') ? (n * Math.PI) / 200 : head.endsWith('rad') ? n : (n * Math.PI) / 180
      isDirection = true
    }
    const stops = parseStops(isDirection ? args.slice(1) : args, currentColor)
    return stops && { kind: 'linear', repeating, stops, angle, corner }
  }
  const isShape = spaceOnly || /^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(head)
  const [shape = '', at = 'center'] = isShape ? head.split(/\s*\bat\s+/) : []
  const size = shape.match(/-?[\d.]+(px|%)/g) ?? []
  const stops = parseStops(isShape ? args.slice(1) : args, currentColor)
  return (
    stops && {
      kind: 'radial',
      repeating,
      stops,
      circle: /circle/.test(shape) || size.length === 1,
      extent: /(closest|farthest)-(side|corner)/.exec(shape)?.[0] ?? 'farthest-corner',
      size,
      at,
    }
  )
}

const parsed = new Map<string, (BackgroundImage | null)[]>()

function imagesOf(style: CSSStyleDeclaration) {
  const value = style.backgroundImage
  const key = /currentcolor/i.test(value) ? `${value}|${style.color}` : value
  let images = parsed.get(key)
  if (!images) {
    if (parsed.size > 300) parsed.clear()
    images = splitTop(value, ',').map((image) => parseImage(image, style.color))
    parsed.set(key, images)
  }
  return images
}

/** A stop's colour at zero alpha. CSS fades in premultiplied colour, canvas does not, so "transparent" has to keep the hue next to it. */
function clearOf(color: string) {
  const legacy = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(color)
  if (legacy) return `rgba(${legacy[1]}, ${legacy[2]}, ${legacy[3]}, 0)`
  const modern = /^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(color)
  return modern ? `${modern[1]} / 0)` : color
}

/**
 * Resolves stop positions along a gradient line `length` px long. Returns the part of
 * the line the stops span (`from`..`to`, as fractions of it) and each stop inside that
 * part (0..1). `reach`: how far along the line the box extends (repeats cover it).
 */
function rampOf(stops: Stop[], length: number, repeating: boolean, reach = 1) {
  const at = stops.map((stop) => (stop.at === null ? null : stop.px ? stop.at / Math.max(length, 1e-6) : stop.at / 100))
  if (at[0] === null) at[0] = 0
  if (at[at.length - 1] === null) at[at.length - 1] = 1
  for (let i = 1; i < at.length; i++) {
    if (at[i] === null) {
      // Stops without a position are spread evenly between their neighbours.
      let j = i
      while (at[j] === null) j++
      const a = at[i - 1] as number
      const b = Math.max(at[j] as number, a)
      for (let k = i; k < j; k++) at[k] = a + ((b - a) * (k - i + 1)) / (j - i + 1)
    }
    at[i] = Math.max(at[i] as number, at[i - 1] as number)
  }
  let list: [number, string][] = []
  stops.forEach((stop, i) => {
    const p = at[i] as number
    const before = stops[i - 1]
    const after = stops[i + 1]
    // A transparent stop becomes its neighbours' colours at zero alpha (see clearOf).
    const fades = !isVisibleColor(stop.color)
    const fromBefore = fades && !!before && isVisibleColor(before.color)
    const toAfter = fades && !!after && isVisibleColor(after.color)
    if (fromBefore) list.push([p, clearOf(before.color)])
    if (toAfter) list.push([p, clearOf(after.color)])
    if (!fromBefore && !toAfter) list.push([p, stop.color])
  })
  let from = list[0][0]
  let to = list[list.length - 1][0]
  const period = to - from
  if (repeating && period > 1e-4) {
    const first = Math.floor(-from / period)
    const count = Math.ceil((reach - from) / period) - first
    if (count > 200) return null
    const one = list
    list = []
    for (let k = first; k < first + count; k++) for (const [p, color] of one) list.push([p + k * period, color])
    from += first * period
    to = from + count * period
  }
  // Stops that all share one position are a hard edge: keep the line a hair long, or canvas paints nothing.
  const span = Math.max(to - from, 0.02 / Math.max(length, 1e-6))
  return { from, to: from + span, stops: list.map(([p, color]): [number, string] => [Math.min(1, Math.max(0, (p - from) / span)), color]) }
}

/** Fills (0, 0, w, h) with a CSS gradient. */
function fillGradient(ctx: CanvasRenderingContext2D, gradient: Gradient, w: number, h: number) {
  if (gradient.kind === 'linear') {
    let angle = gradient.angle
    if (gradient.corner) {
      // "to top right": the line that puts the two neighbouring corners on the 50 % mark.
      const base = Math.atan2(h, w)
      angle = ({ tr: base, br: Math.PI - base, bl: Math.PI + base, tl: -base } as Record<string, number>)[gradient.corner] ?? base
    }
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
    const length = Math.abs(w * sin) + Math.abs(h * cos)
    const ramp = rampOf(gradient.stops, length, gradient.repeating)
    if (!ramp) return
    // The gradient line runs through the centre of the box.
    const x = (t: number) => w / 2 + sin * length * (t - 0.5)
    const y = (t: number) => h / 2 - cos * length * (t - 0.5)
    const fill = ctx.createLinearGradient(x(ramp.from), y(ramp.from), x(ramp.to), y(ramp.to))
    for (const [p, color] of ramp.stops) fill.addColorStop(p, color)
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, w, h)
    return
  }
  const [cx, cy] = placeOf(gradient.at, w, h)
  const dx = [Math.abs(cx), Math.abs(w - cx)]
  const dy = [Math.abs(cy), Math.abs(h - cy)]
  const pick = gradient.extent.startsWith('closest') ? Math.min : Math.max
  let rx = pick(...dx)
  let ry = pick(...dy)
  if (gradient.size.length) {
    rx = lengthOf(gradient.size[0], w)
    ry = gradient.size[1] ? lengthOf(gradient.size[1], h) : rx
  } else if (gradient.circle) rx = ry = gradient.extent.endsWith('corner') ? Math.hypot(rx, ry) : pick(rx, ry)
  else if (gradient.extent.endsWith('corner')) {
    rx *= Math.SQRT2
    ry *= Math.SQRT2
  }
  if (rx < 0.01 || ry < 0.01) return
  const ramp = rampOf(gradient.stops, rx, gradient.repeating, Math.hypot(Math.max(...dx) / rx, Math.max(...dy) / ry))
  if (!ramp) return
  const inner = Math.max(0, rx * ramp.from)
  const fill = ctx.createRadialGradient(0, 0, inner, 0, 0, Math.max(rx * ramp.to, inner + 1e-3))
  for (const [p, color] of ramp.stops) fill.addColorStop(p, color)
  // An ellipse is a circle squeezed along y.
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(1, ry / rx)
  ctx.fillStyle = fill
  ctx.fillRect(-cx, (-cy * rx) / ry, w, (h * rx) / ry)
  ctx.restore()
}

/**
 * Paints an element's `background-image` layers. `area` is the box they are sized and
 * positioned in, `bounds` the part of it worth painting. The caller has clipped to the box.
 */
function paintBackgrounds(ctx: CanvasRenderingContext2D, style: CSSStyleDeclaration, area: Box, bounds: Box, onStale?: () => void) {
  const images = imagesOf(style)
  const sizes = splitTop(style.backgroundSize, ',')
  const positions = splitTop(style.backgroundPosition, ',')
  const repeats = splitTop(style.backgroundRepeat, ',')
  // The first layer is the top one: paint from the last.
  for (let n = images.length - 1; n >= 0; n--) {
    const image = images[n]
    if (!image) continue
    let source: HTMLImageElement | null = null
    let tw = area.w
    let th = area.h
    if (image.kind === 'url') {
      source = imageCopy(image.src)
      if (!isLoaded(source, onStale) || !isClean(source)) continue
      tw = source.naturalWidth
      th = source.naturalHeight
    }
    // Tile size: gradients have no size of their own and fill the area.
    const size = sizes[n % sizes.length] ?? 'auto'
    if (size === 'cover' || size === 'contain') {
      const k = (size === 'cover' ? Math.max : Math.min)(area.w / tw, area.h / th)
      tw *= k
      th *= k
    } else {
      const [sw = 'auto', sh = 'auto'] = splitTop(size, ' ')
      const ratio = tw / th
      if (sw !== 'auto') tw = lengthOf(sw, area.w)
      if (sh !== 'auto') th = lengthOf(sh, area.h)
      if (source && sw !== 'auto' && sh === 'auto') th = tw / ratio
      if (source && sw === 'auto' && sh !== 'auto') tw = th * ratio
    }
    if (!(tw >= 0.5 && th >= 0.5)) continue
    const [ox, oy] = placeOf(positions[n % positions.length] ?? '0% 0%', area.w - tw, area.h - th)
    const repeat = repeats[n % repeats.length] ?? 'repeat'
    const [repeatX, repeatY = repeatX] = repeat.split(' ')
    const tilesX = repeat !== 'repeat-y' && repeatX !== 'no-repeat'
    const tilesY = repeat !== 'repeat-x' && repeatY !== 'no-repeat'
    // Only the tiles that reach the visible part.
    const x0 = area.x + ox
    const y0 = area.y + oy
    const i0 = tilesX ? Math.floor((bounds.x - x0) / tw) : 0
    const i1 = tilesX ? Math.floor((bounds.x + bounds.w - x0 - 0.01) / tw) : 0
    const j0 = tilesY ? Math.floor((bounds.y - y0) / th) : 0
    const j1 = tilesY ? Math.floor((bounds.y + bounds.h - y0 - 0.01) / th) : 0
    // A very fine pattern blurs to nothing under glass: not worth hundreds of tiles.
    if ((i1 - i0 + 1) * (j1 - j0 + 1) > 400) continue
    try {
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          ctx.save()
          ctx.translate(x0 + i * tw, y0 + j * th)
          if (source) ctx.drawImage(source, 0, 0, tw, th)
          else fillGradient(ctx, image as Gradient, tw, th)
          ctx.restore()
        }
      }
    } catch {
      // A colour this browser's canvas cannot parse: the layer is left out
      // (the gradient is built before anything else is saved, so one restore is owed).
      ctx.restore()
    }
  }
}

// ── Text and backdrop blur ───────────────────────────────────────────────────

/** Draws one text node line by line, where the page laid it out and in its own font. */
function drawText(
  ctx: CanvasRenderingContext2D,
  node: Text,
  style: CSSStyleDeclaration,
  originX: number,
  originY: number,
  lang: string | undefined,
  isVisible: (rect: DOMRect) => boolean,
  range: Range,
  fill?: string,
) {
  const raw = node.textContent ?? ''
  let text = raw.replace(/\s+/g, ' ').trim()
  if (!text) return
  range.selectNodeContents(node)
  const lines = [...range.getClientRects()].filter((rect) => rect.width > 0.5)
  // No line of it shows: its font is not set up and nothing is measured.
  if (!lines.some(isVisible)) return
  // The page shows the transformed text. Upper and lower case follow the page's
  // language (Turkish i → İ); browsers capitalise without it.
  const transform = style.textTransform
  if (transform === 'uppercase') text = text.toLocaleUpperCase(lang)
  else if (transform === 'lowercase') text = text.toLocaleLowerCase(lang)
  else if (transform === 'capitalize') text = text.replace(/(^|\s)(\S)/g, (_, gap: string, letter: string) => gap + letter.toUpperCase())
  const rtl = style.direction === 'rtl'
  ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  if ('letterSpacing' in ctx) ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing
  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = 'left'
  ctx.fillStyle = fill ?? style.color
  ctx.textBaseline = 'alphabetic'
  const metrics = ctx.measureText('Hgİş')
  const ascent = metrics.fontBoundingBoxAscent
  const descent = metrics.fontBoundingBoxDescent
  const space = ctx.measureText(' ').width
  // Fill each line with as many words as fit (a single line takes them all).
  const words = text.split(' ')
  let next = 0
  lines.forEach((rect, i) => {
    let line = ''
    if (i === lines.length - 1) line = words.slice(next).join(' ')
    else {
      while (next < words.length) {
        const candidate = line ? `${line} ${words[next]}` : words[next]
        if (line && ctx.measureText(candidate).width > rect.width + 1) break
        line = candidate
        next++
      }
    }
    if (!line || !isVisible(rect)) return
    // A leading space takes room only after an inline neighbour (not at the start of a
    // block): then the line box is wider than its words, and the text starts further in.
    const lead = i === 0 && !rtl && /^\s/.test(raw) && rect.width - ctx.measureText(line).width > space * 0.5 ? space : 0
    const baseline = rect.top - originY + (rect.height - (ascent + descent)) / 2 + ascent
    ctx.fillText(line, rect.left - originX + lead, baseline)
  })
}

let scratch: HTMLCanvasElement | undefined

let canvasFilter: boolean | undefined
/** `CanvasRenderingContext2D.filter` (missing in older WebKit). */
function hasCanvasFilter() {
  if (canvasFilter === undefined) {
    const probe = document.createElement('canvas').getContext('2d')
    canvasFilter = !!probe && 'filter' in probe && ((probe.filter = 'blur(1px)'), probe.filter === 'blur(1px)')
  }
  return canvasFilter
}

const pyramid: HTMLCanvasElement[] = []
/**
 * Draws `source` at (`x`, `y`) device px, blurred by a gaussian of `sigma` device px. Without
 * canvas filters (Safari) it is halved step by step and grown back the same way: every step is a
 * smooth bilinear resample, and together they read as a gaussian (a "dual filter" blur).
 */
function drawBlurred(ctx: CanvasRenderingContext2D, source: HTMLCanvasElement, x: number, y: number, sigma: number) {
  if (sigma < 0.3) {
    ctx.drawImage(source, x, y)
    return
  }
  if (hasCanvasFilter()) {
    ctx.filter = `blur(${sigma}px)`
    ctx.drawImage(source, x, y)
    ctx.filter = 'none'
    return
  }
  // Each halving and growing back spreads about 0.7 px per level of scale
  const total = Math.max(1.01, sigma / 0.7)
  const steps = Math.max(1, Math.ceil(Math.log2(total)))
  const factor = Math.pow(total, 1 / steps)
  const sizes: [number, number][] = [[source.width, source.height]]
  for (let i = 1; i <= steps; i++) {
    const [pw, ph] = sizes[i - 1]
    sizes.push([Math.max(1, Math.round(pw / factor)), Math.max(1, Math.round(ph / factor))])
  }
  const level = (i: number) => {
    const canvas = (pyramid[i] ??= document.createElement('canvas'))
    const [w, h] = sizes[i]
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const c = canvas.getContext('2d')
    if (c) {
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.globalAlpha = 1
      c.imageSmoothingEnabled = true
      c.imageSmoothingQuality = 'high'
      c.clearRect(0, 0, w, h)
    }
    return { canvas, c, w, h }
  }
  // Down: source -> 1 -> … -> steps
  let previous: HTMLCanvasElement = source
  for (let i = 1; i <= steps; i++) {
    const { canvas, c, w, h } = level(i)
    c?.drawImage(previous, 0, 0, w, h)
    previous = canvas
  }
  // Up: steps -> … -> 1, then onto the target at full size
  for (let i = steps - 1; i >= 1; i--) {
    const { canvas, c, w, h } = level(i)
    c?.drawImage(previous, 0, 0, w, h)
    previous = canvas
  }
  ctx.save()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(previous, x, y, source.width, source.height)
  ctx.restore()
}

/**
 * Blurs a box of the canvas in place (the counterpart of `backdrop-filter: blur()`).
 * Like CSS, only what is inside the box is blurred and its edge pixels repeat outwards,
 * so content next to a frosted bar does not bleed into it.
 */
function blurBackdrop(ctx: CanvasRenderingContext2D, box: Box, radius: number, blurPx: number) {
  const matrix = ctx.getTransform()
  const scale = matrix.a
  // (A context may be scaled a hair differently each way: the engine fits a small picture to its canvas.)
  const scaleY = matrix.d
  const left = Math.max(0, Math.floor(box.x * scale + matrix.e))
  const top = Math.max(0, Math.floor(box.y * scaleY + matrix.f))
  const w = Math.min(ctx.canvas.width, Math.ceil((box.x + box.w) * scale + matrix.e)) - left
  const h = Math.min(ctx.canvas.height, Math.ceil((box.y + box.h) * scaleY + matrix.f)) - top
  if (w < 1 || h < 1) return
  const pad = Math.ceil(blurPx * scale * 3)
  scratch ??= document.createElement('canvas')
  scratch.width = w + 2 * pad
  scratch.height = h + 2 * pad
  const copy = scratch.getContext('2d')
  if (!copy) return
  copy.imageSmoothingEnabled = false
  copy.drawImage(ctx.canvas, left, top, w, h, pad, pad, w, h)
  copy.drawImage(scratch, pad, pad, 1, h, 0, pad, pad, h)
  copy.drawImage(scratch, pad + w - 1, pad, 1, h, pad + w, pad, pad, h)
  copy.drawImage(scratch, 0, pad, w + 2 * pad, 1, 0, 0, w + 2 * pad, pad)
  copy.drawImage(scratch, 0, pad + h - 1, w + 2 * pad, 1, 0, pad + h, w + 2 * pad, pad)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(box.x, box.y, box.w, box.h, radius)
  ctx.clip()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalAlpha = 1
  ctx.clearRect(left, top, w, h)
  drawBlurred(ctx, scratch, left - pad, top - pad, blurPx * scale)
  ctx.restore()
}

// ── The walk ─────────────────────────────────────────────────────────────────

/**
 * Where a child paints among its siblings (CSS 2.1 appendix E, per parent):
 * 0 negative z-index, 1 content in the flow, 2 positioned and stacking boxes, 3 positive z-index.
 */
/** \`background-clip\`, read through WebKit's prefixed name where the plain one is not set. */
const backgroundClipOf = (style: CSSStyleDeclaration) =>
  style.backgroundClip || (style as CSSStyleDeclaration & { webkitBackgroundClip?: string }).webkitBackgroundClip || ''

function layerOf(style: CSSStyleDeclaration, inFlexOrGrid: boolean): [layer: number, z: number] {
  const positioned = style.position !== 'static'
  const z = (positioned || inFlexOrGrid) && style.zIndex !== 'auto' ? parseInt(style.zIndex, 10) || 0 : 0
  if (z) return [z < 0 ? 0 : 3, z]
  const stacks =
    positioned ||
    style.opacity !== '1' ||
    style.transform !== 'none' ||
    style.filter !== 'none' ||
    style.isolation === 'isolate' ||
    (style.backdropFilter || 'none') !== 'none'
  return [stacks ? 2 : 1, 0]
}

/**
 * The paint layer of what a box without size or stacking context of its own holds: the highest of
 * its children's, looking through boxes like it. Positioned boxes inside such a box paint with the
 * stacking context around it, not in its place among its siblings.
 */
function hoistedLayer(element: Element, depth = 0): [layer: number, z: number] {
  let best: [number, number] = [1, 0]
  const inFlexOrGrid = /flex|grid/.test(getComputedStyle(element).display)
  for (const child of element.children) {
    const style = getComputedStyle(child)
    if (style.display === 'none') continue
    let found = layerOf(style, inFlexOrGrid)
    if (found[0] === 1 && depth < 3 && style.overflow === 'visible' && isEmpty(child.getBoundingClientRect())) found = hoistedLayer(child, depth + 1)
    if (found[0] > best[0] || (found[0] === best[0] && found[1] > best[1])) best = found
  }
  return best
}

export type DomSnapshotOptions = {
  /**
   * The viewport point that lands on the context's origin, in CSS px.
   * Pass a `getBoundingClientRect()` result; only `left` and `top` are read.
   */
  origin: { left: number; top: number }
  /** Visit only elements whose box intersects this viewport rectangle. */
  region?: { left: number; top: number; right: number; bottom: number }
  /**
   * Fixed and sticky elements are painted only where they reach this viewport rectangle (default:
   * wherever they reach the region). For a picture taken wider than what is read from it now: what
   * is pinned to the viewport is no part of the page around, and would be left behind by a scroll.
   */
  pinnedIn?: { left: number; top: number; right: number; bottom: number }
  /** Return true to leave an element and everything inside it out. */
  skip?: (element: Element) => boolean
  /**
   * Stop at the first skipped element: what is painted after it lies in front
   * of it, as `backdrop-filter` sees the page (the glass passes itself in `skip`).
   */
  behind?: boolean
  /** Paint the root's own box (background, border). Default true. */
  paintRoot?: boolean
  /** Called when an image or an SVG that was not ready has loaded: draw again. */
  onStale?: () => void
  /** Any string that changes when icon colours may have changed, such as the theme name. */
  cacheKey?: string
  /**
   * Filled in by the walk, for a caller that wants to know whether its picture survives a scroll:
   * `pinned` gets every fixed or sticky element met, `touched` says one of them reaches the region,
   * and `loose` that something painted may move by itself (an animation, an inline transform, a fixed background).
   */
  found?: { pinned: Element[]; touched: boolean; loose: boolean }
}

/**
 * Paints `root` and everything inside it into `ctx`. The context must already be
 * scaled so that one unit is one CSS px. Boxes that clip their overflow clip their
 * children; fixed and sticky elements are painted last, on top.
 */
/** A computed `clip-path` of the `inset()` or `path()` kind as a canvas path; anything else is not clipped. */
function clipShape(value: string, box: Box): Path2D | null {
  if (!value || value === 'none') return null
  const path = /^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(value)
  if (path) {
    const shape = new Path2D()
    shape.addPath(new Path2D(path[1]), new DOMMatrix().translate(box.x, box.y))
    return shape
  }
  const inset = /^inset\((.*)\)$/s.exec(value)
  if (!inset) return null
  const [sides, round = ''] = inset[1].split(/\s+round\s+/)
  const length = (token: string, of: number) => (token.endsWith('%') ? (parseFloat(token) / 100) * of : parseFloat(token) || 0)
  const t = sides.trim().split(/\s+/)
  const top = length(t[0], box.h)
  const right = length(t[1] ?? t[0], box.w)
  const bottom = length(t[2] ?? t[0], box.h)
  const left = length(t[3] ?? t[1] ?? t[0], box.w)
  const w = Math.max(0, box.w - left - right)
  const h = Math.max(0, box.h - top - bottom)
  const shape = new Path2D()
  shape.roundRect(box.x + left, box.y + top, w, h, Math.min(round ? length(round.trim().split(/\s+/)[0], Math.min(w, h)) : 0, w / 2, h / 2))
  return shape
}

/** Screen-reader-only text (a 1 px square) and empty boxes: never painted. */
const isEmpty = (rect: DOMRect) => rect.width <= 0 || rect.height <= 0 || (rect.width <= 1 && rect.height <= 1)

let locale: { of: string; is: string | undefined } | undefined
/** The page's language as a locale, worked out once for each value of `lang`. */
function localeOf(lang: string) {
  if (locale?.of === lang) return locale.is
  let is: string | undefined
  try {
    is = Intl.getCanonicalLocales(lang)[0]
  } catch {
    // Not a language tag: the default locale's rules apply.
  }
  locale = { of: lang, is }
  return is
}

/** The `blur()` of a computed `filter`, in CSS px (0 = none). */
function filterBlurOf(style: CSSStyleDeclaration) {
  const filter = style.filter
  if (!filter || filter === 'none') return 0
  const blur = /blur\(([\d.]+)px\)/.exec(filter)
  return blur ? Number(blur[1]) : 0
}

/** `backdrop-filter`, prefixed in older WebKit. */
const backdropFilterOf = (style: CSSStyleDeclaration) =>
  style.backdropFilter || (style as CSSStyleDeclaration & { webkitBackdropFilter?: string }).webkitBackdropFilter || ''

/**
 * The linear part of a box's `rotate`, `scale` and `transform` when it turns the box (a
 * rotation or a skew); null when it only moves or scales it, which its bounding box shows.
 */
function turnOf(style: CSSStyleDeclaration): DOMMatrix | null {
  const rotate = style.rotate
  const scale = style.scale
  const transform = style.transform
  const rotates = !!rotate && rotate !== 'none'
  if (!rotates && (!transform || transform === 'none')) return null
  let m = new DOMMatrix()
  if (rotates) {
    // `rotate: 12deg` (an axis before the angle only in 3D: left alone)
    const angle = /^(-?[\d.]+)(deg|rad|turn|grad)$/.exec(rotate.trim())
    if (angle) {
      const n = Number(angle[1])
      const deg = angle[2] === 'rad' ? (n * 180) / Math.PI : angle[2] === 'turn' ? n * 360 : angle[2] === 'grad' ? n * 0.9 : n
      m = m.rotate(deg)
    }
  }
  if (scale && scale !== 'none') {
    const [sx, sy = sx] = scale.split(/\s+/).map(Number)
    if (Number.isFinite(sx) && Number.isFinite(sy)) m = m.scale(sx, sy)
  }
  if (transform && transform !== 'none') {
    try {
      m = m.multiply(new DOMMatrix(transform))
    } catch {
      return null
    }
  }
  return Math.abs(m.b) > 1e-4 || Math.abs(m.c) > 1e-4 ? m : null
}

const layers: HTMLCanvasElement[] = []

export function drawDom(target: CanvasRenderingContext2D, root: Element, options: DomSnapshotOptions) {
  let ctx = target
  let depth = 0
  // Set while the letters of a \`background-clip: text\` box are drawn as its mask: an opaque fill
  // whatever their own colour (usually transparent there).
  let textFill: string | undefined
  const { origin, region, pinnedIn, skip, behind = false, paintRoot = true, onStale, cacheKey = document.documentElement.className, found } = options
  let done = false
  const originX = origin.left
  const originY = origin.top
  const deferred: { element: Element; opacity: number }[] = []
  const intersects = (rect: DOMRect) =>
    !region || (rect.right > region.left && rect.left < region.right && rect.bottom > region.top && rect.top < region.bottom)
  const lang = localeOf(document.documentElement.lang)
  const range = document.createRange()

  const walk = (element: Element, parentOpacity: number, isDeferred = false, style = getComputedStyle(element), measured?: DOMRect, layered = false) => {
    if (done) return
    if (skip?.(element)) {
      done = behind
      return
    }
    if (style.display === 'none' || style.visibility === 'hidden') return
    const opacity = parentOpacity * Number(style.opacity)
    if (opacity < 0.01) return
    // Pinned boxes are painted last, on top; one with a negative z-index (a fixed page backdrop) stays below
    if (!isDeferred && element !== root && (style.position === 'fixed' || style.position === 'sticky') && !(parseInt(style.zIndex, 10) < 0)) {
      deferred.push({ element, opacity: parentOpacity })
      found?.pinned.push(element)
      return
    }
    const drawChildren = () => {
      const inFlexOrGrid = /flex|grid/.test(style.display)
      const children: { node: ChildNode; childStyle: CSSStyleDeclaration | null; layer: number; z: number; rect?: DOMRect }[] = []
      for (const node of element.childNodes) {
        if (!(node instanceof Element)) {
          children.push({ node, childStyle: null, layer: 1, z: 0 })
          continue
        }
        const childStyle = getComputedStyle(node)
        // Most siblings on the way down to the region lie outside it, and nothing of such a box is
        // painted (see `walk`): it is left out here, before its place among its siblings is worked
        // out, which takes most of what is read of an element. Kept whatever its box: an element
        // pinned to the viewport (it is met again at the end, and reported in `found`) and one
        // without a box of its own (`display: contents`).
        let rect: DOMRect | undefined
        if (childStyle.position !== 'fixed' && childStyle.position !== 'sticky' && childStyle.display !== 'contents') {
          rect = node.getBoundingClientRect()
          // A blurred box reaches three deviations past its edge. A box with no size is kept: it
          // paints nothing itself, but what is inside may be positioned anywhere (a portal's
          // container holding a fixed popup).
          const spread = filterBlurOf(childStyle) * 3
          if (!isEmpty(rect) && !intersects(spread ? new DOMRect(rect.x - spread, rect.y - spread, rect.width + 2 * spread, rect.height + 2 * spread) : rect)) continue
        }
        let [layer, z] = layerOf(childStyle, inFlexOrGrid)
        // A box with no size that starts no stacking context of its own (a portal's container)
        // paints nothing in flow: what is inside it belongs to this stacking context, and the
        // positioned boxes inside paint with their own layer. Sorted with them, it no longer comes
        // before a positioned sibling (the app's root) that it should be painted above.
        if (layer === 1 && rect && isEmpty(rect) && childStyle.overflow === 'visible') [layer, z] = hoistedLayer(node)
        children.push({ node, childStyle, layer, z, rect })
      }
      // The sort is stable: within a layer, document order.
      children.sort((a, b) => a.layer - b.layer || a.z - b.z)
      for (const { node, childStyle, rect } of children) {
        if (childStyle) walk(node as Element, opacity, false, childStyle, rect)
        else if (node.nodeType === Node.TEXT_NODE) {
          ctx.globalAlpha = opacity
          if (!done) drawText(ctx, node as Text, style, originX, originY, lang, intersects, range, textFill)
        }
      }
    }
    if (style.display === 'contents') {
      drawChildren()
      return
    }
    // (Nothing on the page moves during a walk: a box measured among its siblings is still right.)
    const rect = measured ?? element.getBoundingClientRect()
    // Screen-reader-only text (a 1 px square) and empty boxes are not painted, a hairline is;
    // nothing outside the region is visited.
    const blurPx = filterBlurOf(style)
    if (isEmpty(rect)) {
      // Nothing of its own to paint; what overflows it still shows (not a clipped
      // screen-reader-only box)
      if (style.overflow === 'visible' && element !== root) drawChildren()
      return
    }
    if (!intersects(blurPx ? new DOMRect(rect.x - blurPx * 3, rect.y - blurPx * 3, rect.width + blurPx * 6, rect.height + blurPx * 6) : rect)) return
    // `filter: blur()`: the box and everything in it on a layer of its own, then blurred onto the picture.
    if (blurPx > 0 && !layered && depth < 4) {
      const outer = ctx
      const at = outer.getTransform()
      // A layer the size of the box, with room for the blur on every side (what lies past the
      // picture's edge still blurs into it)
      const pad = Math.ceil(blurPx * at.a * 3)
      const x0 = Math.max(-pad, Math.floor((rect.left - originX) * at.a + at.e) - pad)
      const y0 = Math.max(-pad, Math.floor((rect.top - originY) * at.d + at.f) - pad)
      const x1 = Math.min(outer.canvas.width + pad, Math.ceil((rect.right - originX) * at.a + at.e) + pad)
      const y1 = Math.min(outer.canvas.height + pad, Math.ceil((rect.bottom - originY) * at.d + at.f) + pad)
      if (x1 <= x0 || y1 <= y0) return
      const layer = (layers[depth] ??= document.createElement('canvas'))
      if (layer.width !== x1 - x0 || layer.height !== y1 - y0) {
        layer.width = x1 - x0
        layer.height = y1 - y0
      }
      const inner = layer.getContext('2d')
      if (!inner) return
      inner.setTransform(1, 0, 0, 1, 0, 0)
      inner.clearRect(0, 0, layer.width, layer.height)
      inner.setTransform(at.a, at.b, at.c, at.d, at.e - x0, at.f - y0)
      ctx = inner
      depth++
      try {
        walk(element, parentOpacity, true, style, rect, true)
      } finally {
        depth--
        ctx = outer
      }
      outer.save()
      outer.setTransform(1, 0, 0, 1, 0, 0)
      outer.globalAlpha = 1
      drawBlurred(outer, layer, x0, y0, blurPx * at.a)
      outer.restore()
      return
    }
    // A rotated box: painted turned about its centre, without what is inside it.
    const turn = element instanceof HTMLElement ? turnOf(style) : null
    if (turn) {
      const el = element as HTMLElement
      const w = el.offsetWidth
      const h = el.offsetHeight
      if (!(w > 0 && h > 0)) return
      ctx.save()
      ctx.translate(rect.left + rect.width / 2 - originX, rect.top + rect.height / 2 - originY)
      ctx.transform(turn.a, turn.b, turn.c, turn.d, 0, 0)
      try {
        paintBox(element, style, new DOMRect(0, 0, w, h), { x: -w / 2, y: -h / 2, w, h }, opacity, () => {}, false)
      } finally {
        ctx.restore()
      }
      return
    }
    if (found) {
      if (isDeferred) found.touched = true
      else if (!found.loose) {
        // A transform from a stylesheet stays put (a centred box); one written inline is a script's, and may follow the scroll.
        const inline = (element as HTMLElement).style as CSSStyleDeclaration | undefined
        found.loose =
          style.animationName !== 'none' ||
          (style.backgroundImage !== 'none' && style.backgroundAttachment.includes('fixed')) ||
          (!!inline && !!(inline.transform || inline.translate || inline.rotate || inline.scale))
      }
    }
    const box: Box = { x: rect.left - originX, y: rect.top - originY, w: rect.width, h: rect.height }
    // A `clip-path` (inset or path) cuts the box and everything inside it, as on screen.
    const shape = clipShape(style.clipPath, box)
    if (shape) {
      ctx.save()
      ctx.clip(shape)
    }
    try {
      paintBox(element, style, rect, box, opacity, drawChildren)
    } finally {
      if (shape) ctx.restore()
    }
  }
  const paintBox = (element: Element, style: CSSStyleDeclaration, rect: DOMRect, box: Box, opacity: number, drawChildren: () => void, cull = true) => {
    const radius = Math.min(parseFloat(style.borderTopLeftRadius) || 0, rect.width / 2, rect.height / 2)
    // The root's own box is left out when asked (a scroller's background stays behind its content)
    const own = paintRoot || element !== root
    // Frosted veil (backdrop-filter: blur): blur what is already painted beneath it first,
    // otherwise text behind a translucent veil shows up sharp in the glass.
    const backdropBlur = cull && own ? /blur\(([\d.]+)px\)/.exec(backdropFilterOf(style)) : null
    if (backdropBlur) blurBackdrop(ctx, box, radius, Number(backdropBlur[1]))
    ctx.globalAlpha = opacity
    // `background-clip: text` paints the background inside the letters only: no box.
    const hasBox = own && backgroundClipOf(style) !== 'text'
    if (hasBox && isVisibleColor(style.backgroundColor)) {
      ctx.beginPath()
      ctx.roundRect(box.x, box.y, box.w, box.h, radius)
      ctx.fillStyle = style.backgroundColor
      ctx.fill()
    }
    if (hasBox && style.backgroundImage !== 'none') {
      // The part of the box inside the region: only the tiles that reach it are painted.
      const bounds = { ...box }
      if (region && cull) {
        bounds.x = Math.max(box.x, region.left - originX)
        bounds.y = Math.max(box.y, region.top - originY)
        bounds.w = Math.min(box.x + box.w, region.right - originX) - bounds.x
        bounds.h = Math.min(box.y + box.h, region.bottom - originY) - bounds.y
      }
      // A fixed background is laid out in the viewport, whatever the element's box.
      const area: Box = style.backgroundAttachment.includes('fixed') ? { x: -originX, y: -originY, w: innerWidth, h: innerHeight } : box
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(box.x, box.y, box.w, box.h, radius)
      ctx.clip()
      paintBackgrounds(ctx, style, area, bounds, onStale)
      ctx.restore()
    }
    const borderWidth = parseFloat(style.borderTopWidth) || 0
    if (own && borderWidth > 0 && style.borderTopStyle !== 'none' && isVisibleColor(style.borderTopColor)) {
      ctx.beginPath()
      ctx.roundRect(box.x + borderWidth / 2, box.y + borderWidth / 2, box.w - borderWidth, box.h - borderWidth, Math.max(0, radius - borderWidth / 2))
      ctx.lineWidth = borderWidth
      ctx.strokeStyle = style.borderTopColor
      ctx.setLineDash(style.borderTopStyle === 'dashed' ? [4, 3] : [])
      ctx.stroke()
      ctx.setLineDash([])
    }
    if (element instanceof SVGSVGElement) {
      drawSvg(ctx, element, style.color, box, onStale, cacheKey)
      return
    }
    if (element instanceof HTMLCanvasElement) {
      // Glass canvases (`data-liquid-gl`) only ever hold the page's own pixels: no probe needed
      if (element.width && element.height && (element.hasAttribute('data-liquid-gl') || isClean(element))) ctx.drawImage(element, box.x, box.y, box.w, box.h)
      return
    }
    if (element instanceof HTMLImageElement) {
      const src = element.currentSrc || element.src
      if (!src) return
      // The element itself when the canvas stays readable, otherwise our own CORS copy.
      const image = element.complete && element.naturalWidth && isClean(element, src) ? element : imageCopy(src)
      if (isLoaded(image, onStale) && isClean(image, src)) drawFitted(ctx, image, image.naturalWidth, image.naturalHeight, box, radius, style)
      return
    }
    if (element instanceof HTMLVideoElement) {
      // The current frame; `live` glass follows the playback.
      if (element.readyState >= 2 && element.videoWidth && isClean(element, element.currentSrc)) drawFitted(ctx, element, element.videoWidth, element.videoHeight, box, radius, style)
      return
    }
    const clips = element !== root && style.overflow !== 'visible' && element !== document.body && element !== document.documentElement
    if (own && backgroundClipOf(style) === 'text' && depth < 4 && (style.backgroundImage !== 'none' || isVisibleColor(style.backgroundColor))) {
      paintTextFill(style, box, drawChildren)
      return
    }
    if (clips) {
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(box.x, box.y, box.w, box.h, radius)
      ctx.clip()
    }
    drawChildren()
    if (clips) ctx.restore()
  }
  // \`background-clip: text\` (gradient lettering): the letters drawn on a layer of their own as a
  // mask, the background painted into it, and the layer onto the picture. The background shows
  // only within the box, as on screen.
  const paintTextFill = (style: CSSStyleDeclaration, box: Box, drawChildren: () => void) => {
    const outer = ctx
    const at = outer.getTransform()
    const x0 = Math.max(0, Math.floor(box.x * at.a + at.e))
    const y0 = Math.max(0, Math.floor(box.y * at.d + at.f))
    const x1 = Math.min(outer.canvas.width, Math.ceil((box.x + box.w) * at.a + at.e))
    const y1 = Math.min(outer.canvas.height, Math.ceil((box.y + box.h) * at.d + at.f))
    if (x1 <= x0 || y1 <= y0) return
    const layer = (layers[depth] ??= document.createElement('canvas'))
    if (layer.width !== x1 - x0 || layer.height !== y1 - y0) {
      layer.width = x1 - x0
      layer.height = y1 - y0
    }
    const inner = layer.getContext('2d')
    if (!inner) return
    inner.setTransform(1, 0, 0, 1, 0, 0)
    inner.clearRect(0, 0, layer.width, layer.height)
    inner.setTransform(at.a, at.b, at.c, at.d, at.e - x0, at.f - y0)
    const fill = textFill
    ctx = inner
    textFill = '#000'
    depth++
    try {
      drawChildren()
    } finally {
      depth--
      textFill = fill
      ctx = outer
    }
    // The letters keep the opacity they were drawn with; the background takes it from them.
    inner.save()
    inner.globalCompositeOperation = 'source-in'
    inner.globalAlpha = 1
    if (isVisibleColor(style.backgroundColor)) {
      inner.fillStyle = style.backgroundColor
      inner.fillRect(box.x, box.y, box.w, box.h)
    }
    if (style.backgroundImage !== 'none') paintBackgrounds(inner, style, box, box, onStale)
    inner.restore()
    outer.save()
    outer.setTransform(1, 0, 0, 1, 0, 0)
    outer.globalAlpha = 1
    outer.drawImage(layer, x0, y0)
    outer.restore()
  }
  walk(root, 1)
  for (let i = 0; i < deferred.length && !done; i++) {
    if (pinnedIn) {
      const rect = deferred[i].element.getBoundingClientRect()
      if (!(rect.right > pinnedIn.left && rect.left < pinnedIn.right && rect.bottom > pinnedIn.top && rect.top < pinnedIn.bottom)) continue
    }
    walk(deferred[i].element, deferred[i].opacity, true)
  }
  ctx.globalAlpha = 1
}
