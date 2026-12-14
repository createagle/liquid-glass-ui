import type { LiquidGlOutline } from "@/components/ui/liquid-gl"

/* -------------------------------------------------------------------------- */
/* Letters                                                                    */
/* -------------------------------------------------------------------------- */

/** Letters drawn in one go: next to each other, on one line, in one font. */
interface Run {
  text: string
  font: string
  spacing: string
  rtl: boolean
  /** Left edge, width and baseline, CSS px from the origin it was measured from. */
  x: number
  width: number
  y: number
  /** Only this part of it shows (left edge, width): a sign drawn between its neighbours. */
  only?: [x: number, width: number]
}

/** Where letters lie on the page, and the box their ink fills (whole CSS px). */
export interface LettersLayout {
  runs: Run[]
  left: number
  top: number
  width: number
  height: number
  /** Size of the largest of them, CSS px. */
  fontSize: number
  /** The same again: the same letters in the same places. */
  key: string
}

let pen: CanvasRenderingContext2D | null | undefined
const penOf = () => (pen ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true }))

const setPen = (ctx: CanvasRenderingContext2D, { font, spacing, rtl }: Pick<Run, "font" | "spacing" | "rtl">) => {
  ctx.font = font
  if ("letterSpacing" in ctx) ctx.letterSpacing = spacing
  ctx.direction = rtl ? "rtl" : "ltr"
  ctx.textAlign = "left"
  ctx.textBaseline = "alphabetic"
}

/** Signs: some fonts set them higher between figures ("9:41") than on their own. */
const SIGN = /^[^\p{L}\p{N}]+$/u
/** Letters that take another shape next to each other: never drawn one by one. */
const JOINED = /[֐-ࣿऀ-෿฀-࿿က-႟ក-៿]/

const transformed = (text: string, transform: string, lang: string | undefined) =>
  transform === "uppercase"
    ? text.toLocaleUpperCase(lang)
    : transform === "lowercase"
      ? text.toLocaleLowerCase(lang)
      : text

/**
 * Finds the letters in `element` where the page laid them out: word by word, and letter by letter
 * where the page spaces them in its own way (figures of one width, a justified line).
 * `origin`: the point they are measured from (viewport), `scale`: how much larger than its
 * layout the page shows them.
 */
export function layOutLetters(element: Element, origin: { x: number; y: number }, scale: number): LettersLayout | null {
  const ctx = penOf()
  if (!ctx) return null
  const runs: Run[] = []
  const range = document.createRange()
  const lang = document.documentElement.lang || undefined
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  let fontSize = 0

  const add = (run: Run) => {
    const ink = ctx.measureText(run.text)
    runs.push(run)
    x0 = Math.min(x0, run.only ? run.only[0] : run.x - ink.actualBoundingBoxLeft)
    x1 = Math.max(x1, run.only ? run.only[0] + run.only[1] : run.x + ink.actualBoundingBoxRight)
    y0 = Math.min(y0, run.y - ink.actualBoundingBoxAscent)
    y1 = Math.max(y1, run.y + ink.actualBoundingBoxDescent)
  }

  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement
    const raw = node.textContent ?? ""
    if (!parent || !raw.trim()) continue
    const style = getComputedStyle(parent)
    if (style.visibility === "hidden") continue
    const size = Number.parseFloat(style.fontSize)
    fontSize = Math.max(fontSize, size)
    const look = {
      font: `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
      spacing: style.letterSpacing === "normal" ? "0px" : style.letterSpacing,
      rtl: style.direction === "rtl",
    }
    setPen(ctx, look)
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = ctx.measureText("Hg")

    const boxOf = (from: number, to: number) => {
      range.setStart(node as Text, from)
      range.setEnd(node as Text, to)
      return range.getBoundingClientRect()
    }
    const runOf = (from: number, to: number, rect: DOMRect): Run => {
      let text = transformed(raw.slice(from, to), style.textTransform, lang)
      if (style.textTransform === "capitalize" && !/\S/.test(raw[from - 1] ?? "")) {
        text = text.charAt(0).toLocaleUpperCase(lang) + text.slice(1)
      }
      const height = rect.height / scale
      return {
        ...look,
        text,
        x: (rect.left - origin.x) / scale,
        width: rect.width / scale,
        // (The line box of the letters holds their font's ascent and descent)
        y: (rect.top - origin.y) / scale + (height - up - down) / 2 + up,
      }
    }

    // Letters as the reader sees them, cut where a line ends and at every space
    const letters = [...new Intl.Segmenter(lang, { granularity: "grapheme" }).segment(raw)]
      .filter(({ segment }) => segment.trim())
      .map(({ segment, index }) => ({ from: index, to: index + segment.length, rect: boxOf(index, index + segment.length) }))
      .filter(({ rect }) => rect.width > 0)
    for (let i = 0; i < letters.length; ) {
      const first = letters[i]
      let last = i
      while (
        last + 1 < letters.length &&
        letters[last + 1].from === letters[last].to &&
        Math.abs(letters[last + 1].rect.top - first.rect.top) < first.rect.height / 2
      ) {
        last++
      }
      const word = runOf(first.from, letters[last].to, boxOf(first.from, letters[last].to))
      const spare = word.width - ctx.measureText(word.text).width
      // (WebKit gives boxes in whole px)
      if (Math.abs(spare) < 0.02 * size + 1.5 || JOINED.test(word.text)) add({ ...word, x: word.x + spare / 2 })
      else {
        const signs = letters.slice(i, last + 1).map(({ from, to, rect }) => runOf(from, to, rect))
        signs.forEach((letter, at) => {
          // (In the middle of the room the page gives it)
          const x = letter.x + (letter.width - ctx.measureText(letter.text).width) / 2
          const before = signs[at - 1]?.text
          const after = signs[at + 1]?.text
          if (!before || !after || !SIGN.test(letter.text)) add({ ...letter, x })
          else {
            add({
              ...letter,
              text: before + letter.text + after,
              x: x - ctx.measureText(before).width,
              only: [letter.x, letter.width],
            })
          }
        })
      }
      i = last + 1
    }
  }
  if (!runs.length || x1 <= x0 || y1 <= y0) return null

  const left = Math.floor(x0) - 2
  const top = Math.floor(y0) - 2
  const width = Math.ceil(x1) + 2 - left
  const height = Math.ceil(y1) + 2 - top
  const key = [left, top, width, height]
    .concat(runs.flatMap(({ x, y }) => [Math.round(x * 20), Math.round(y * 20)]))
    .join()
    .concat(runs.map(({ text, font, spacing }) => `|${text}|${font}|${spacing}`).join(""))
  return { runs, left, top, width, height, fontSize, key }
}

/** Draws the letters, opaque, on a canvas of their box with `density` px per CSS px. */
export function drawLetters({ runs, left, top, width, height }: LettersLayout, density: number) {
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(width * density))
  canvas.height = Math.max(1, Math.round(height * density))
  // (Read back, and handed to the GPU)
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (ctx) {
    const [sx, sy] = [canvas.width / width, canvas.height / height]
    ctx.setTransform(sx, 0, 0, sy, -left * sx, -top * sy)
    ctx.fillStyle = "#000"
    for (const run of runs) {
      setPen(ctx, run)
      if (run.only) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(run.only[0], top, run.only[1], height)
        ctx.clip()
      }
      ctx.fillText(run.text, run.x, run.y)
      if (run.only) ctx.restore()
    }
  }
  return { canvas, ctx }
}

/* -------------------------------------------------------------------------- */
/* Relief                                                                     */
/* -------------------------------------------------------------------------- */

const FAR = 1e10

/**
 * For every point of a line the lowest of the parabolas standing on it, which is its squared distance
 * to the nearest point where the line was `0` (Felzenszwalb & Huttenlocher), and in `from` where that stands.
 */
function nearest(grid: Float32Array, from: Uint16Array, start: number, step: number, n: number, f: Float32Array, v: Uint16Array, z: Float32Array) {
  for (let i = 0; i < n; i++) f[i] = grid[start + i * step]
  let k = 0
  v[0] = 0
  z[0] = -FAR
  z[1] = FAR
  for (let q = 1; q < n; q++) {
    let s: number
    do {
      const r = v[k]
      s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2
    } while (s <= z[k] && --k > -1)
    k++
    v[k] = q
    z[k] = s
    z[k + 1] = FAR
  }
  k = 0
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++
    const r = v[k]
    grid[start + q * step] = f[r] + (q - r) * (q - r)
    from[start + q * step] = r
  }
}

/** Blurs `data` in place: three box blurs, close to a gaussian of `sigma` points. */
function soften(data: Float32Array, w: number, h: number, sigma: number) {
  const radius = Math.max(1, Math.round((Math.sqrt(4 * sigma * sigma + 1) - 1) / 2))
  const line = new Float32Array(Math.max(w, h))
  const smear = (start: number, step: number, n: number) => {
    for (let i = 0; i < n; i++) line[i] = data[start + i * step]
    let sum = 0
    // (Nothing lies past the ends)
    for (let i = 0; i < Math.min(radius, n); i++) sum += line[i]
    for (let i = 0; i < n; i++) {
      if (i + radius < n) sum += line[i + radius]
      if (i - radius - 1 >= 0) sum -= line[i - radius - 1]
      data[start + i * step] = sum / (2 * radius + 1)
    }
  }
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) smear(y * w, 1, w)
    for (let x = 0; x < w; x++) smear(x, w, h)
  }
}

/** Most points a relief is worked out for: it is smooth, and stretched over larger letters. */
const MOST = 360_000
/** The part of the half-width of a stroke its bend is softened over, so that the two sides meet in a round ridge. */
const RIDGE = 0.17

/** What a lens cut to letters needs to know of them, see `LiquidGlOutline`. */
export type LettersRelief = Pick<LiquidGlOutline, "relief" | "reliefWidth" | "reliefHeight" | "thickness">

/**
 * The relief of letters as if cast in glass with a round edge: how deep every point lies inside, and
 * how far it bends the page outwards there, as `profile` (128 samples) has it from the edge of a
 * stroke to its middle. At most `most` points per CSS px.
 */
export function reliefOf(layout: LettersLayout, profile: Float32Array, most: number): LettersRelief {
  const { width, height, fontSize } = layout
  const density = Math.min(most, Math.max(1.5, 140 / fontSize), Math.sqrt(MOST / (width * height)))
  const { canvas, ctx } = drawLetters(layout, density)
  const { width: w, height: h } = canvas
  const n = w * h
  const relief = new Float32Array(n * 4)
  if (!ctx) return { relief, reliefWidth: w, reliefHeight: h, thickness: 1 }
  const { data } = ctx.getImageData(0, 0, w, h)
  const unit = w / width

  // Depth: how far it is to the nearest point that is not all inside, and how far that one is from
  // the edge, which its coverage tells
  const depth = new Float32Array(n)
  for (let i = 0; i < n; i++) depth[i] = data[i * 4 + 3] === 255 ? FAR : 0
  const size = Math.max(w, h)
  const f = new Float32Array(size)
  const v = new Uint16Array(size)
  const z = new Float32Array(size + 1)
  const rows = new Uint16Array(n)
  const columns = new Uint16Array(n)
  for (let x = 0; x < w; x++) nearest(depth, rows, x, w, h, f, v, z)
  for (let y = 0; y < h; y++) nearest(depth, columns, y * w, 1, w, f, v, z)
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i++) {
      const column = columns[i]
      const edge = data[(rows[y * w + column] * w + column) * 4 + 3] / 255 - 0.5
      // (Just outside it is a little less than nothing, for the slope and the light along the edge)
      depth[i] = (Math.sqrt(depth[i]) + edge) / unit
    }
  }

  // Half the width of most strokes: depths are spread evenly between that and nothing
  const bins = new Uint32Array(1024)
  let count = 0
  for (let i = 0; i < n; i++) {
    if (depth[i] <= 0) continue
    bins[Math.min(1023, Math.floor(depth[i] * 8))]++
    count++
  }
  let seen = 0
  let bin = 0
  while (bin < 1023 && (seen += bins[bin]) < count * 0.9) bin++
  const thickness = Math.max(1, (bin + 1) / 8 / 0.9)

  const sx = new Float32Array(n)
  const sy = new Float32Array(n)
  const weight = new Float32Array(n)
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i++) {
      const d = depth[i]
      if (d <= 0) continue
      weight[i] = 1
      // Deeper to the right: it leans to the left
      const gx = (x > 0 ? depth[i - 1] : 0) - (x < w - 1 ? depth[i + 1] : 0)
      const gy = (y > 0 ? depth[i - w] : 0) - (y < h - 1 ? depth[i + w] : 0)
      const steep = Math.hypot(gx, gy)
      if (steep < 1e-4) continue
      const bend = profile[Math.min(127, Math.floor((d / thickness) * 128))] / steep
      sx[i] = gx * bend
      sy[i] = gy * bend
    }
  }
  const sigma = Math.max(0.8, thickness * RIDGE * unit)
  for (const part of [sx, sy, weight]) soften(part, w, h, sigma)
  for (let i = 0; i < n; i++) {
    const share = weight[i]
    if (share > 1e-3) {
      relief[i * 4] = sx[i] / share
      relief[i * 4 + 1] = sy[i] / share
    }
  }
  // Evened out with the points around, or the line of light along the edge would be frayed
  for (let y = 0, i = 0; y < h; y++) {
    const [above, below] = [y > 0 ? -w : 0, y < h - 1 ? w : 0]
    for (let x = 0; x < w; x++, i++) {
      const [before, after] = [x > 0 ? -1 : 0, x < w - 1 ? 1 : 0]
      const row = (at: number) => depth[at + before] + 2 * depth[at] + depth[at + after]
      relief[i * 4 + 2] = (row(i + above) + 2 * row(i) + row(i + below)) / 16
    }
  }
  return { relief, reliefWidth: w, reliefHeight: h, thickness }
}
