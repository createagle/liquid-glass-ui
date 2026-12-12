"use client"

import * as React from "react"

import { drawDom } from "@/components/ui/liquid-snapshot"
import { supportsRefraction } from "@/components/ui/liquid-lens"

/* -------------------------------------------------------------------------- */
/* Renderer selection                                                         */
/* -------------------------------------------------------------------------- */

/**
 * How Liquid Glass refracts the page behind it:
 *
 * - `webgl` (default): the page behind the glass is painted into a canvas
 *   (`liquid-snapshot`) and bent by a WebGL2 shader. One implementation in
 *   every engine (Chromium, Safari, Firefox).
 * - `svg`: `backdrop-filter: url(#filter)` with an SVG displacement lens, the
 *   same optics. Chromium only; kept for glass not yet drawn with WebGL2.
 * - `frost`: blur + saturate only (neither is available).
 */
export type LiquidRenderer = "svg" | "webgl" | "frost"

const RENDERERS: LiquidRenderer[] = ["svg", "webgl", "frost"]

let webgl2: boolean | undefined
function supportsWebGL2() {
  if (webgl2 === undefined) {
    try {
      webgl2 = !!document.createElement("canvas").getContext("webgl2")
    } catch {
      webgl2 = false
    }
  }
  return webgl2
}

/**
 * The renderer for a piece of glass: WebGL2 wherever it exists, else the SVG
 * lens (Chromium), else frost. `webgl: false` skips WebGL2. Force one with `<html data-liquid-renderer="svg">`
 * or `?liquid-renderer=svg` in the URL (for comparing renderers).
 */
export function getLiquidRenderer(webgl = true): LiquidRenderer {
  if (typeof window === "undefined") return "frost"
  const forced =
    document.documentElement.dataset.liquidRenderer ??
    new URLSearchParams(window.location.search).get("liquid-renderer")
  if (forced && (RENDERERS as string[]).includes(forced)) {
    if (forced === "svg" && supportsRefraction()) return "svg"
    if (forced === "frost") return "frost"
  }
  if (webgl && supportsWebGL2()) return "webgl"
  if (supportsRefraction()) return "svg"
  return "frost"
}

/** `getLiquidRenderer()`, resolved after mount (`frost` on the server). */
export function useLiquidRenderer(webgl = true): LiquidRenderer {
  const [renderer, setRenderer] = React.useState<LiquidRenderer>("frost")
  React.useLayoutEffect(() => setRenderer(getLiquidRenderer(webgl)), [webgl])
  return renderer
}

/* -------------------------------------------------------------------------- */
/* Optics                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * One glass shape, in the host's own (untransformed) CSS px. Mirrors the
 * `<LensFilter>` chain of `liquid-lens`: blur -> displacement (body, plus a
 * crisper bezel rim) -> saturated coloured rim + white specular rim ->
 * saturation.
 */
export interface LiquidGlOptics {
  /** Corner radius (already clamped to the box). */
  radius: number
  /** Width of the refracting bezel band. */
  bezel: number
  /** Snell shift across the bezel (`lensProfile()` of a `LensSurface`), 128 samples. */
  profile: Float32Array
  /** Spherical dome across the whole lens (`-1..1`). */
  curvature: number
  /** Peak displacement in px (the `<LensFilter scale>`). */
  peak: number
  /** Gaussian deviation of the backdrop, px. */
  blur: number
  /** Lighter deviation along the bezel rim (dual-rim surfaces). */
  rimBlur?: number
  /** Strength of the crisper rim (`0..1`). */
  rimFocus: number
  specularOpacity: number
  specularSaturation: number
  colouredRimOpacity: number
  /** RGB split along the bend (`0` = none). */
  dispersion: number
  /** Saturation of the result (`backdrop-filter: … saturate()`), `1` = none. */
  saturation: number
  /** Key light, degrees clockwise from straight up. */
  lightAngle: number
  /** No bottom corners / rim (bottom-docked drawers). */
  openBottom?: boolean
}

/**
 * Bend across a glass rim, the profile of a quarter-round edge: steepest at the
 * very edge, easing to nothing inside. The last few px look far into the glass,
 * so the page folds back along the rim, which is what tells thick glass from frost.
 */
export const LIQUID_RIM_PROFILE = Float32Array.from({ length: 128 }, (_, i) => {
  const x = 1 - i / 128
  return 1 - Math.sqrt(1 - x * x)
})

/* -------------------------------------------------------------------------- */
/* Shaders                                                                    */
/* -------------------------------------------------------------------------- */

const VERTEX = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

// Separable gaussian (edge pixels repeat, like `edgeMode="duplicate"`)
const BLUR = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uStep;
uniform float uSigma;
in vec2 vUv;
out vec4 outColor;
void main() {
  int r = int(ceil(uSigma * 3.0));
  float k = -0.5 / (uSigma * uSigma);
  vec4 sum = texture(uTex, vUv);
  float total = 1.0;
  for (int i = 1; i <= 64; i++) {
    if (i > r) break;
    float w = exp(float(i * i) * k);
    sum += (texture(uTex, vUv + uStep * float(i)) + texture(uTex, vUv - uStep * float(i))) * w;
    total += 2.0 * w;
  }
  outColor = sum / total;
}`

const LENS = `#version 300 es
precision highp float;
uniform sampler2D uBody;
uniform sampler2D uRim;
uniform vec2 uSnapSize;
uniform vec4 uMap;
uniform vec2 uSize;
uniform float uDpr;
uniform float uRadius;
uniform float uBezel;
uniform float uBendRadius;
uniform float uCurvature;
uniform float uPeak;
uniform float uOpenBottom;
uniform vec4 uProfile[32];
uniform float uDual;
uniform float uRimFocus;
uniform float uRimFromBody;
uniform float uSpecOpacity;
uniform float uSpecSat;
uniform float uColRim;
uniform float uLight;
uniform float uDispersion;
uniform float uSaturate;
uniform vec2 uOrigin;
out vec4 outColor;

const float DOME_CAP = 0.6;
const float DOME_RADIUS = (1.0 + DOME_CAP * DOME_CAP) / (2.0 * DOME_CAP);

float profileSample(int i) {
  i = min(i, 127);
  return uProfile[i / 4][i - (i / 4) * 4];
}

float profileAt(float u) {
  float x = clamp(u, 0.0, 1.0) * 128.0;
  return mix(profileSample(int(x)), profileSample(int(x) + 1), fract(x));
}

// Rounded box: signed distance to its edge (x) and the outward normal there (yz)
vec3 roundBox(vec2 p, vec2 halfSize, float r) {
  vec2 sgn = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
  vec2 q = abs(p) - (halfSize - vec2(r));
  vec2 n = q.x > 0.0 && q.y > 0.0
    ? normalize(q) * sgn
    : (q.x > q.y ? vec2(sgn.x, 0.0) : vec2(0.0, sgn.y));
  return vec3(length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r, n);
}

float smootherstep(float t) {
  t = clamp(t, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float domeShift(float u) {
  float a = min(abs(u), 1.0);
  float edge = 1.0 / sqrt(DOME_RADIUS * DOME_RADIUS - 1.0);
  return sign(u) * (a / sqrt(DOME_RADIUS * DOME_RADIUS - a * a)) / edge;
}

vec3 saturateColor(vec3 c, float s) {
  return vec3(
    dot(c, vec3(0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s)),
    dot(c, vec3(0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s)),
    dot(c, vec3(0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s))
  );
}

vec2 snapUv(vec2 q) {
  return (q * uMap.xy + uMap.zw) / uSnapSize;
}

void main() {
  // Local CSS px, top-left origin (the view is drawn into its own part of a shared canvas)
  vec2 local = gl_FragCoord.xy - uOrigin;
  vec2 p = vec2(local.x, uSize.y * uDpr - local.y) / uDpr;
  vec2 c = uSize * 0.5;
  vec2 hp = p - c;
  vec2 halfSize = c;
  if (uOpenBottom > 0.5) {
    // No bottom edge: the box runs on below the glass
    halfSize.y = uSize.y;
    hp.y = p.y - halfSize.y;
  }
  vec3 shape = roundBox(hp, halfSize, uRadius);
  float aa = clamp(1.0 - shape.x * uDpr, 0.0, 1.0);
  if (aa <= 0.0) {
    outColor = vec4(0.0);
    return;
  }
  float depth = -shape.x;
  vec2 n = shape.yz;
  // The bend follows corners at least as round as the bezel is wide: on tighter
  // ones its direction would break along the diagonals.
  vec3 field = uBendRadius > uRadius ? roundBox(hp, halfSize, uBendRadius) : shape;
  float bendDepth = -field.x;

  vec2 s = vec2(0.0);
  float bezelWeight = 0.0;
  if (uBezel > 0.0 && bendDepth <= uBezel) {
    float u = clamp(bendDepth / uBezel, 0.0, 1.0);
    s = field.yz * profileAt(u);
    bezelWeight = (1.0 - smootherstep(u)) * aa;
  }
  if (uCurvature != 0.0) {
    vec2 h = uSize * 0.5;
    s += uCurvature * vec2(domeShift((p.x - h.x) / h.x), domeShift((p.y - h.y) / h.y));
  }
  s = clamp(s, -1.0, 1.0);
  // feDisplacementMap: P'(p) = P(p + scale * (map - 0.5))
  vec2 offset = -0.5 * uPeak * s * aa;

  vec4 bent;
  if (uDispersion > 0.0) {
    vec4 r = texture(uBody, snapUv(p + offset * (1.0 - uDispersion)));
    vec4 g = texture(uBody, snapUv(p + offset));
    vec4 b = texture(uBody, snapUv(p + offset * (1.0 + uDispersion)));
    bent = vec4(r.r, g.g, b.b, g.a);
  } else {
    bent = texture(uBody, snapUv(p + offset));
  }
  if (uDual > 0.5) {
    vec4 rim = texture(uRim, snapUv(p + offset));
    bent = mix(bent, rim, bezelWeight * uRimFocus);
  }

  // Coloured + white specular rim along the hairline
  float value = 0.0;
  if (depth < 1.5 && uSpecOpacity + uColRim > 0.0) {
    float lit = cos(atan(n.y, n.x) - uLight);
    lit *= lit;
    float across = abs(depth - 0.5);
    float rim = across >= 1.0 ? 0.0 : cos(1.5707963 * across);
    value = clamp(lit * rim * aa, 0.0, 1.0);
  }
  vec4 color = bent;
  if (value > 0.0) {
    vec4 source = uRimFromBody > 0.5 ? texture(uBody, snapUv(p)) : bent;
    vec3 vivid = source.a > 0.0 ? clamp(saturateColor(source.rgb / source.a, uSpecSat), 0.0, 1.0) : vec3(0.0);
    float ca = source.a * value * uColRim;
    color = vec4(vivid * ca, ca) + color * (1.0 - ca);
    float wa = value * uSpecOpacity;
    color = vec4(vec3(sqrt(value)) * wa, wa) + color * (1.0 - wa);
  }
  if (uSaturate != 1.0) {
    color.rgb = clamp(saturateColor(color.rgb, uSaturate), 0.0, color.a);
  }
  outColor = color * aa;
}`

/* -------------------------------------------------------------------------- */
/* Engine                                                                     */
/* -------------------------------------------------------------------------- */

// Composes the two pictures behind a glass: what lies behind its scroller
// (`outer`, still while the scroller scrolls) and the scroller's own content
// (`inner`, rides with the glass), cut to the scroller's box.
const COMPOSE = `#version 300 es
precision highp float;
uniform sampler2D uOuter;
uniform sampler2D uInner;
uniform vec4 uOuterMap;
uniform vec2 uOuterSize;
uniform vec4 uInnerMap;
uniform vec2 uInnerSize;
uniform vec4 uClip;
uniform float uHasOuter;
out vec4 outColor;

vec4 layer(sampler2D t, vec4 m, vec2 size, vec2 p) {
  vec2 q = p * m.xy + m.zw;
  if (q.x < 0.0 || q.y < 0.0 || q.x > size.x || q.y > size.y) return vec4(0.0);
  return texture(t, q / size);
}

void main() {
  vec2 p = gl_FragCoord.xy;
  vec4 o = uHasOuter > 0.5 ? layer(uOuter, uOuterMap, uOuterSize, p) : vec4(0.0);
  bool inside = p.x >= uClip.x && p.y >= uClip.y && p.x <= uClip.z && p.y <= uClip.w;
  vec4 i = inside ? layer(uInner, uInnerMap, uInnerSize, p) : vec4(0.0);
  outColor = i + o * (1.0 - i.a);
}`

/** Device px per CSS px for pictures and glass canvases (capped for cost). */
const MAX_DPR = 2
/** Largest picture side, device px. */
const MAX_SNAPSHOT = 4096
/** Room the picture behind a scroller keeps around its box, CSS px. */
const OUTER_ROOM = 96
/** Room a picture keeps around glass that is moving (an overlay animating in), CSS px. */
const MOVING_ROOM = 48
/**
 * Room a picture keeps around glass that drifts over its content (a sticky or fixed
 * bar over a scrolling page), CSS px: it is taken again only every this far.
 */
const DRIFT_ROOM = 360
/** How long glass is redrawn every frame after an animation or transition around it starts, ms. */
const ANIMATION_WINDOW = 700
/** How long after the last scroll event a stale picture is kept, ms. */
const SCROLL_SETTLE = 160

interface Target {
  tex: WebGLTexture
  fbo: WebGLFramebuffer
  w: number
  h: number
}

/** A painted part of the page, uploaded to the GPU. */
interface Picture {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D | null
  tex: WebGLTexture | null
  /** Top-left in the coordinates it rides in (page, or a scroller's content), CSS px. */
  left: number
  top: number
  width: number
  height: number
  /** Device px per CSS px. */
  dpr: number
  texW: number
  texH: number
  version: number
  taken: boolean
}

/** What lies behind a scroller, shared by the glass inside it. */
interface Outer extends Picture {
  dirty: boolean
  users: number
}

interface Box {
  left: number
  top: number
  width: number
  height: number
}

interface ViewState {
  canvas: HTMLCanvasElement
  host: HTMLElement
  skip: (el: Element) => boolean
  optics: LiquidGlOptics
  live: boolean
  manual: boolean
  onReady?: () => void
  /** Called with the view's canvas after each frame is copied onto it. */
  onFrame?: (canvas: HTMLCanvasElement) => void
  ready: boolean
  /** Redrawn every frame until then (an animation or transition around it). */
  movingUntil: number
  /** Where the glass last was in its content's coordinates, and until when it counts as drifting. */
  lastSpot: string
  driftUntil: number
  /** The inner picture needs taking again. */
  dirty: boolean
  /** Something about the drawing may have changed (optics, size, position). */
  pending: boolean
  /** Nearest scrolling ancestor (`null`: the page; `undefined`: not looked up yet). */
  scroller: Element | null | undefined
  inner: Picture
  base: Target | null
  body: Target | null
  rim: Target | null
  tmp: Target | null
  baseKey: string
  blurKey: string
  frameKey: string
  /** Bumped by every change of optics. */
  version: number
}

export interface LiquidGlView {
  /** Replace the optics; redraws on the next frame. */
  setOptics(optics: LiquidGlOptics): void
  /** Take a new picture of the page on the next frame. */
  invalidate(): void
  /** Draw now (and take a picture of the page first when `live`). */
  render(): void
  /** Picture the page on every `render()`, e.g. while the glass moves. */
  setLive(live: boolean): void
  dispose(): void
}

interface Engine {
  register(options: {
    canvas: HTMLCanvasElement
    host: HTMLElement
    skip: (el: Element) => boolean
    optics: LiquidGlOptics
    live?: boolean
    manual?: boolean
    onReady?: () => void
    onFrame?: (canvas: HTMLCanvasElement) => void
  }): LiquidGlView
}

let engine: Engine | null | undefined

const newPicture = (): Picture => ({
  canvas: document.createElement("canvas"),
  ctx: null,
  tex: null,
  left: 0,
  top: 0,
  width: 0,
  height: 0,
  dpr: 1,
  texW: 0,
  texH: 0,
  version: 0,
  taken: false,
})

/** Does `picture` (offset by `x`, `y` into its coordinates) hold all of `box` (viewport)? */
const covers = (picture: Picture, box: Box, x: number, y: number) =>
  picture.taken &&
  box.left + x >= picture.left - 0.5 &&
  box.top + y >= picture.top - 0.5 &&
  box.left + box.width + x <= picture.left + picture.width + 0.5 &&
  box.top + box.height + y <= picture.top + picture.height + 0.5

/**
 * The scroller the glass moves with, unless it is fixed to the viewport (or
 * only the page scrolls).
 */
function scrollerOf(host: Element): Element | null {
  for (
    let el: Element | null = host;
    el && el !== document.body && el !== document.documentElement;
    el = el.parentElement
  ) {
    const style = getComputedStyle(el)
    if (style.position === "fixed") return null
    if (el !== host && /(auto|scroll|overlay)/.test(style.overflowY + style.overflowX)) {
      return el
    }
  }
  return null
}

function createEngine(): Engine | null {
  const glCanvas = document.createElement("canvas")
  glCanvas.width = glCanvas.height = 1
  const gl = glCanvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  })
  if (!gl) return null

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return shader
  }
  const link = (fragment: string) => {
    const vs = compile(gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl.FRAGMENT_SHADER, fragment)
    const program = gl.createProgram()
    if (!vs || !fs || !program) return null
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.bindAttribLocation(program, 0, "aPos")
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      for (const shader of [vs, fs]) {
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          console.warn("[liquid-gl]", gl.getShaderInfoLog(shader))
        }
      }
      return null
    }
    return program
  }
  const composeProgram = link(COMPOSE)
  const blurProgram = link(BLUR)
  const lensProgram = link(LENS)
  if (!composeProgram || !blurProgram || !lensProgram) return null

  const uniforms = (program: WebGLProgram, names: string[]) =>
    Object.fromEntries(
      names.map((name) => [name, gl.getUniformLocation(program, name)])
    ) as Record<string, WebGLUniformLocation | null>
  const composeU = uniforms(composeProgram, [
    "uOuter",
    "uInner",
    "uOuterMap",
    "uOuterSize",
    "uInnerMap",
    "uInnerSize",
    "uClip",
    "uHasOuter",
  ])
  const blurU = uniforms(blurProgram, ["uTex", "uStep", "uSigma"])
  const lensU = uniforms(lensProgram, [
    "uBody",
    "uRim",
    "uSnapSize",
    "uMap",
    "uSize",
    "uDpr",
    "uRadius",
    "uBezel",
    "uBendRadius",
    "uCurvature",
    "uPeak",
    "uOpenBottom",
    "uProfile",
    "uDual",
    "uRimFocus",
    "uRimFromBody",
    "uSpecOpacity",
    "uSpecSat",
    "uColRim",
    "uLight",
    "uDispersion",
    "uSaturate",
    "uOrigin",
  ])

  // One triangle covering the viewport
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  )
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.disable(gl.BLEND)

  let lost = false
  const views = new Set<ViewState>()
  const outers = new Map<Element, Outer>()

  const newTexture = () => {
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    return tex
  }

  const target = (current: Target | null, w: number, h: number): Target => {
    if (current && current.w === w && current.h === h) return current
    if (current) dropTarget(current)
    const tex = newTexture()
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    const fbo = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return { tex, fbo, w, h }
  }
  const dropTarget = (t: Target) => {
    gl.deleteTexture(t.tex)
    gl.deleteFramebuffer(t.fbo)
  }

  const dropPicture = (picture: Picture) => {
    if (picture.tex) gl.deleteTexture(picture.tex)
    picture.tex = null
    picture.taken = false
    picture.canvas.width = picture.canvas.height = 0
  }

  const free = (view: ViewState) => {
    for (const t of [view.base, view.body, view.rim, view.tmp]) {
      if (t) dropTarget(t)
    }
    view.base = view.body = view.rim = view.tmp = null
    dropPicture(view.inner)
    const scroller = view.scroller
    const outer = scroller ? outers.get(scroller) : undefined
    if (scroller && outer && --outer.users <= 0) {
      dropPicture(outer)
      outers.delete(scroller)
    }
  }

  /**
   * Paints `root` inside `box` (viewport) into `picture` and uploads it. `x`,
   * `y` take viewport coordinates to the picture's own (page or content).
   */
  const take = (
    picture: Picture,
    root: Element,
    box: Box,
    dpr: number,
    x: number,
    y: number,
    options: {
      skip: (el: Element) => boolean
      paintRoot: boolean
      /** An image in the picture has arrived: the picture is stale. */
      onStale: () => void
    }
  ) => {
    // Flush any earlier views already drawn into the shared atlas this frame so
    // nested or overlapping glass snapshots read fresh pixels instead of stale canvases.
    if (copies.length) flush()
    const width = Math.max(1, box.width)
    const height = Math.max(1, box.height)
    const scale = Math.min(dpr, MAX_SNAPSHOT / Math.max(width, height))
    const cw = Math.max(1, Math.round(width * scale))
    const ch = Math.max(1, Math.round(height * scale))
    if (picture.canvas.width !== cw || picture.canvas.height !== ch) {
      picture.canvas.width = cw
      picture.canvas.height = ch
    }
    picture.ctx ??= picture.canvas.getContext("2d")
    const ctx = picture.ctx
    if (!ctx) return
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, cw, ch)
    ctx.setTransform(cw / width, 0, 0, ch / height, 0, 0)
    try {
      drawDom(ctx, root, {
        origin: { left: box.left, top: box.top },
        region: {
          left: box.left,
          top: box.top,
          right: box.left + width,
          bottom: box.top + height,
        },
        skip: options.skip,
        behind: true,
        paintRoot: options.paintRoot,
        onStale: () => {
          options.onStale()
          schedule()
        },
      })
    } catch (error) {
      console.warn("[liquid-gl] snapshot failed", error)
    }
    picture.left = box.left + x
    picture.top = box.top + y
    picture.width = width
    picture.height = height
    picture.dpr = cw / width
    picture.taken = true
    picture.version++

    picture.tex ??= newTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, picture.tex)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture.canvas)
    picture.texW = cw
    picture.texH = ch
  }

  /** Blurs `source` into `out` with a deviation of `sigma` device px. */
  const blur = (view: ViewState, source: Target, out: Target, sigma: number) => {
    view.tmp = target(view.tmp, source.w, source.h)
    gl.useProgram(blurProgram)
    gl.uniform1i(blurU.uTex, 0)
    gl.uniform1f(blurU.uSigma, Math.min(sigma, 21))
    gl.viewport(0, 0, source.w, source.h)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, view.tmp.fbo)
    gl.bindTexture(gl.TEXTURE_2D, source.tex)
    gl.uniform2f(blurU.uStep, 1 / source.w, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindFramebuffer(gl.FRAMEBUFFER, out.fbo)
    gl.bindTexture(gl.TEXTURE_2D, view.tmp.tex)
    gl.uniform2f(blurU.uStep, 0, 1 / source.h)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  /** Does a bend with this profile read past the glass's own edge somewhere? */
  const outward = new WeakMap<Float32Array, boolean>()
  const pullsOutward = (profile: Float32Array) => {
    let value = outward.get(profile)
    if (value === undefined) {
      value = profile.some((v) => v < 0)
      outward.set(profile, value)
    }
    return value
  }

  const profileData = new WeakMap<Float32Array, Float32Array>()
  const profileOf = (profile: Float32Array) => {
    let data = profileData.get(profile)
    if (!data) {
      data = new Float32Array(128)
      data.set(profile.subarray(0, 128))
      profileData.set(profile, data)
    }
    return data
  }

  const outerOf = (scroller: Element) => {
    let outer = outers.get(scroller)
    if (!outer) {
      outer = { ...newPicture(), dirty: true, users: 0 }
      outers.set(scroller, outer)
    }
    return outer
  }

  const draw = (view: ViewState) => {
    if (lost) return
    const { host, canvas, optics } = view
    const w = host.offsetWidth
    const h = host.offsetHeight
    if (!(w > 1 && h > 1) || !host.isConnected) return
    const rect = host.getBoundingClientRect()
    // Off screen: drawn once it comes back
    if (
      rect.bottom < -64 ||
      rect.top > window.innerHeight + 64 ||
      rect.right < -64 ||
      rect.left > window.innerWidth + 64 ||
      rect.width < 0.5 ||
      rect.height < 0.5
    ) {
      view.pending = true
      return
    }
    view.pending = false
    const scaleX = rect.width / w
    const scaleY = rect.height / h
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)

    if (view.scroller === undefined) {
      const scroller = scrollerOf(host)
      view.scroller = scroller
      if (scroller) outerOf(scroller).users++
    }
    const scroller = view.scroller?.isConnected ? view.scroller : null
    const wx = window.scrollX
    const wy = window.scrollY
    // Content coordinates of the scroller (page coordinates without one)
    const cx = wx + (scroller ? scroller.scrollLeft : 0)
    const cy = wy + (scroller ? scroller.scrollTop : 0)

    const sigmaBody = optics.blur
    const sigmaRim = optics.rimBlur ?? 0
    const dual =
      optics.rimBlur !== undefined &&
      optics.rimFocus * (optics.blur - optics.rimBlur) > 0.3
    // A bend that only pulls inward needs no more of the page than the glass
    // covers, unless it is strong enough to reach across and out the other side
    const pull = optics.peak * 0.5
    const past =
      optics.curvature < 0 || pullsOutward(optics.profile)
        ? pull
        : Math.max(0, pull - Math.min(w, h))
    const margin =
      (past + Math.max(sigmaBody, sigmaRim) * 3 + 2) * Math.max(scaleX, scaleY)
    // The part of the page the lens reads (viewport, CSS px)
    const left = Math.floor(rect.left - margin)
    const top = Math.floor(rect.top - margin)
    const box: Box = {
      left,
      top,
      width: Math.ceil(rect.right + margin) - left,
      height: Math.ceil(rect.bottom + margin) - top,
    }

    // While the page scrolls, a picture that only went stale (the page changed under it) is
    // kept and taken again once the scroll has ended: a picture is the most a frame can cost
    const settling = performance.now() - lastScroll < SCROLL_SETTLE
    if (settling) settleLater()

    // What the scroller carries along with the glass. The picture leaves the glass out,
    // so it holds wherever the glass goes, as long as it reaches that far.
    const inner = view.inner
    const now = performance.now()
    const moving = now < view.movingUntil
    // Glass moving against what lies under it (a sticky bar as the page scrolls under it)
    const spot = `${Math.round(rect.left + cx)},${Math.round(rect.top + cy)}`
    if (view.lastSpot && spot !== view.lastSpot) view.driftUntil = now + 1000
    view.lastSpot = spot
    const drifting = now < view.driftUntil
    if (view.live || !covers(inner, box, cx, cy) || (view.dirty && !settling)) {
      const room = view.live ? 0 : drifting ? DRIFT_ROOM : moving ? MOVING_ROOM : 0
      const area: Box = {
        left: box.left - room,
        top: box.top - room,
        width: box.width + room * 2,
        height: box.height + room * 2,
      }
      take(inner, scroller ?? document.documentElement, area, dpr, cx, cy, {
        skip: view.skip,
        paintRoot: !scroller,
        onStale: () => {
          view.dirty = true
        },
      })
      view.dirty = false
    }
    if (!inner.tex) return

    // What lies behind the scroller, still while it scrolls
    const outer = scroller ? outerOf(scroller) : null
    // Only what the scroller shows of the glass needs the page behind it: glass half
    // scrolled out is cut there, and must not have the picture taken again and again
    const sr = scroller?.getBoundingClientRect()
    const shown: Box | null = sr
      ? (() => {
          const left = Math.max(box.left, sr.left - OUTER_ROOM / 2)
          const top = Math.max(box.top, sr.top - OUTER_ROOM / 2)
          const right = Math.min(box.left + box.width, sr.right + OUTER_ROOM / 2)
          const bottom = Math.min(box.top + box.height, sr.bottom + OUTER_ROOM / 2)
          return { left, top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) }
        })()
      : null
    const outerHolds =
      !!outer && !!shown && (shown.width <= 0 || shown.height <= 0 || covers(outer, shown, wx, wy))
    if (scroller && outer && sr && shown && (!outerHolds || (outer.dirty && !settling))) {
      const s = sr
      const x0 = Math.max(s.left, -OUTER_ROOM) - OUTER_ROOM
      const y0 = Math.max(s.top, -OUTER_ROOM) - OUTER_ROOM
      const x1 = Math.min(s.right, window.innerWidth + OUTER_ROOM) + OUTER_ROOM
      const y1 = Math.min(s.bottom, window.innerHeight + OUTER_ROOM) + OUTER_ROOM
      const oLeft = Math.floor(Math.min(x0, shown.left))
      const oTop = Math.floor(Math.min(y0, shown.top))
      take(
        outer,
        document.documentElement,
        {
          left: oLeft,
          top: oTop,
          width: Math.ceil(Math.max(x1, shown.left + shown.width)) - oLeft,
          height: Math.ceil(Math.max(y1, shown.top + shown.height)) - oTop,
        },
        dpr,
        wx,
        wy,
        // Everything painted before the scroller's content
        {
          skip: (el) => el.parentElement === scroller,
          paintRoot: true,
          onStale: () => {
            outer.dirty = true
            for (const other of views) {
              if (other.scroller === scroller) other.pending = true
            }
          },
        }
      )
      outer.dirty = false
    }

    // The two pictures, composed into the base the lens reads
    const bw = Math.max(1, Math.min(MAX_SNAPSHOT, Math.round(box.width * dpr)))
    const bh = Math.max(1, Math.min(MAX_SNAPSHOT, Math.round(box.height * dpr)))
    const bd = bw / box.width
    const baseKey = `${box.left + cx},${box.top + cy},${box.left + wx},${box.top + wy}|${bw}x${bh}|${inner.version}|${outer ? outer.version : -1}`
    if (view.baseKey !== baseKey || !view.base) {
      view.base = target(view.base, bw, bh)
      gl.bindFramebuffer(gl.FRAMEBUFFER, view.base.fbo)
      gl.viewport(0, 0, bw, bh)
      gl.useProgram(composeProgram)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, outer?.tex ?? inner.tex)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, inner.tex)
      gl.uniform1i(composeU.uOuter, 0)
      gl.uniform1i(composeU.uInner, 1)
      gl.uniform1f(composeU.uHasOuter, outer?.tex ? 1 : 0)
      if (outer) {
        gl.uniform4f(
          composeU.uOuterMap,
          outer.dpr / bd,
          outer.dpr / bd,
          (box.left + wx - outer.left) * outer.dpr,
          (box.top + wy - outer.top) * outer.dpr
        )
        gl.uniform2f(composeU.uOuterSize, outer.texW, outer.texH)
      }
      gl.uniform4f(
        composeU.uInnerMap,
        inner.dpr / bd,
        inner.dpr / bd,
        (box.left + cx - inner.left) * inner.dpr,
        (box.top + cy - inner.top) * inner.dpr
      )
      gl.uniform2f(composeU.uInnerSize, inner.texW, inner.texH)
      if (scroller) {
        // The scroller's content shows only inside its padding box
        const s = scroller.getBoundingClientRect()
        const cl = s.left + scroller.clientLeft
        const ct = s.top + scroller.clientTop
        gl.uniform4f(
          composeU.uClip,
          (cl - box.left) * bd,
          (ct - box.top) * bd,
          (cl + scroller.clientWidth - box.left) * bd,
          (ct + scroller.clientHeight - box.top) * bd
        )
      } else {
        gl.uniform4f(composeU.uClip, -1e6, -1e6, 1e6, 1e6)
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      view.baseKey = baseKey
      view.blurKey = ""
    }
    const base = view.base

    // Blurred copies of the base
    const sd = bd * (scaleX + scaleY) * 0.5
    const blurKey = `${bw}x${bh}|${(sigmaBody * sd).toFixed(2)}|${dual ? (sigmaRim * sd).toFixed(2) : "-"}`
    if (view.blurKey !== blurKey) {
      if (sigmaBody * sd >= 0.3) {
        view.body = target(view.body, bw, bh)
        blur(view, base, view.body, sigmaBody * sd)
      } else if (view.body) {
        dropTarget(view.body)
        view.body = null
      }
      if (dual && sigmaRim * sd >= 0.3) {
        view.rim = target(view.rim, bw, bh)
        blur(view, base, view.rim, sigmaRim * sd)
      } else if (view.rim) {
        dropTarget(view.rim)
        view.rim = null
      }
      view.blurKey = blurKey
    }

    // The lens
    const cw = Math.max(1, Math.round(w * dpr))
    const ch = Math.max(1, Math.round(h * dpr))
    const frameKey = `${baseKey}|${blurKey}|${cw}x${ch}|${view.version}|${(rect.left - box.left).toFixed(2)},${(rect.top - box.top).toFixed(2)},${scaleX.toFixed(3)},${scaleY.toFixed(3)}`
    if (frameKey === view.frameKey && canvas.width === cw && canvas.height === ch) return
    view.frameKey = frameKey
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw
      canvas.height = ch
    }
    const at = slot(cw, ch)
    const gy = glCanvas.height - at.y - ch
    const lightRad = (optics.lightAngle * Math.PI) / 180
    const radius = Math.min(optics.radius, w / 2, optics.openBottom ? h : h / 2)
    const bezel = Math.max(0, Math.min(optics.bezel, Math.min(w, h) / 2 - 1))

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(at.x, gy, cw, ch)
    gl.useProgram(lensProgram)
    gl.uniform2f(lensU.uOrigin, at.x, gy)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, view.body?.tex ?? base.tex)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, view.rim?.tex ?? base.tex)
    gl.uniform1i(lensU.uBody, 0)
    gl.uniform1i(lensU.uRim, 1)
    gl.uniform2f(lensU.uSnapSize, bw, bh)
    gl.uniform4f(
      lensU.uMap,
      scaleX * bd,
      scaleY * bd,
      (rect.left - box.left) * bd,
      (rect.top - box.top) * bd
    )
    gl.uniform2f(lensU.uSize, w, h)
    gl.uniform1f(lensU.uDpr, cw / w)
    gl.uniform1f(lensU.uRadius, radius)
    gl.uniform1f(lensU.uBezel, bezel)
    gl.uniform1f(
      lensU.uBendRadius,
      Math.max(radius, Math.min(bezel, w / 2, optics.openBottom ? h : h / 2))
    )
    gl.uniform1f(lensU.uCurvature, optics.curvature)
    gl.uniform1f(lensU.uPeak, optics.peak)
    gl.uniform1f(lensU.uOpenBottom, optics.openBottom ? 1 : 0)
    gl.uniform4fv(lensU.uProfile, profileOf(optics.profile))
    gl.uniform1f(lensU.uDual, dual ? 1 : 0)
    gl.uniform1f(lensU.uRimFocus, optics.rimFocus)
    gl.uniform1f(lensU.uRimFromBody, optics.rimBlur !== undefined ? 1 : 0)
    gl.uniform1f(lensU.uSpecOpacity, optics.specularOpacity)
    gl.uniform1f(lensU.uSpecSat, optics.specularSaturation)
    gl.uniform1f(lensU.uColRim, optics.colouredRimOpacity)
    gl.uniform1f(lensU.uLight, Math.atan2(-Math.cos(lightRad), Math.sin(lightRad)))
    gl.uniform1f(lensU.uDispersion, optics.dispersion)
    gl.uniform1f(lensU.uSaturate, optics.saturation)
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(at.x, gy, cw, ch)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.disable(gl.SCISSOR_TEST)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    copies.push({ view, x: at.x, y: at.y, w: cw, h: ch })
  }

  /* --------------------------------- Atlas -------------------------------- */

  // Every view of a frame is drawn into its own part of the shared canvas and
  // copied out at the end: one wait for the GPU per frame, not one per view.
  const MAX_ATLAS = Math.min(4096, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number)
  glCanvas.width = glCanvas.height = Math.min(2048, MAX_ATLAS)
  let atlasX = 0
  let atlasY = 0
  let rowHeight = 0
  const copies: { view: ViewState; x: number; y: number; w: number; h: number }[] = []

  /** A free part of the shared canvas (top-left, image coordinates). */
  const slot = (w: number, h: number) => {
    if (w > glCanvas.width || h > glCanvas.height) {
      flush()
      glCanvas.width = Math.min(MAX_ATLAS, Math.max(glCanvas.width, w))
      glCanvas.height = Math.min(MAX_ATLAS, Math.max(glCanvas.height, h))
    }
    if (atlasX + w > glCanvas.width) {
      atlasX = 0
      atlasY += rowHeight
      rowHeight = 0
    }
    if (atlasY + h > glCanvas.height) flush()
    const at = { x: atlasX, y: atlasY }
    atlasX += w
    rowHeight = Math.max(rowHeight, h)
    return at
  }

  /** Copies every view drawn since the last flush onto its own canvas. */
  function flush() {
    for (const { view, x, y, w, h } of copies) {
      const ctx = view.canvas.getContext("2d")
      if (!ctx) continue
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(glCanvas, x, y, w, h, 0, 0, w, h)
      view.onFrame?.(view.canvas)
      if (!view.ready) {
        view.ready = true
        view.onReady?.()
      }
    }
    copies.length = 0
    atlasX = atlasY = rowHeight = 0
  }

  /* --------------------------- Frame scheduling --------------------------- */

  let frame = 0
  function schedule() {
    if (frame || lost) return
    frame = requestAnimationFrame(tick)
  }
  function tick() {
    frame = 0
    const now = performance.now()
    let moving = false
    let hasDirty = false
    for (const view of views) {
      if (view.dirty) hasDirty = true
      if (view.movingUntil > now) {
        view.pending = true
        moving = true
      }
    }
    const ordered =
      hasDirty && views.size > 1
        ? [...views].sort((a, b) => {
            if (a.host === b.host) return 0
            const pos = a.host.compareDocumentPosition(b.host)
            if (pos & Node.DOCUMENT_POSITION_DISCONNECTED) return 0
            if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1
            if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1
            return 0
          })
        : views
    for (const view of ordered) {
      // Glass its owner moves frame by frame is drawn by the owner (`render()`),
      // once ahead of time so the first press does not pay for warming up
      if (view.manual) {
        if (!view.ready && !view.live) draw(view)
        continue
      }
      if (view.dirty || view.pending || view.live) draw(view)
    }
    flush()
    if (moving) schedule()
    else {
      for (const view of views) {
        if (view.live && !view.manual) {
          schedule()
          break
        }
      }
    }
  }

  /**
   * An animation or transition on the glass or around it (an overlay sliding or
   * scaling in, a drawer following the finger) moves the glass without telling
   * anyone: it is drawn every frame for a while, and once more when it ends.
   */
  const onMotion = (event: Event) => {
    const target = event.target
    if (!(target instanceof Element) || isOwn(target)) return
    const ending = event.type.endsWith("end") || event.type.endsWith("cancel")
    const now = performance.now()
    let any = false
    for (const view of views) {
      if (!target.contains(view.host)) continue
      view.movingUntil = ending ? Math.max(view.movingUntil, now + 50) : now + ANIMATION_WINDOW
      view.pending = true
      any = true
    }
    if (any) schedule()
  }
  const MOTION_EVENTS = [
    "transitionrun",
    "transitionend",
    "transitioncancel",
    "animationstart",
    "animationend",
    "animationcancel",
  ]

  /* ------------------------------ Invalidation ---------------------------- */

  const resize = new ResizeObserver((entries) => {
    for (const entry of entries) {
      for (const view of views) {
        if (view.host === entry.target) view.pending = true
      }
    }
    schedule()
  })

  let lastScroll = -Infinity
  let settleTimer = 0
  /** Draws once more after the scroll has ended, for pictures it kept. */
  function settleLater() {
    if (settleTimer) return
    settleTimer = window.setTimeout(() => {
      settleTimer = 0
      if (performance.now() - lastScroll < SCROLL_SETTLE) {
        settleLater()
        return
      }
      for (const view of views) {
        if (view.dirty) view.pending = true
      }
      schedule()
    }, SCROLL_SETTLE)
  }
  let scrolling = false
  const onScroll = () => {
    lastScroll = performance.now()
    if (scrolling) return
    scrolling = true
    requestAnimationFrame(() => {
      scrolling = false
      // Pictures ride along; glass that moved is composed and drawn again
      for (const view of views) view.pending = true
      schedule()
    })
  }
  const invalidateAll = () => {
    for (const view of views) view.dirty = true
    for (const outer of outers.values()) outer.dirty = true
    schedule()
  }

  const isOwn = (node: Node) =>
    node instanceof Element && node.closest("[data-liquid-gl]") !== null

  const skipsAncestor = (view: ViewState, node: Element) => {
    for (let el: Element | null = node; el; el = el.parentElement) {
      if (view.skip(el)) return true
    }
    return false
  }

  /** `node` comes after `el` in the document and does not hold it: painted over it. */
  const follows = (el: Element, node: Element) =>
    (el.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 &&
    !node.contains(el)

  const meets = (r: DOMRect, picture: Picture, x: number, y: number) =>
    r.right + x > picture.left &&
    r.left + x < picture.left + picture.width &&
    r.bottom + y > picture.top &&
    r.top + y < picture.top + picture.height

  const mutations = new MutationObserver((records) => {
    // Each changed element, and whether only its inline style changed
    const targets = new Map<Element, boolean>()
    for (const record of records) {
      const node =
        record.target instanceof Element
          ? record.target
          : record.target.parentElement
      if (!node || isOwn(node)) continue
      const styleOnly = record.type === "attributes" && record.attributeName === "style"
      targets.set(node, (targets.get(node) ?? true) && styleOnly)
    }
    if (!targets.size) return
    const wx = window.scrollX
    const wy = window.scrollY
    let any = false
    for (const [node, styleOnly] of targets) {
      const gone = !node.isConnected
      const r = gone ? null : node.getBoundingClientRect()

      // Behind a scroller: changes outside its content. What comes after it in the
      // document (and does not hold it) is painted in front of it.
      for (const [scroller, outer] of outers) {
        if (outer.dirty || !outer.taken) continue
        if (node !== scroller && scroller.contains(node)) continue
        if (!gone && follows(scroller, node)) continue
        if (gone || node.contains(scroller) || (r && meets(r, outer, wx, wy))) {
          outer.dirty = true
          any = true
          for (const view of views) {
            if (view.scroller === scroller) view.pending = true
          }
        }
      }

      // What each glass's scroller (or the page) carries
      for (const view of views) {
        if (view.dirty || view.live || !view.inner.taken) continue
        if (view.host.contains(node) || skipsAncestor(view, node)) continue
        if (!gone && follows(view.host, node)) continue
        const scroller = view.scroller ?? null
        if (!gone && styleOnly && node.contains(view.host)) {
          // A script moving the glass (or an overlay around it): drawn where it is now
          view.pending = true
          any = true
          continue
        }
        if (gone || node.contains(view.host)) {
          view.dirty = true
          any = true
          continue
        }
        if (scroller && !scroller.contains(node)) continue
        const cx = wx + (scroller ? scroller.scrollLeft : 0)
        const cy = wy + (scroller ? scroller.scrollTop : 0)
        if (r && meets(r, view.inner, cx, cy)) {
          view.dirty = true
          any = true
        }
      }
    }
    if (any) schedule()
  })

  let listening = false
  const listen = (on: boolean) => {
    if (on === listening) return
    listening = on
    if (on) {
      addEventListener("scroll", onScroll, { capture: true, passive: true })
      for (const type of MOTION_EVENTS) document.addEventListener(type, onMotion, true)
      addEventListener("resize", invalidateAll)
      document.fonts?.addEventListener?.("loadingdone", invalidateAll)
      mutations.observe(document.documentElement, {
        subtree: true,
        childList: true,
        attributes: true,
        characterData: true,
      })
    } else {
      removeEventListener("scroll", onScroll, { capture: true })
      for (const type of MOTION_EVENTS) document.removeEventListener(type, onMotion, true)
      removeEventListener("resize", invalidateAll)
      document.fonts?.removeEventListener?.("loadingdone", invalidateAll)
      mutations.disconnect()
    }
  }

  glCanvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault()
    lost = true
  })
  glCanvas.addEventListener("webglcontextrestored", () => {
    // Textures are gone: every picture is taken again on the next frame
    lost = false
    for (const view of views) {
      view.inner.tex = null
      view.inner.taken = false
      view.base = view.body = view.rim = view.tmp = null
      view.baseKey = view.blurKey = view.frameKey = ""
      view.dirty = true
    }
    for (const outer of outers.values()) {
      outer.tex = null
      outer.taken = false
      outer.dirty = true
    }
    schedule()
  })

  return {
    register({ canvas, host, skip, optics, live = false, manual = false, onReady, onFrame }) {
      const view: ViewState = {
        canvas,
        host,
        skip,
        optics,
        live,
        manual,
        onReady,
        onFrame,
        ready: false,
        movingUntil: 0,
        lastSpot: "",
        driftUntil: 0,
        dirty: true,
        pending: true,
        scroller: undefined,
        inner: newPicture(),
        base: null,
        body: null,
        rim: null,
        tmp: null,
        baseKey: "",
        blurKey: "",
        frameKey: "",
        version: 0,
      }
      views.add(view)
      resize.observe(host)
      listen(true)
      schedule()
      return {
        setOptics(next) {
          view.optics = next
          view.version++
          view.pending = true
          schedule()
        },
        invalidate() {
          view.dirty = true
          schedule()
        },
        render() {
          draw(view)
          flush()
        },
        setLive(next) {
          if (view.live === next) return
          view.live = next
          if (next) schedule()
        },
        dispose() {
          views.delete(view)
          resize.unobserve(host)
          free(view)
          if (!views.size) listen(false)
        },
      }
    },
  }
}

function getEngine() {
  if (engine === undefined) engine = createEngine()
  return engine
}

/* -------------------------------------------------------------------------- */
/* React                                                                      */
/* -------------------------------------------------------------------------- */

export interface UseLiquidGlOptions {
  /** Draw with WebGL2 at all. */
  enabled: boolean
  /** Left out of the picture of the page (default: the host and its subtree). */
  skip?: (el: Element) => boolean
  /** The owner calls `render()` itself (glass it moves frame by frame). */
  manual?: boolean
  /** Called with the canvas after each frame (glass drawn into a detached canvas). */
  onFrame?: (canvas: HTMLCanvasElement) => void
}

/**
 * Mounts a WebGL2 glass view on `canvas`, covering `host` (the canvas's
 * positioned container). Returns the view (for `render()` / `setLive()`) and
 * whether its first frame has been drawn.
 */
export function useLiquidGl(
  canvas: HTMLCanvasElement | null,
  host: HTMLElement | null,
  optics: LiquidGlOptics | null,
  { enabled, skip, manual = false, onFrame }: UseLiquidGlOptions
) {
  const viewRef = React.useRef<LiquidGlView | null>(null)
  const [ready, setReady] = React.useState(false)
  const opticsRef = React.useRef(optics)
  opticsRef.current = optics
  const hasOptics = optics !== null
  const skipRef = React.useRef(skip)
  skipRef.current = skip
  const onFrameRef = React.useRef(onFrame)
  onFrameRef.current = onFrame

  React.useLayoutEffect(() => {
    const initial = opticsRef.current
    if (!enabled || !canvas || !host || !initial) return
    const engine = getEngine()
    if (!engine) return
    const view = engine.register({
      canvas,
      host,
      optics: initial,
      manual,
      skip: (el) =>
        el === canvas || (skipRef.current ? skipRef.current(el) : el === host),
      onReady: () => setReady(true),
      onFrame: (c) => onFrameRef.current?.(c),
    })
    viewRef.current = view
    return () => {
      view.dispose()
      viewRef.current = null
      setReady(false)
    }
  }, [canvas, enabled, host, manual, hasOptics])

  React.useEffect(() => {
    if (optics) viewRef.current?.setOptics(optics)
  }, [optics])

  return { view: viewRef, ready }
}

/**
 * A lens its owner moves frame by frame (the Switch / Slider thumb, the Tabs
 * droplet): put `ref` on the lens element (positioned, rounded) and render
 * `layer` inside it, then call `paint(peak, live)` from the owner's own frame
 * loop — `live` while the lens moves over a page that changes under it.
 * `active` is `false` where the lens is drawn by the SVG renderer instead.
 */
export function useLiquidGlLens(
  enabled: boolean,
  optics: LiquidGlOptics | null
) {
  const renderer = useLiquidRenderer()
  const active = enabled && renderer === "webgl" && optics !== null
  const [host, setHost] = React.useState<HTMLElement | null>(null)
  const [canvas, setCanvas] = React.useState<HTMLCanvasElement | null>(null)
  const { view } = useLiquidGl(canvas, host, active ? optics : null, {
    enabled: active,
    manual: true,
  })
  const opticsRef = React.useRef(optics)
  opticsRef.current = optics

  const paint = React.useCallback(
    (peak: number, live = true) => {
      const current = view.current
      const base = opticsRef.current
      if (!current || !base) return
      current.setLive(live)
      current.setOptics({ ...base, peak })
      current.render()
    },
    [view]
  )

  return {
    /** WebGL2 draws this lens (else the SVG lens or nothing). */
    active,
    renderer,
    ref: setHost,
    paint,
    /** The bent page, then the lens's own fill and rim repainted above it. */
    layer: active ? (
      <>
        <canvas
          ref={setCanvas}
          data-liquid-gl=""
          className="pointer-events-none absolute inset-0 size-full rounded-[inherit]"
        />
        <span
          data-liquid-gl=""
          className="pointer-events-none absolute inset-0 rounded-[inherit] [background:inherit] [box-shadow:inherit]"
        />
      </>
    ) : null,
  }
}
