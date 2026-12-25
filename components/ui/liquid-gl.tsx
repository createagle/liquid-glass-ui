"use client"

import * as React from "react"

import {
  contextOf,
  drawAttached,
  drawDom,
  isPinned,
  isScroller,
  paintsBefore,
  type SnapshotPart,
} from "@/components/ui/liquid-snapshot"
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
  if (webgl && getEngine()) return "webgl"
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
 * Glass cut to any outline (letters, see `liquid-outline`) instead of a rounded box. Both pictures
 * cover the host's box; a new object is a new shape.
 */
export interface LiquidGlOutline {
  /** The outline, opaque inside, in device px. */
  mask: HTMLCanvasElement
  /**
   * What the glass is like there, four numbers per point: how far it bends the page (`0..1`, to the
   * right and down, pointing out of the glass), how deep the point lies inside (CSS px), unused.
   */
  relief: Float32Array
  reliefWidth: number
  reliefHeight: number
  /** Opacity of the fill laid over the bent page, in the `color` of the host. */
  fillOpacity: number
  /** How deep most of its middle lies, CSS px: what lies less deep is its round edge. */
  thickness: number
  /** Width of the line of light along the edge, CSS px, and the strength of all its light (`0..1`). */
  rimWidth: number
  rimLight: number
}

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
  /** Softens the bent picture across the rim, deviation in px (not with `dispersion`). */
  rimSoftness?: number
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
  /** Cut to this outline: it bends by its own relief, and `radius`, `bezel` and `profile` do nothing. */
  outline?: LiquidGlOutline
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

/** How much further the very edge of a panel looks into the glass than its rounded rim does. */
const PANEL_DEPTH = 0.9
/**
 * The same rim on a thick panel: light that grazes the edge comes from deep inside, so a thin
 * line all around picks up the colours of what lies further in, and the bend behind it stays as
 * calm as that of a control. `1`: the pull of `LIQUID_RIM_PROFILE` plus `PANEL_DEPTH`.
 */
export const LIQUID_PANEL_PROFILE = LIQUID_RIM_PROFILE.map((bend, i) => {
  const edge = Math.max(0, 1 - i / 128 / 0.42)
  return (bend + PANEL_DEPTH * edge ** 3) / (1 + PANEL_DEPTH)
})
/** Pull at the very edge of a panel, as a multiple of that of its rounded rim. */
export const LIQUID_PANEL_PULL = 1 + PANEL_DEPTH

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
uniform float uRounding;
uniform float uTurn;
uniform float uCalm;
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
uniform vec2 uRows;
uniform float uPart;
uniform float uSoft;
uniform float uSpill;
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

// How deep a point lies under the glass's edge. The lines of equal depth have the glass's own
// corners at the edge and rounder ones further in (by k px per px of depth).
float rimDepth(vec2 p, vec2 halfSize, float r, float k) {
  vec2 e = halfSize - abs(p);
  float d = min(e.x, e.y);
  float m = 1.0 + k;
  if (max(e.x, e.y) >= r + m * d) return d;
  // On the round part of its line: |centre(d) - e| = r + k d, with centre(d) = r + m d
  vec2 q = e - r;
  float a = 2.0 * m * m - k * k;
  float b = m * (q.x + q.y) + r * k;
  float c = dot(q, q) - r * r;
  float root = sqrt(max(b * b - a * c, 0.0));
  return abs(a) > 0.1 ? (b + root) / a : c / (b - root);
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
  // CSS px of the glass, top-left origin (some of its rows, drawn into a part of a shared canvas)
  vec2 local = gl_FragCoord.xy - uOrigin;
  vec2 p = vec2(local.x, uRows.y - local.y) / uDpr + vec2(0.0, uRows.x);
  vec2 c = uSize * 0.5;
  vec2 hp = p - c;
  vec2 halfSize = c;
  if (uOpenBottom > 0.5) {
    // No bottom edge: the box runs on below the glass
    halfSize.y = uSize.y;
    hp.y = p.y - halfSize.y;
  }
  // Between the two ends of a glass its bend runs straight in from the sides
  float inner = halfSize.x - abs(hp.x);
  vec2 sides = vec2(hp.x < 0.0 ? -1.0 : 1.0, 0.0);
  vec2 sideBend = uBezel > 0.0 && inner <= uBezel ? sides * profileAt(inner / uBezel) : vec2(0.0);

  vec3 shape = uPart == 1.0 ? vec3(-inner, sides) : roundBox(hp, halfSize, uRadius);
  // (On a canvas that rides along with the page, the picture goes on past the edge)
  float aa = uSpill > 0.5 ? 1.0 : clamp(1.0 - shape.x * uDpr, 0.0, 1.0);
  if (aa <= 0.0) {
    outColor = vec4(0.0);
    return;
  }
  float depth = -shape.x;
  vec2 n = shape.yz;
  // The bend is as strong as the point is deep under the glass's own edge, corners included.
  // Its direction turns along rounder corners: around tight ones it would break at the diagonal.
  float bendDepth = uPart == 1.0 ? inner : rimDepth(hp, halfSize, uRadius, uRounding);
  float past = 0.0;
  if (uSpill > 0.5) {
    // Past the edge the bend is gone as soon as it is inside, but for that of the two sides. Those rows
    // show once the page has scrolled on: bent as at the edge, they would be another part of the page
    // than what is around them, and show as a ring.
    bendDepth = depth < 0.0 ? -depth : max(bendDepth, 0.0);
    past = smootherstep(max(-depth, 0.0) / (uBezel + 1.0));
  }
  vec2 bendWay = uPart == 1.0 ? sides : uTurn > uRadius ? roundBox(hp, halfSize, uTurn).yz : n;
  // Around a corner the rim is seen at a slant, wider than along the sides, and pulls both ways at
  // once: with all of the bend, what lies behind it would be drawn out into a drop.
  float strength = 1.0 - uCalm * 2.0 * abs(bendWay.x * bendWay.y);
  strength *= 1.0 - past;

  vec2 s = vec2(0.0);
  float bezelWeight = 0.0;
  s = sideBend * past;
  if (uBezel > 0.0 && bendDepth <= uBezel) {
    float u = clamp(bendDepth / uBezel, 0.0, 1.0);
    s += bendWay * strength * profileAt(u);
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
  if (uSoft > 0.0 && uBezel > 0.0 && bendDepth < uBezel + uSoft) {
    // The rim packs a lot of the page into a few px: softened across it, as frost over the bent
    // picture would (the frost under it is packed as well)
    bent = vec4(0.0);
    float total = 0.0;
    for (int i = -2; i <= 2; i++) {
      float across = max(float(i) * 0.9 * uSoft, -bendDepth);
      float weight = exp(-0.405 * float(i * i));
      float pull = profileAt(clamp((bendDepth + across) / uBezel, 0.0, 1.0));
      vec2 rest = s - bendWay * strength * profileAt(clamp(bendDepth / uBezel, 0.0, 1.0));
      vec2 way = clamp(rest + bendWay * strength * pull, -1.0, 1.0);
      bent += texture(uBody, snapUv(p - bendWay * across - 0.5 * uPeak * way * aa)) * weight;
      total += weight;
    }
    bent /= total;
  } else if (uDispersion > 0.0) {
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
  // At the ends only: solid where the bend differs from that of the sides, which another canvas shows
  if (uPart == 2.0) aa *= smoothstep(0.1, 0.9, distance(offset, -0.5 * uPeak * clamp(sideBend, -1.0, 1.0) * aa));
  outColor = color * aa;
}`

// The same for glass of any outline: how deep a point lies and which way its surface leans comes from
// pictures. Nothing can be laid over such glass in its shape, so its fill and its light are in here.
const OUTLINE = `#version 300 es
precision highp float;
uniform sampler2D uBody;
uniform sampler2D uMask;
uniform sampler2D uRelief;
uniform vec2 uSnapSize;
uniform vec4 uMap;
uniform vec2 uSize;
uniform float uDpr;
uniform float uPeak;
uniform float uSaturate;
uniform vec4 uFill;
uniform vec3 uRim;
uniform vec2 uLight;
uniform vec2 uOrigin;
uniform vec2 uRows;
out vec4 outColor;

vec3 saturateColor(vec3 c, float s) {
  return vec3(
    dot(c, vec3(0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s)),
    dot(c, vec3(0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s)),
    dot(c, vec3(0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s))
  );
}

vec4 through(vec2 q) {
  vec2 way = texture(uRelief, q / uSize).xy;
  return texture(uBody, ((q - 0.5 * uPeak * way) * uMap.xy + uMap.zw) / uSnapSize);
}

void main() {
  vec2 local = gl_FragCoord.xy - uOrigin;
  vec2 p = vec2(local.x, uRows.y - local.y) / uDpr + vec2(0.0, uRows.x);
  float inside = texture(uMask, p / uSize).a;
  if (inside <= 0.0) {
    outColor = vec4(0.0);
    return;
  }
  // The bend packs much of the page into a few px: four looks for each of them
  vec2 a = vec2(0.375, 0.125) / uDpr;
  vec2 b = vec2(-0.125, 0.375) / uDpr;
  vec4 color = 0.25 * (through(p + a) + through(p - a) + through(p + b) + through(p - b));
  if (uSaturate != 1.0) color.rgb = clamp(saturateColor(color.rgb, uSaturate), 0.0, color.a);
  color = uFill + color * (1.0 - uFill.a);

  // Light from the upper left: it dims the near slope it passes under and gathers on the far one.
  // Along the very edge a line of it, with an echo on the lower right and a trace all around.
  vec4 relief = texture(uRelief, p / uSize);
  float lean = length(relief.xy);
  float facing = lean > 0.001 ? dot(relief.xy / lean, uLight) * smoothstep(0.0, 0.05, lean) : 0.0;
  float rise = 1.0 - clamp(relief.z / uRim.z, 0.0, 1.0);
  float shade = uRim.y * 0.2 * max(facing, 0.0) * rise;
  color.rgb *= 1.0 - shade;
  float glow = uRim.y * 0.42 * max(-facing, 0.0) * rise * rise;
  float edge = 1.0 - smoothstep(0.3, 1.0, relief.z / uRim.x);
  float line = uRim.y * edge * (0.2 + (facing > 0.0 ? 0.8 : 0.55) * facing * facing);
  float light = max(glow, line);
  color = vec4(light) + color * (1.0 - light);
  outColor = color * inside;
}`

/* -------------------------------------------------------------------------- */
/* Engine                                                                     */
/* -------------------------------------------------------------------------- */

// Lays one picture of what is behind a glass over those already there (blended by
// the caller), cut to the box it shows in.
const LAYER = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec4 uMap;
uniform vec2 uTexSize;
uniform vec4 uClip;
uniform float uClipRadius;
uniform float uExtend;
out vec4 outColor;

void main() {
  vec2 p = gl_FragCoord.xy;
  vec2 q = p * uMap.xy + uMap.zw;
  // A picture that fills its surroundings goes on past its edge (glass drawn before it scrolls in)
  if (uExtend > 0.5) q = clamp(q, vec2(0.5), uTexSize - 0.5);
  else if (q.x < 0.0 || q.y < 0.0 || q.x > uTexSize.x || q.y > uTexSize.y) discard;
  vec2 half_ = (uClip.zw - uClip.xy) * 0.5;
  vec2 d = abs(p - uClip.xy - half_) - half_ + uClipRadius;
  float cut = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - uClipRadius;
  if (cut > 0.0) discard;
  outColor = texture(uTex, q / uTexSize);
}`

/** How much rounder the corners of the bending rim get towards the inside, px per px of depth. */
const RIM_ROUNDING = 0.5
/** Corner radius the direction of the bend turns along, in widths of the bending rim. */
const RIM_TURN = 1.6
/** How much of the bend is taken back on the diagonal of a corner (not at the round end of a capsule). */
const CORNER_CALM = 0.5
/** Device px per CSS px for pictures and glass canvases (capped for cost). */
const MAX_DPR = 2
/** Glass that blurs the page by this much shows no more of it than a picture with 1 px per CSS px has, CSS px. */
const SOFT_BLUR = 1.5
/**
 * Widest deviation a blur is worked out with, px of its picture: a wider one is drawn on a coarser
 * picture, down to `COARSEST` px per CSS px. It looks the same, costs less, and stays within the
 * reach of the shader (21 px) on dense screens.
 */
const WIDE_BLUR = 8
const COARSEST = 0.5
/** Largest picture side, device px. */
const MAX_SNAPSHOT = 4096
/** Room the picture behind a scroller keeps around its box, CSS px. */
const OUTER_ROOM = 96
/** Room a picture keeps around glass that is moving (an overlay animating in), CSS px. */
const MOVING_ROOM = 48
/**
 * Room a picture keeps along the scroll for what passes under the glass (the page under a
 * sticky or fixed bar, a list under a floating button), CSS px: it is taken again only every
 * this far.
 */
const DRIFT_ROOM = 360
/** Frames of a scroll that has to last for, and the most it is for a fast one, CSS px. */
const DRIFT_FRAMES = 8
const DRIFT_MOST = 900
/** The part of it behind the glass, where the scroll comes from. */
const DRIFT_BEHIND = 1 / 6
/** Most pictures put together for one glass; what is left is painted on the last one. */
const MAX_LAYERS = 6
/** How long glass is redrawn every frame after an animation or transition around it starts, ms. */
const ANIMATION_WINDOW = 700
/** The largest canvas that is kept for glass smaller than it (device px, WebKit). */
const ROOMY_CANVAS = 1 << 20
/** Shortest time between two pictures of something that keeps moving behind the glass, ms. */
const ALIVE_PACE = 12
/** The same where the glass is read back from the GPU (a text field), which waits for it to finish. */
const ALIVE_READ_PACE = 50
/** Part of the time all such pictures of the page may take together. */
const ALIVE_SHARE = 0.35
/** Most of that time saved up for one frame, and most that may be overdrawn, ms. */
const ALIVE_CREDIT = 6
const ALIVE_DEBT = 80
/** A frame that comes later than this after the last one was held up, ms. */
const LATE_FRAME = 21
/** How long after the last scroll event a stale picture is kept, ms. */
const SCROLL_SETTLE = 160
/** How long the boxes around the glass have to keep their size before a stale picture is taken again, ms. */
const LAYOUT_SETTLE = 120
/** While they keep changing (an accordion opening), it is taken again only this often, ms. */
const LAYOUT_PACE = 400
/** Glass this far outside the viewport still follows a scroll every frame, CSS px. */
const FOLLOW_ROOM = 64
/**
 * Glass this far outside the viewport (in viewport heights) gets its first frame ahead of time,
 * so it never scrolls in as plain frost and then changes into a lens.
 */
const AHEAD = 1.5
/** Time a frame may spend on glass that is not on screen yet, ms. */
const AHEAD_BUDGET = 5
/** Rows of tall glass drawn on one canvas, CSS px. */
const STRIP = 1024
/** Glass with at least this much room between its bending ends has its still backdrop held in place, CSS px. */
const HOLD_MIDDLE = 48
/** Room a still backdrop keeps above and below glass shorter than the screen, CSS px. */
const HOLD_ROOM = 200
/** Scrolls no longer wait for the glass once it is drawn later than this into a frame, ms. */
const PACE_LIMIT = 14
/** How long the page then scrolls freely before that is tried again, ms. */
const PACE_RETRY = 10_000
/** Frames a scroll is ahead of what was drawn for it, where the browser does not wait for the page (iOS). */
const LEAD = 2
/** A scroll counts as going on until this long after it last moved, ms. */
const LEAD_HOLD = 40
/** Pictures that usually take longer than this cannot be taken while the page scrolls under the glass, ms. */
const SLOW_TAKE = 12
/** The same for a lens that is only a rim: late for some frames, it is hardly seen. */
const SLOW_RIM = 45
/** Rows of the page whose letters are painted ahead at once, how far up and down, and how long after a scroll, CSS px and ms. */
const WARM_ROWS = 240
const WARM_FAR = 9000
const WARM_REST = 500
/** The part of the time that may take. */
const WARM_SHARE = 0.15
/** Pinned glass gets its next picture when the last one is used up in this time, this long after any other picture, ms. */
const SOON = 64
const SOON_PACE = 12
/** Images that come while the page scrolls under it are put into a new one at most this often, ms. */
const LACK_PACE = 120
/** How long after a scroll it gets one with new room for the next, one glass after the other, ms, and what is too little, CSS px. */
const TIDY_REST = 260
const TIDY_PACE = 50
const TIDY_ROOM = 240
/** Glass the page scrolls under turns to frost when its picture will not last this much longer, ms. */
const FROST_AHEAD = 200
/** A frame this late means this thread was held up: scrolls may have gone by that it has not heard of, ms. */
const STALL = 60
/** The lens does not wait longer than this for the thread to calm down, ms. */
const CALM_LIMIT = 1200
/** How long the lens takes to fade out over frost, and back in, ms. */
const LENS_OUT = 100
const LENS_IN = 240
/**
 * How far the page may scroll from where a pinned lens was drawn for until it is gone (CSS px), and
 * the part of it before it starts to go.
 */
const LENS_REACH = 56
const LENS_SAFE = 1 / 2
/**
 * Rows of the page a riding lens has past the two ends of the glass, together (see `railOf`), CSS px:
 * more where they are short. The part of them on the side the page comes from, and the part of all
 * that has to go by before it starts to fade.
 */
const SPILL = 320
const SPILL_NARROW = 640
const NARROW = 120
const SPILL_AHEAD = 4 / 5
const SPILL_EDGE = 1 / 10
/** What is left of them on the other side when the page stops at once, CSS px. */
const SPILL_LEAST = 24
/**
 * The bend of a riding lens is taken back where it comes too late: from this far off its place until it
 * is gone, CSS px, and by how much of it at most in a frame, on the way out and back in.
 */
const MISS_LEAST = 3
const MISS_MOST = 14
const BEND_OUT = 1 / 2
const BEND_IN = 1 / 12
/** How far its rail goes: further than any page scrolls, CSS px. */
const RIDE = 1e5
/** How far (px) past its ends the page has to be for a riding lens to give way to the frost. */
const SPRING = 3
/** The shared canvas grows once it was too small for this many frames in a row (iOS). */
const CROWDED = 8
/** The rim of a lens ends where its bend is down to this, and is solid where it is above that, CSS px. */
const RIM_GONE = 0.3
const RIM_FULL = 2.5
/** Most GPU memory kept for the next frame's blurs, bytes. */
const POOL_LIMIT = 48e6

interface Target {
  tex: WebGLTexture
  fbo: WebGLFramebuffer
  w: number
  h: number
}

interface Box {
  left: number
  top: number
  width: number
  height: number
}

/** A painted part of the page, uploaded to the GPU. */
interface Picture extends Box {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D | null
  tex: WebGLTexture | null
  /** Device px per CSS px. `left`, `top`: in the coordinates of what it moves with. */
  dpr: number
  /** Counts up with every picture taken, over all pictures. */
  version: number
  /** Painted in main memory, not on the GPU (see `contextOf`). */
  inMemory: boolean
}

/**
 * What a picture moves with: the content of a scroller, a box pinned to the viewport or its
 * scroller, the viewport (`attached`), or, without an element, the page.
 */
interface Frame {
  element: Element | null
  kind: SnapshotPart["kind"]
}

/** One picture of what lies behind something, and how it is laid over those under it. */
interface Layer {
  frame: Frame
  picture: Picture
  /** Blur of what lies under it (a frosted bar), CSS px. */
  veil: number
  /** Corner radius of the scroller that cuts it. */
  radius: number
  /** Fixed to the viewport: no scroller cuts it. */
  fixed: boolean
}

/**
 * Everything painted behind `target` within the content it scrolls with: one picture for each
 * thing that moves by itself when the page scrolls, so that a scroll only shifts them.
 * `target` is a piece of glass, or a scroller with glass inside (then shared by that glass).
 */
interface Backing {
  target: Element
  paintTarget: "box" | "background" | undefined
  /** Nearest scroller around the target (`null`: the page). */
  scroller: Element | null
  /** The outermost box around the target that is pinned within that scroller. */
  pin: Element | null
  /** Does that scroller scroll now? */
  scrolls: boolean
  /** Does it scroll up and down, and would a sticky box inside the target hold on to it? */
  holds: boolean
  /** Plain colour of the page itself, under everything (premultiplied). */
  ground: number[] | null
  /** What was painted, and how far it reaches in the coordinates it moves with. */
  areas: (Box & { frame: Frame })[]
  layers: Layer[]
  /** Its own pictures, kept for the next time. */
  pictures: Picture[]
  /** Scrollers (`null`: the page) that move things in one of its pictures against each other. */
  mixed: Set<Element | null>
  taken: boolean
  takenAt: number
  /** Device px per CSS px its own pictures were asked to have. */
  dpr: number
  dirty: boolean
  /** Taken again even while the page scrolls: the scroll is what made it stale. */
  urgent: boolean
  /** An image has come that it lacks, under pinned glass: it does not wait for the scroll to end (iOS). */
  lacks: boolean
  /** Something in it is moving: a running animation, a playing video. */
  alive: boolean
  /** It is its turn to follow that in this frame. */
  turn: boolean
  videos: HTMLVideoElement[]
  /** Images its pictures do not have (yet). */
  gaps: HTMLImageElement[]
  /** It shows what is on the GPU (the lens of other glass, a video). */
  onGpu: boolean
  /** How long it took (the quicker of the last two), and how long it then took to read its glass back from the GPU, ms. */
  usual: number
  cost: number
  readCost: number
  /** Glass using it. */
  users: number
}

/** A pinned box or a background attached to the viewport, behind the glass that scrolls over it. */
interface Pinned {
  frame: Frame & { element: Element }
  picture: Picture
  mixed: Set<Element | null>
  taken: boolean
  takenAt: number
  dirty: boolean
  alive: boolean
  onGpu: boolean
}

/** A canvas of a glass: all of it, or some rows where it is tall. */
interface Strip {
  canvas: HTMLCanvasElement
  /** First row and number of rows, CSS px of the glass. */
  top: number
  rows: number
  /** What it shows now. */
  key: string
  /** Of a riding canvas: what cuts it to the rows it may show, and the fill of the glass above it (see `place`). */
  clip?: HTMLElement
  fill?: HTMLElement
  /** While the canvas is larger than the glass (see `roomFor`): the inline styles it had before. */
  own?: { width: string; height: string; right: string }
}

/**
 * The part of a backdrop that stays in place while the glass scrolls over it (a wallpaper behind a
 * scroller), on a canvas that stays in place too: `position: sticky` inside the glass, which cuts
 * it to its shape. The browser scrolls both by itself, a frame or more before any script can draw
 * the glass anew, so what stands still on the page never flickers inside the glass. It has the
 * bend of the two sides, which is the same on every row; only the ends are drawn again.
 */
interface Still extends Strip {
  /** Reaches a screenful past the glass on both ends, so the canvas inside can stay put. */
  rail: HTMLElement
  /** Correction of its sticky offset (padding of the scroller, a moved host), CSS px. */
  shift: number
}

/** One picture behind a glass, and where it lies. */
interface Item {
  layer: Layer
  /** Takes viewport coordinates to those of the picture, CSS px. */
  x: number
  y: number
  clip: Box | null
  /** The picture goes on past its edge. */
  extend: boolean
  /** How far it, and what clips it, still moves until the frame is shown. */
  lead: Step
  clipLead: Step
}

/** A distance on the screen, CSS px. */
type Step = [x: number, y: number]
const REST: Step = [0, 0]

/** Pictures put together and seen through the lens of a glass. */
interface Pass {
  items: Item[]
  /** Plain colour under them. */
  ground: number[] | null
  /** What the lens reads (viewport). */
  box: Box
  /** Top left corner of the glass (viewport). */
  left: number
  top: number
  /** `0`: the whole bend, `1`: that of the two sides, `2`: only where the ends differ from that. */
  part: 0 | 1 | 2
  /** How strong the bend is (default 1). */
  bend?: number
}

/** How a glass lies on the page, and where it bends. */
interface Shape {
  w: number
  h: number
  scaleX: number
  scaleY: number
  dpr: number
  radius: number
  bezel: number
  rounding: number
  turn: number
  calm: number
  /** From here on, seen from either end, the bend is that of the sides. */
  ends: number
}

interface ViewState {
  canvas: HTMLCanvasElement
  host: HTMLElement
  /** Holds all that makes up the lens, to fade it. */
  lens: HTMLElement | null
  /** Told when the frost of the host takes over from the lens, and when it is done. */
  onFrost?: (frosted: boolean) => void
  /** When something last scrolled under the glass. */
  slidAt: number
  /** The browser's own frost stands in for the lens (see `outruns`). */
  frosted: boolean
  /** The lens on its way out or in. */
  fade: Animation | null
  /** Takes the lens away as the page scrolls on from where it was drawn for (see `tether`). */
  tether: { animation: Animation; at: number; from: number; to: number; rides: boolean } | null
  /** Takes the canvases of a riding lens along with the page (see `railOf`), and how far that scrolled when it was set up. */
  rail: HTMLElement | null
  course: number
  /** Of its two canvases, the one that shows, and how far the page may scroll up and down until its rows run out. */
  front: Strip | null
  spare: [up: number, down: number]
  /** The scroll offset it was drawn for, and how much of its bend it has. */
  aim: number
  bend: number
  /** Where the glass was on the screen for which scroll offset, and whether it stays there as the page scrolls. */
  place: { top: number; at: number; tall: number; stays: boolean } | null
  /** The lens is cut to its rim, like this (see `cutToRim`). */
  rim: string | null
  /**
   * It has been cut to its rim, where the lenses of other glass are left out of its picture. They
   * stay out while it moves and is whole again: reading them back from the GPU would hold it up.
   */
  wasCut: boolean
  /** Something around the glass takes it along until then (an overlay opening or closing). */
  carriedUntil: number
  /** Pinned glass that is invisible for now (a bar that turns to glass once the page scrolls). */
  unseen: boolean
  born: number
  /** Glass in the page with its own layer, not a field or a moving lens: it may use canvases of its own. */
  panel: boolean
  optics: LiquidGlOptics
  /** Most px its canvases have per CSS px. */
  maxDpr: number
  live: boolean
  manual: boolean
  onReady?: () => void
  /** Called with the view's canvas after each frame is copied onto it: glass that is read back from the GPU. */
  onFrame?: (canvas: HTMLCanvasElement) => void
  ready: boolean
  /** Redrawn every frame until then (an animation or transition around it). */
  movingUntil: number
  /** Where the glass last was in its content's coordinates, and until when it counts as drifting. */
  lastSpot: [x: number, y: number] | null
  movedAt: number
  driftUntil: number
  /** Something about the drawing may have changed (optics, size, position). */
  pending: boolean
  /** How far off screen it was, and how far things had scrolled by then: until they scroll that far, it stays away. */
  away: { far: number; at: number } | null
  backing: Backing
  /** The outline it is cut to, on the GPU. */
  cut: { outline: LiquidGlOutline; mask: WebGLTexture; relief: WebGLTexture } | null
  strips: Map<string, Strip>
  still: Still | null
  /** It scrolls over something that stays in place: every scroll offset shows it differently. */
  follows: boolean
  /** Drawn for where a scroll was going: looked at again in the next frame, in case it went elsewhere. */
  leads: boolean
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
    /** The glass: its box is what the lens covers. */
    host: HTMLElement
    /** The element whose backdrop it shows, with its own background (default: what is behind `host`). */
    surface?: Element | null
    lens?: HTMLElement | null
    onFrost?: (frosted: boolean) => void
    optics: LiquidGlOptics
    maxDpr?: number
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
  version: 0,
  inMemory: false,
})

const newBacking = (target: Element, paintTarget: Backing["paintTarget"]): Backing => ({
  target,
  paintTarget,
  scroller: null,
  pin: null,
  scrolls: false,
  holds: false,
  ground: null,
  areas: [],
  layers: [],
  pictures: [],
  mixed: new Set(),
  taken: false,
  takenAt: 0,
  dpr: 0,
  dirty: true,
  urgent: false,
  lacks: false,
  alive: false,
  turn: false,
  videos: [],
  gaps: [],
  onGpu: false,
  usual: 0,
  cost: 0,
  readCost: 0,
  users: 0,
})

const PAGE: Frame = { element: null, kind: "content" }

/** Layout boxes sit on 1/64 px: rounded to that, a box keeps its place whatever the scroll offset. */
const snap = (v: number) => Math.round(v * 64) / 64

const grow = (box: Box, x: number, y = x): Box => ({
  left: box.left - x,
  top: box.top - y,
  width: box.width + x * 2,
  height: box.height + y * 2,
})

/** The part two boxes share (no size: none). */
const cut = (a: Box, b: Box): Box => {
  const left = Math.max(a.left, b.left)
  const top = Math.max(a.top, b.top)
  return {
    left,
    top,
    width: Math.max(0, Math.min(a.left + a.width, b.left + b.width) - left),
    height: Math.max(0, Math.min(a.top + a.height, b.top + b.height) - top),
  }
}

const isFlat = (box: Box) => box.width <= 0 || box.height <= 0

/** Does `area` hold all of `box`, moved by `x`, `y` into its coordinates? */
const holds = (area: Box, box: Box, x: number, y: number) =>
  isFlat(box) ||
  (box.left + x >= area.left - 0.5 &&
    box.top + y >= area.top - 0.5 &&
    box.left + box.width + x <= area.left + area.width + 0.5 &&
    box.top + box.height + y <= area.top + area.height + 0.5)

const toRegion = (box: Box) => ({
  left: box.left,
  top: box.top,
  right: box.left + box.width,
  bottom: box.top + box.height,
})

/**
 * What a box scrolls with, the outermost box around it pinned in there, and whether a sticky box
 * inside it would hold on to that scroller: one that hides its overflow on the way would keep it
 * (`overflow: clip` does not).
 */
interface Home {
  scroller: Element | null
  pin: Element | null
  sticks: boolean
}
const PAGE_HOME: Home = { scroller: null, pin: null, sticks: true }

/** The home of `target`; `known`: those of what is directly inside the boxes around it. */
function homeOf(target: Element, known: Map<Element, Home>): Home {
  const within = (el: Element | null): Home => {
    if (!el || el === document.body || el === document.documentElement) return PAGE_HOME
    let home = known.get(el)
    if (!home) {
      const style = getComputedStyle(el)
      home = isScroller(style) ? { scroller: el, pin: null, sticks: true } : of(el, style)
      known.set(el, home)
    }
    return home
  }
  const of = (el: Element, style: CSSStyleDeclaration): Home => {
    if (style.position === "fixed") return { scroller: null, pin: el, sticks: false }
    const { scroller, pin, sticks } = within(el.parentElement)
    return {
      scroller,
      pin: pin ?? (isPinned(style) ? el : null),
      sticks: sticks && !/hidden|auto|scroll|overlay/.test(style.overflow),
    }
  }
  return of(target, getComputedStyle(target))
}

/** Can it scroll now, sideways and up and down? (`null`: the page, unless an overlay has locked it.) */
function scrollsNow(scroller: Element | null): [x: boolean, y: boolean] {
  const root = document.documentElement
  const el = scroller ?? document.scrollingElement ?? root
  const style = getComputedStyle(scroller ?? root)
  const body = scroller ? null : getComputedStyle(document.body)
  const can = (own: string, inner: string | undefined) =>
    scroller ? /auto|scroll|overlay/.test(own) : !/hidden|clip/.test(own === "visible" ? (inner ?? "") : own)
  return [
    el.scrollWidth > el.clientWidth + 1 && can(style.overflowX, body?.overflowX),
    el.scrollHeight > el.clientHeight + 1 && can(style.overflowY, body?.overflowY),
  ]
}

const colours = new Map<string, number[]>()
let swatch: CanvasRenderingContext2D | null | undefined
/** A CSS colour as premultiplied `0..1` channels. */
function channelsOf(color: string) {
  let value = colours.get(color)
  if (!value) {
    if (swatch === undefined) {
      const canvas = document.createElement("canvas")
      canvas.width = canvas.height = 1
      swatch = canvas.getContext("2d", { willReadFrequently: true })
    }
    if (!swatch) return [0, 0, 0, 0]
    swatch.clearRect(0, 0, 1, 1)
    swatch.fillStyle = "transparent"
    swatch.fillStyle = color
    swatch.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = swatch.getImageData(0, 0, 1, 1).data
    value = [(r * a) / 65025, (g * a) / 65025, (b * a) / 65025, a / 255]
    if (colours.size > 100) colours.clear()
    colours.set(color, value)
  }
  return value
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
  const uniforms = (program: WebGLProgram, names: string[]) =>
    Object.fromEntries(
      names.map((name) => [name, gl.getUniformLocation(program, name)])
    ) as Record<string, WebGLUniformLocation | null>

  /** Readies the GPU: at the start, and when it comes back after it was lost. */
  const prepare = () => {
    const layerProgram = link(LAYER)
    const blurProgram = link(BLUR)
    const lensProgram = link(LENS)
    if (!layerProgram || !blurProgram || !lensProgram) return null
    // One triangle covering the viewport
    gl.bindVertexArray(gl.createVertexArray())
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.disable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    return {
      layerProgram,
      layerU: uniforms(layerProgram, [
        "uTex",
        "uMap",
        "uTexSize",
        "uClip",
        "uClipRadius",
        "uExtend",
      ]),
      blurProgram,
      blurU: uniforms(blurProgram, ["uTex", "uStep", "uSigma"]),
      lensProgram,
      lensU: uniforms(lensProgram, [
        "uBody",
        "uRim",
        "uSnapSize",
        "uMap",
        "uSize",
        "uDpr",
        "uRadius",
        "uBezel",
        "uRounding",
        "uTurn",
        "uCalm",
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
        "uRows",
        "uPart",
        "uSoft",
        "uSpill",
      ]),
    }
  }
  const prepared = prepare()
  if (!prepared) return null
  let gpu = prepared
  /** The program for glass cut to an outline, made when there is some. */
  let outlines: { program: WebGLProgram; u: Record<string, WebGLUniformLocation | null> } | null = null
  const outlineProgram = () => {
    if (outlines) return outlines
    const program = link(OUTLINE)
    if (!program) return null
    const names = OUTLINE.matchAll(/uniform \w+ (\w+);/g)
    return (outlines = { program, u: uniforms(program, [...names].map(([, name]) => name)) })
  }

  const isWebKit = navigator.vendor.startsWith("Apple")
  /** iOS scrolls on its own, whatever the page draws (see `leadOf`); elsewhere it can be made to wait (see `keepPace`). */
  const scrollsAhead = CSS.supports("-webkit-touch-callout", "none")

  let lost = false
  const views = new Set<ViewState>()
  /** What lies behind each scroller with glass inside. */
  const scrollers = new Map<Element, Backing>()
  /** Pinned boxes and attached backgrounds behind glass that scrolls over them. */
  const pinned = new Map<string | Element, Pinned>()

  const newTexture = () => {
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    return tex
  }

  const newTarget = (w: number, h: number): Target => {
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
  /** Targets no one uses right now, the most recently used last: glass that moves needs the same sizes every frame. */
  const pool: Target[] = []
  const borrow = (w: number, h: number): Target => {
    const at = pool.findLastIndex((t) => t.w === w && t.h === h)
    return at < 0 ? newTarget(w, h) : pool.splice(at, 1)[0]
  }
  const giveBack = (...targets: Target[]) => {
    for (const t of new Set(targets)) pool.push(t)
  }
  const trimPool = () => {
    let size = 0
    for (let i = pool.length - 1; i >= 0; i--) {
      size += pool[i].w * pool[i].h * 4
      if (size > POOL_LIMIT) {
        pool.splice(0, i + 1).forEach(dropTarget)
        return
      }
    }
  }

  const dropPicture = (picture: Picture) => {
    if (picture.tex) gl.deleteTexture(picture.tex)
    picture.tex = null
    picture.canvas.width = picture.canvas.height = 0
  }
  const dropBacking = (backing: Backing) => {
    backing.pictures.forEach(dropPicture)
    backing.pictures.length = 0
    backing.layers = []
    backing.areas = []
    backing.taken = false
  }

  const uncover = (view: ViewState) => {
    if (!view.cut) return
    gl.deleteTexture(view.cut.mask)
    gl.deleteTexture(view.cut.relief)
    view.cut = null
  }
  const free = (view: ViewState) => {
    letGo(view)
    uncover(view)
    for (const name of view.strips.keys()) dropStrip(view, name)
    dropBacking(view.backing)
    release(view.backing)
  }

  /* ------------------------------ Geometry ------------------------------- */

  // Read once for each frame drawn
  const boxes = new Map<Element, DOMRect>()
  const homes = new Map<Element, Home>()
  const scrolling = new Map<Element | null, [x: boolean, y: boolean]>()
  /** The pinned boxes around something, and which of them are painted over which glass (see `isOver`). */
  const pins = new Map<Element, Element[]>()
  const over = new Map<Element, Map<Element, boolean>>()
  /** Something may have moved since: everything is read again. */
  const forget = () => {
    boxes.clear()
    homes.clear()
    scrolling.clear()
    pins.clear()
    over.clear()
  }
  const movesNow = (scroller: Element | null) => {
    let value = scrolling.get(scroller)
    if (!value) scrolling.set(scroller, (value = scrollsNow(scroller)))
    return value
  }
  const boxOf = (element: Element) => {
    let rect = boxes.get(element)
    if (!rect) {
      rect = element.getBoundingClientRect()
      boxes.set(element, rect)
    }
    return rect
  }

  /** Takes viewport coordinates to those of what `frame` moves with. */
  const offsetOf = ({ element, kind }: Frame): [x: number, y: number] => {
    if (kind === "attached") return [0, 0]
    if (!element) return [window.scrollX, window.scrollY]
    const rect = boxOf(element)
    return kind === "pinned"
      ? [-rect.left, -rect.top]
      : [element.scrollLeft - rect.left, element.scrollTop - rect.top]
  }

  /** Where things lay on the screen when they last moved, and how far they go in a frame. */
  const courses = new Map<string, { x: number; y: number; at: number; step: Step; more: Step }>()
  /**
   * How far what `frame` moves with goes on moving until the frame drawn now is on the screen. iOS
   * scrolls the page by itself, some frames ahead of any script: glass is drawn there for where
   * the scroll is going, or the page inside it would trail behind and catch up at every stop.
   */
  const leadOf = (frame: Frame): Step => {
    const { element, kind } = frame
    if (!scrollsAhead || kind === "attached") return REST
    const now = performance.now()
    if (now - lastScroll > LEAD_HOLD) return REST
    const key = `${kind}:${element ? idOf(element) : 0}`
    const [ox, oy] = offsetOf(frame)
    const [x, y] = [-ox, -oy]
    const last = courses.get(key)
    if (!last) {
      if (courses.size > 200) courses.clear()
      courses.set(key, { x, y, at: now, step: REST, more: REST })
      return REST
    }
    const since = now - last.at
    const gone: Step = [x - last.x, y - last.y]
    const far = Math.max(Math.abs(gone[0]), Math.abs(gone[1]))
    if (far > 0.1) {
      // Out of rest, a short way is the first frame of a scroll, a long one a jump that ends there
      const starts = since > LEAD_HOLD * 2
      const frames = starts ? 1 : Math.max(1, Math.round((since * 60) / 1000))
      const step: Step = starts && far > 40 ? REST : [gone[0] / frames, gone[1] / frames]
      last.more = starts ? REST : [step[0] - last.step[0], step[1] - last.step[1]]
      last.step = step
      last.x = x
      last.y = y
      last.at = now
    } else if (since > LEAD_HOLD) last.step = last.more = REST
    const { step, more } = last
    // As far as at the speed of this frame, and on the way up or down of that speed (but not for
    // the unsteadiness of a finger)
    const go = (axis: 0 | 1) =>
      LEAD * (step[axis] + Math.sign(more[axis]) * Math.max(0, Math.abs(more[axis]) - 1))
    if (kind === "pinned") return [go(0), go(1)]
    // Not past the ends of what scrolls
    const el = element ?? document.scrollingElement ?? document.documentElement
    const within = (way: number, at: number, room: number) =>
      at < 0 || at > room ? 0 : -Math.max(-at, Math.min(room - at, -way))
    return [
      within(go(0), el.scrollLeft, el.scrollWidth - el.clientWidth),
      within(go(1), el.scrollTop, el.scrollHeight - el.clientHeight),
    ]
  }

  /** Where a scroller shows its content (viewport). */
  const portOf = (scroller: Element): Box => {
    const rect = boxOf(scroller)
    return {
      left: rect.left + scroller.clientLeft,
      top: rect.top + scroller.clientTop,
      width: scroller.clientWidth,
      height: scroller.clientHeight,
    }
  }

  const viewport = (): Box => ({
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  })

  /** What the scrollers around it leave visible of something inside `scroller`. */
  const windowOf = (scroller: Element | null): Box | null => {
    let shown: Box | null = null
    for (let s = scroller; s; s = scrollers.get(s)?.scroller ?? null) {
      shown = shown ? cut(shown, portOf(s)) : portOf(s)
    }
    return shown
  }

  /* ------------------------------- Pictures ------------------------------- */

  let pictureCount = 0
  let lastPicture = -Infinity

  /** Readies a picture for `box` (viewport) of what moves with `frame`; one unit of its canvas is 1 CSS px of the viewport. */
  const sheetFor = (picture: Picture, box: Box, frame: Frame, dpr: number, onGpu: boolean) => {
    const width = Math.max(1, box.width)
    const height = Math.max(1, box.height)
    const scale = Math.min(dpr, MAX_SNAPSHOT / Math.max(width, height))
    const cw = Math.max(1, Math.round(width * scale))
    const ch = Math.max(1, Math.round(height * scale))
    const inMemory = isWebKit && !onGpu
    if (picture.ctx && picture.inMemory !== inMemory) {
      picture.canvas.width = picture.canvas.height = 0
      picture.canvas = document.createElement("canvas")
      picture.ctx = null
    }
    const { canvas } = picture
    const ctx = (picture.ctx ??= contextOf(canvas, inMemory))
    if (!ctx) throw new Error("no 2d canvas")
    picture.inMemory = inMemory
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw
      canvas.height = ch
    } else if (ctx.reset) ctx.reset()
    else canvas.width = cw
    ctx.setTransform(
      cw / width,
      0,
      0,
      ch / height,
      (-box.left * cw) / width,
      (-box.top * ch) / height
    )
    const [x, y] = offsetOf(frame)
    picture.left = box.left + x
    picture.top = box.top + y
    picture.width = width
    picture.height = height
    picture.dpr = cw / width
    picture.version = ++pictureCount
    return ctx
  }

  const upload = (picture: Picture) => {
    picture.tex ??= newTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, picture.tex)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    const { canvas, ctx, inMemory } = picture
    // WebKit takes two to three times as long to turn a canvas on the GPU into a texture as its pixels read from there
    if (isWebKit && ctx && !inMemory) {
      const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data)
    } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas)
  }

  /** The picture of a pinned box (or attached background) itself, shared by all glass over it. */
  const pinnedOf = (element: Element, kind: "pinned" | "attached") => {
    const key = kind === "pinned" ? element : `attached:${idOf(element)}`
    let pin = pinned.get(key)
    if (!pin) {
      pin = {
        frame: { element, kind },
        picture: newPicture(),
        mixed: new Set(),
        taken: false,
        takenAt: 0,
        dirty: true,
        alive: false,
        onGpu: false,
      }
      pinned.set(key, pin)
    }
    return pin
  }
  const ids = new WeakMap<Element, number>()
  let idCount = 0
  const idOf = (element: Element) => {
    let id = ids.get(element)
    if (!id) ids.set(element, (id = ++idCount))
    return id
  }

  /** Is the box painted where it shows now? Else takes a picture of it. */
  const ensurePinned = (pin: Pinned, dpr: number) => {
    const { element, kind } = pin.frame
    const seen = kind === "attached" ? viewport() : cut(boxOf(element), grow(viewport(), FOLLOW_ROOM))
    const [x, y] = offsetOf(pin.frame)
    const now = performance.now()
    const due = pin.dirty || (pin.alive && now - pin.takenAt >= ALIVE_PACE)
    if (pin.taken && !due && holds(pin.picture, seen, x, y)) return
    const area = kind === "attached" ? viewport() : cut(boxOf(element), grow(viewport(), OUTER_ROOM))
    pin.mixed.clear()
    try {
      const ctx = sheetFor(pin.picture, area, pin.frame, dpr, pin.onGpu)
      pin.onGpu = false
      const onStale = () => {
        pin.dirty = true
        for (const view of views) view.pending = true
        schedule()
      }
      if (kind === "attached") drawAttached(ctx, element, onStale)
      else {
        drawDom(element, {
          region: toRegion(area),
          open: () => ctx,
          split: (part) => {
            if (part.kind === "content") pin.mixed.add(part.element)
            return null
          },
          onVideo: () => (pin.onGpu = true),
          onGlass: () => (pin.onGpu = true),
          onStale,
        })
      }
    } catch (error) {
      console.warn("[liquid-gl] snapshot failed", error)
    }
    upload(pin.picture)
    pin.taken = true
    pin.takenAt = now
    pin.dirty = false
  }

  /**
   * Is this the lens of glass next to `backing.target`, that no scroll brings any nearer? It shows in
   * the last few px of the bend, if at all, and is pictured as its plain fill there: it has a canvas
   * that stays in place as the page scrolls (see `hold`), and every scroll would take a new picture of
   * it, for every card on the page.
   */
  const isBeside = (backing: Backing, lens: Element) => {
    if (backing.pin) return false
    for (const { host, backing: other } of views) {
      if (!host.contains(lens)) continue
      return !other.pin && other.scroller === backing.scroller && isFlat(cut(boxOf(host), boxOf(backing.target)))
    }
    return false
  }

  /**
   * Pictures everything behind `backing.target` that shows in `box` (viewport). `room`: how much
   * more of it the target may come to lie over without a scroll; `whole`: on a single picture;
   * `plain`: without the lenses of other glass.
   */
  const take = (backing: Backing, box: Box, room: number, dpr: number, whole: boolean, plain = false) => {
    // Text fields already drawn in this frame that show in the picture need their new image (for
    // other glass see `onGlass`)
    if (copies.some(({ view }) => view.onFrame && !isFlat(cut(boxOf(view.host), grow(box, DRIFT_ROOM))))) flush()
    const began = performance.now()
    settle(backing)
    const { target, scroller } = backing
    const home: Frame = { element: scroller, kind: "content" }
    const homeScrolls = movesNow(scroller)
    const pageScrolls = scroller ? movesNow(null) : homeScrolls
    const along = (box: Box, scroller: Element | null, [x, y]: [boolean, boolean]): Box => {
      const run = began - lastScroll < LEAD_HOLD * 2 ? runs.get(scroller ?? document) : undefined
      const room = (scrolls: boolean, pace = 0): [before: number, after: number] => {
        if (!scrolls) return [0, 0]
        const far = Math.min(DRIFT_MOST, Math.abs(pace) * 16 * DRIFT_FRAMES)
        // (What moves by itself is pictured again long before a scroll gets any further)
        const ahead = backing.alive ? Math.min(DRIFT_ROOM, MOVING_ROOM + far) : Math.max(DRIFT_ROOM, far)
        const behind = ahead * DRIFT_BEHIND
        return pace > 0.05 ? [behind, ahead] : pace < -0.05 ? [ahead, behind] : [ahead, ahead]
      }
      const [left, right] = room(x, run?.x)
      const [top, bottom] = room(y, run?.y)
      return { left: box.left - left, top: box.top - top, width: box.width + left + right, height: box.height + top + bottom }
    }

    const areas: Backing["areas"] = []
    const layers: Layer[] = []
    const add = (frame: Frame, area: Box) => {
      const [x, y] = offsetOf(frame)
      areas.push({ frame, ...area, left: area.left + x, top: area.top + y })
      return area
    }
    const near = grow(box, room)
    // Glass that stays in place while its scroller moves needs more of what passes under it
    // (not over something that moves, unless it scrolls: that is pictured again in no time)
    const still = backing.alive && began - lastScroll > SCROLL_SETTLE
    const around = !whole && backing.pin && !still ? along(near, scroller, homeScrolls) : near
    const parts = new Map<SnapshotPart, Box>()
    // (The first time, other glass around there is taken to be behind it)
    const onGpu = backing.taken
      ? backing.onGpu
      : !plain &&
        [...views].some(
          (v) =>
            v.ready && !v.onFrame && v.backing !== backing && !isFlat(cut(boxOf(v.host), near)) && !isBeside(backing, v.canvas)
        )
    backing.onGpu = false
    let used = 0
    let ground: number[] | null = null
    backing.mixed.clear()
    backing.videos.length = 0
    backing.gaps.length = 0
    add(home, around)
    try {
      drawDom(scroller ?? document.documentElement, {
        target,
        paintTarget: backing.paintTarget,
        paintRoot: !scroller,
        region: toRegion(around),
        open: (part) => {
          const picture = (backing.pictures[used++] ??= newPicture())
          const frame = part ?? home
          layers.push(layerOf(frame, picture))
          return sheetFor(picture, (part && parts.get(part)) ?? around, frame, dpr, onGpu)
        },
        split: (part, holdsTarget) => {
          const { element, kind } = part
          // (The still canvas inside other glass is part of that glass)
          const full = whole || layers.length >= MAX_LAYERS || element.hasAttribute("data-liquid-gl")
          if (kind === "content") {
            const scrolls = movesNow(element)
            if (full || !(scrolls[0] || scrolls[1])) {
              backing.mixed.add(element)
              return null
            }
            // (Glass fixed to the viewport may sit inside a scroller it does not move with)
            const shown = cut(near, portOf(element))
            const area = add(part, along(isFlat(shown) ? near : shown, element, scrolls))
            parts.set(part, area)
            return toRegion(area)
          }
          // It moves against the content when the scroller it is pinned in, or the page, scrolls
          const moves = homeScrolls.includes(true) || pageScrolls.includes(true)
          const rect = kind === "attached" ? viewport() : boxOf(element)
          if (full || !moves || rect.width <= 0 || rect.height <= 0) {
            backing.mixed.add(scroller).add(null)
            return null
          }
          if (holdsTarget && kind === "pinned") {
            const area = add(part, near)
            parts.set(part, area)
            return toRegion(area)
          }
          // Only what a scroll can bring the glass over, however far away it is now
          const far = (axis: 0 | 1) => (homeScrolls[axis] || pageScrolls[axis] ? 1e7 : 0)
          if (isFlat(cut(rect, grow(near, far(0), far(1))))) return "skip"
          layers.push(layerOf(part, pinnedOf(element, kind).picture))
          return "apart"
        },
        ground: scroller
          ? undefined
          : (color) => {
              ground = channelsOf(color)
            },
        plain: plain || ((lens) => isBeside(backing, lens)),
        onMissing: (image) => backing.gaps.push(image),
        onVideo: (video) => {
          backing.videos.push(video)
          backing.onGpu = true
        },
        // Drawn in this frame, but not copied onto its canvas yet
        onGlass: (glass) => {
          backing.onGpu = true
          if (copies.some(({ canvas }) => canvas === glass)) flush()
        },
        veil: whole
          ? undefined
          : (blur) => {
              layers[layers.length - 1].veil = blur
            },
        onStale: () => {
          backing.dirty = true
          backing.lacks = scrollsAhead && backing.pin !== null
          for (const view of views) {
            if (uses(view, backing)) view.pending = true
          }
          schedule()
        },
      })
    } catch (error) {
      console.warn("[liquid-gl] snapshot failed", error)
    }
    for (let i = 0; i < used; i++) upload(backing.pictures[i])
    backing.areas = areas
    backing.layers = layers
    backing.ground = ground
    backing.taken = true
    backing.dpr = dpr
    backing.takenAt = lastPicture = performance.now()
    const cost = backing.takenAt - began
    backing.usual = Math.min(cost, backing.cost || cost)
    backing.cost = cost
    backing.dirty = backing.urgent = backing.lacks = backing.turn = false
  }

  /**
   * Is it time to take a stale picture again? While the page scrolls it is kept (a picture is the
   * most a frame can cost), and while the page is being laid out anew it is taken now and then.
   */
  const isDue = (backing: Backing, now: number) => {
    if (backing.turn) return true
    if (!backing.dirty) return false
    if (backing.urgent || !backing.taken) return true
    if (backing.lacks && now - backing.takenAt > LACK_PACE && now - lastPicture > SOON_PACE) return true
    if (now - lastScroll >= SCROLL_SETTLE) {
      if (now - lastLayout >= LAYOUT_SETTLE || now - backing.takenAt >= LAYOUT_PACE) return true
    }
    settleLater()
    return false
  }

  const layerOf = (frame: Frame, picture: Picture): Layer => {
    const style = frame.element && getComputedStyle(frame.element)
    return {
      frame,
      picture,
      veil: 0,
      radius: (frame.kind === "content" && style && Number.parseFloat(style.borderTopLeftRadius)) || 0,
      fixed: frame.kind === "pinned" && style?.position === "fixed",
    }
  }

  /** Works out what the target scrolls with, and gets hold of what lies behind that scroller. */
  const settle = (backing: Backing) => {
    const { scroller, pin, sticks } = homeOf(backing.target, homes)
    backing.pin = pin
    const [x, y] = movesNow(scroller)
    backing.scrolls = x || y
    backing.holds = sticks && !pin && y
    if (scroller === backing.scroller) return
    release(backing)
    backing.scroller = scroller
    if (!scroller) return
    let outer = scrollers.get(scroller)
    if (!outer) {
      outer = newBacking(scroller, "box")
      scrollers.set(scroller, outer)
    }
    outer.users++
  }
  const release = (backing: Backing) => {
    const outer = backing.scroller && scrollers.get(backing.scroller)
    if (outer && --outer.users <= 0) {
      scrollers.delete(outer.target)
      dropBacking(outer)
      release(outer)
    }
    backing.scroller = null
  }

  /** Everything behind a glass, from the page inwards. */
  const chainOf = (backing: Backing) => {
    const chain = [backing]
    for (let b = backing; b.scroller; ) {
      const outer = scrollers.get(b.scroller)
      if (!outer) break
      chain.unshift((b = outer))
    }
    return chain
  }
  const uses = (view: ViewState, backing: Backing) =>
    view.backing === backing || chainOf(view.backing).includes(backing)

  /** Does the backing show all of `box` (viewport) where things are now, and all of `passing` of what scrolls there? */
  const reaches = (backing: Backing, box: Box, passing = box) =>
    backing.areas.every((area) => {
      const { element, kind } = area.frame
      const all = kind === "content" ? passing : box
      const need =
        kind === "content" && element && element !== backing.scroller
          ? cut(all, portOf(element))
          : all
      const [x, y] = offsetOf(area.frame)
      return holds(area, need, x, y)
    })

  /* --------------------------------- Frost -------------------------------- */

  /** How fast each scroller (`document`: the page) scrolls, px per ms. */
  const runs = new WeakMap<Element | Document, { x: number; y: number }>()

  /** Does what `scroller` (`null`: the page) scrolls pass under the glass (a bar pinned over the page)? */
  const slidesOver = (view: ViewState, scroller: Element | null) =>
    chainOf(view.backing).some(({ pin, areas, scroller: own }) =>
      own === scroller
        ? pin !== null
        : areas.some(({ frame }) => frame.kind === "content" && frame.element === scroller)
    )
  const slides = (view: ViewState, now: number) => now - view.slidAt < SCROLL_SETTLE
  /** When the last frame was drawn, whether another was asked for right away, and when one last came late. */
  let lastTick = 0
  let beating = false
  /** Did a lens start to fade out in the last frame? */
  let fading = false
  let stalledAt = -Infinity
  /**
   * Is it too early for the lens? Not only the scroll has to be over: a thread that was held up
   * hears of it later, and would draw the lens for where the page was before.
   */
  const waits = (view: ViewState, now: number) =>
    slides(view, now) || (now - stalledAt < SCROLL_SETTLE && now - view.slidAt < CALM_LIMIT)
  const canFrost = (view: ViewState) => !view.manual && !view.live && (view.lens ?? view.onFrost) !== undefined
  /** Are its pictures too slow to be taken in the middle of a scroll? (A field is read back from the GPU as well.) */
  const isSlow = (view: ViewState) =>
    (scrollsAhead && !view.lens) ||
    chainOf(view.backing).some(({ usual }) => usual > (scrollsAhead && view.backing.pin ? SLOW_RIM : SLOW_TAKE))

  /**
   * Does the glass lie over an image that the page shows and its picture has not got (it has come since,
   * or is of another origin and loaded once more for it)? Its rim would be blank there, right next to
   * the frost that shows the image.
   */
  const hollow = (view: ViewState) => {
    if (!view.rim) return false
    const box = boxOf(view.host)
    return chainOf(view.backing).some(({ gaps }) =>
      gaps.some((image) => image.isConnected && image.complete && image.naturalWidth > 0 && !isFlat(cut(boxOf(image), box)))
    )
  }

  /**
   * Does the page scroll under the glass faster than it can be pictured?
   *
   * Glass that is pinned sees another part of the page with every px of a scroll, and needs a new
   * picture every few hundred. Where one takes longer than a frame has room for (WebKit, slow
   * devices), the glass would stand still meanwhile while the page runs on under it, and jump
   * once it is there. The browser's own `backdrop-filter` is put together with the page, frame by
   * frame, whatever this thread does: as long as the scroll goes on, frost of the same colour and
   * blur shows instead, and the lens comes back over it once the page has come to rest.
   *
   * A lens cut to its rim (iOS, see `cutToRim`) always is outrun, unless it rides along with the page
   * (see `railOf`). What shows inside it is that very frost, in step with the page, and next to it the
   * least delay of the rim is seen: another part of the page all around, as if the glass were two.
   */
  const outruns = (view: ViewState, now: number) => {
    if (view.frosted || !view.ready || !canFrost(view)) return false
    if (view.rail) return springs()
    if (!(view.rim || isSlow(view))) return false
    const chain = chainOf(view.backing)
    if (distanceOf(view) > FOLLOW_ROOM) return false
    if (view.rim) return true
    const { host, optics } = view
    const rect = boxOf(host)
    const box = grow(rect, marginOf(optics, host.offsetWidth, host.offsetHeight) * (rect.width / host.offsetWidth || 1) - 1)
    return chain.some((backing) => {
      if (!backing.taken || backing.alive || backing.urgent) return true
      const own = backing === view.backing
      const need = own
        ? box
        : cut(cut(box, grow(boxOf(backing.target), OUTER_ROOM / 2)), grow(viewport(), OUTER_ROOM))
      return backing.areas.some(({ frame: { element, kind }, ...area }) => {
        if (kind !== "content") return false
        // (What the glass itself scrolls with stays where it is under it)
        const run = backing.pin || element !== backing.scroller ? runs.get(element ?? document) : undefined
        const [x, y] = offsetOf({ element, kind })
        const port = element && element !== backing.scroller ? portOf(element) : null
        return [0, FROST_AHEAD].some((ms) => {
          const later = { ...need, left: need.left + (run?.x ?? 0) * ms, top: need.top + (run?.y ?? 0) * ms }
          return !holds(area, port ? cut(later, port) : later, x, y)
        })
      })
    })
  }

  /** Fades the lens from how much of it shows now (`atOnce`: without a way there). */
  const fade = (view: ViewState, to: 0 | 1, done?: () => void, atOnce = false) => {
    const { lens } = view
    if (!lens) return done?.()
    const from = getComputedStyle(lens).opacity
    // (Before the fade: of two animations, the one that was made last is seen)
    if (to) tether(view)
    view.fade?.cancel()
    // In the middle of a scroll a riding lens is there at once: a fade would hide that its rows run out
    if (to && view.rail && slides(view, performance.now())) {
      view.fade = null
      return done?.()
    }
    const animation = lens.animate([{ opacity: from }, { opacity: to }], {
      duration: atOnce ? 0 : to ? LENS_IN : LENS_OUT,
      easing: "ease-out",
      // (Gone until it is drawn again; once it is back, its own opacity takes over)
      fill: to ? "none" : "forwards",
    })
    animation.onfinish = () => done?.()
    view.fade = animation
  }
  /** The host shows the page through `backdrop-filter`, under the lens, which fades out (or is gone `atOnce`). */
  const frost = (view: ViewState, atOnce = false) => {
    view.frosted = true
    view.host.dataset.liquidFrost = ""
    // (WebKit fades on its own, however busy this thread is, only without another animation of the opacity)
    view.tether?.animation.cancel()
    view.tether = null
    fade(view, 0, undefined, atOnce)
    view.onFrost?.(true)
    // What moved meanwhile is pictured anew for the lens
    for (const backing of chainOf(view.backing)) if (backing.alive) backing.dirty = true
    settleLater()
  }
  /** The lens is drawn for where the page came to rest: it fades in over the frost. */
  const thaw = (view: ViewState) => {
    if (!view.frosted) return
    view.frosted = false
    fade(view, 1, () => {
      if (!view.tether && !view.rim) delete view.host.dataset.liquidFrost
      view.onFrost?.(false)
    })
  }

  const timeline =
    scrollsAhead && "ScrollTimeline" in window
      ? new ScrollTimeline({ source: document.documentElement, axis: "block" })
      : null
  /**
   * iOS scrolls on even when this thread is too busy to draw anything. So a lens pinned over the
   * page is tied to the scroll offset it is drawn for: the scroll itself takes it away when it is
   * left behind, without this thread, and what it leaves is the frost that is always under it.
   */
  const tether = (view: ViewState) => {
    const { lens, host, backing, tether: last } = view
    if (!timeline || !lens || !canFrost(view) || !backing.pin || backing.scroller) return
    const ahead = leadOf(PAGE)[1]
    const at = window.scrollY - ahead
    // (A riding lens is in the right place until its rows run out)
    const rides = view.rail !== null
    const [up, down] = rides ? view.spare : [LENS_REACH, LENS_REACH]
    const from = at - up
    const to = at + down
    const off = last ? Math.max(Math.abs(last.from - from), Math.abs(last.to - to)) : Infinity
    if (last && last.rides === rides && off < (rides ? (up + down) / 40 : ahead ? LENS_REACH / 6 : 0.5)) return
    const [rangeStart, rangeEnd] = [`${from}px`, `${to}px`]
    if (last && last.rides === rides) {
      Object.assign(last.animation, { rangeStart, rangeEnd })
      // (WebKit goes on showing the old range until something about the effect is set as well)
      last.animation.effect?.updateTiming({ fill: "both" })
    } else last?.animation.cancel()
    const edge = rides ? SPILL_EDGE : 0.5 - LENS_SAFE / 2
    const animation =
      last?.rides === rides
        ? last.animation
        : lens.animate(
            [
              { opacity: 0, offset: 0 },
              { opacity: 1, offset: edge },
              { opacity: 1, offset: 1 - edge },
              { opacity: 0, offset: 1 },
            ],
            { timeline, rangeStart, rangeEnd, fill: "both" } as KeyframeAnimationOptions
          )
    view.tether = { animation, at, from, to, rides }
    host.dataset.liquidFrost = ""
    if (rides) return
    // It had been left behind: not back all at once
    if (last && !view.frosted && Math.abs(window.scrollY - last.at) > LENS_REACH * (1 + LENS_SAFE) / 2) {
      view.fade?.cancel()
      view.fade = lens.animate([{ opacity: 0 }, { opacity: 1 }], { duration: LENS_IN, easing: "ease-out" })
    }
  }

  /**
   * iOS shows every scroll some frames before anything drawn for it. Where the page passes under a
   * glass, all of it would trail behind the page around it, however often it is drawn. Only its rim
   * bends the page, though: the rest is what the browser's own frost shows, which never lags. So the
   * lens is cut to that rim, over frost of its own colour, blur and saturation, and fades into it
   * where the bend ends: when a scroll starts, only the rim has to go (see `outruns`). Not while something takes the glass along: an overlay that fades has no
   * backdrop to frost.
   */
  const cutToRim = (view: ViewState, { w, h, radius, bezel }: Shape) => {
    const { lens, host, optics } = view
    if (!lens) return
    const key = `${w}x${h}:${radius}:${bezel}:${optics.peak}:${optics.openBottom}`
    if (view.rim === key) return
    view.rim = key
    view.wasCut = true
    // From the edge inwards: solid down to `solid`, gone at `gone`
    const pulls = (px: number) => {
      const i = optics.profile.findIndex((bend) => optics.peak * 0.5 * bend < px)
      return bezel * (i < 0 ? 1 : i / 128)
    }
    const gone = Math.max(2, pulls(RIM_GONE))
    const solid = Math.min(gone - 1, pulls(RIM_FULL))
    const size = Math.ceil(Math.min(Math.max(radius, gone), w / 2, h / 2))
    const stops = (at: (depth: number) => number) =>
      [0, 0.25, 0.5, 0.75, 1].map((t) => {
        const depth = solid + (gone - solid) * t
        return `rgb(0 0 0/${(1 - t * t * (3 - 2 * t)).toFixed(3)}) ${at(depth).toFixed(2)}px`
      })
    const edge = (to: string) => `linear-gradient(to ${to},${stops((depth) => depth).join(",")})`
    const corner = (x: string, y: string) =>
      `radial-gradient(circle at ${x} ${y},${stops((depth) => Math.max(0, size - depth)).reverse().join(",")})`
    const along = (length: string, ends: number) => `calc(${length} - ${size * ends}px)`
    const ends = optics.openBottom ? 1 : 2
    const layers = [
      `${corner("100%", "100%")} 0 0/${size}px ${size}px`,
      `${corner("0%", "100%")} 100% 0/${size}px ${size}px`,
      `${edge("bottom")} ${size}px 0/${along("100%", 2)} ${gone}px`,
      `${edge("right")} 0 ${size}px/${gone}px ${along("100%", ends)}`,
      `${edge("left")} 100% ${size}px/${gone}px ${along("100%", ends)}`,
    ]
    if (!optics.openBottom) {
      layers.push(
        `${corner("100%", "0%")} 0 100%/${size}px ${size}px`,
        `${corner("0%", "0%")} 100% 100%/${size}px ${size}px`,
        `${edge("top")} ${size}px 100%/${along("100%", 2)} ${gone}px`
      )
    }
    const mask = layers.map((layer) => `${layer} no-repeat`).join(",")
    lens.style.setProperty("-webkit-mask", mask)
    lens.style.setProperty("mask", mask)
    host.dataset.liquidFrost = ""
  }
  const uncut = (view: ViewState) => {
    if (!view.rim) return
    view.rim = null
    view.lens?.style.removeProperty("-webkit-mask")
    view.lens?.style.removeProperty("mask")
    if (!view.frosted && !view.tether) delete view.host.dataset.liquidFrost
  }

  /** By how much a scroll to `at` is past the ends of the page (iOS: it springs back). */
  const pastEnds = (at: number) => at - Math.max(0, Math.min(lengthOf(), at))
  /**
   * The animation a riding lens is tied to ends with the page: while the page springs back from past its
   * ends, or is about to, the lens is not where the page is.
   */
  const springs = () => Math.abs(pastEnds(window.scrollY - leadOf(PAGE)[1])) > SPRING
  /** Does glass that is pinned stay where it is as the page scrolls? (A sticky box may go along with it.) */
  const stays = (view: ViewState, top: number) => {
    const at = window.scrollY
    const tall = window.innerHeight
    const last = view.place
    const gone = last ? at - last.at : 0
    // (Past the ends of the page, a pinned box is said to go along with it in some frames. It does not.)
    if (last && (Math.abs(gone) < 4 || pastEnds(at))) return last.stays
    // (The bars of the browser take along what is pinned to the bottom)
    const went = last ? [last.top - top, last.top - top - (last.tall - tall)] : [0]
    view.place = { top, at, tall, stays: !last || Math.min(...went.map((way) => way / gone)) < 0.5 }
    return view.place.stays
  }
  /**
   * What is drawn for a scroll comes late on iOS, by some frames always and by more where this thread
   * is held up, and no guess where the page will be by then is good enough for a rim right next to
   * frost that is never late. So the lens rides along with the page: its canvas goes on past both ends
   * of the glass, and an animation on the timeline of the scroll, which the system runs by itself,
   * moves it by as much as the page scrolls. The glass shows the right part of the page at any time.
   * Only the bend at its two ends is drawn for where the page is expected to be (see `leadOf`), and is
   * a little off where that was wrong.
   *
   * The animation is the same all along, and the canvas is put on the rail where the page is now: a new
   * range would only be seen a frame later than what was drawn along with it. Only when the page gets
   * longer or shorter, and as the bars of the browser fold away, the system has to be told: it goes on
   * by the part of the way it knew before, and further down the page that soon is a good many px.
   */
  const railOf = (view: ViewState) => {
    const course = lengthOf()
    if (view.rail && view.course === course) return view.rail
    const rail = view.rail ?? document.createElement("span")
    // (Not quite the same as the last one, or WebKit takes it for no change)
    const far = RIDE + (view.rail ? (Math.round(course) % 7) + 1 : 0)
    const way = [{ transform: "translateY(0)" }, { transform: `translateY(${-far}px)` }]
    const [animation] = view.rail ? rail.getAnimations() : []
    if (animation?.effect instanceof KeyframeEffect) {
      Object.assign(animation, { rangeEnd: `${far}px` })
      animation.effect.setKeyframes(way)
    } else {
      rail.setAttribute("data-liquid-gl", "")
      rail.style.cssText = "position:absolute;inset:0;will-change:transform"
      view.canvas.before(rail)
      rail.animate(way, { timeline, rangeStart: "0px", rangeEnd: `${far}px`, fill: "both" } as KeyframeAnimationOptions)
    }
    view.course = course
    return (view.rail = rail)
  }
  /** How far the page scrolls. */
  const lengthOf = () =>
    Math.max(0, (document.scrollingElement ?? document.documentElement).scrollHeight - window.innerHeight)

  let tidyTimer = 0
  /**
   * Once the page is at rest, pinned glass with little left of what a scroll brings under it gets a new
   * picture, so that the next scroll does not have to wait for one. One at a time: together they would
   * hold up that very scroll.
   */
  const tidy = () => {
    if (tidyTimer) return
    tidyTimer = window.setTimeout(
      () => {
        tidyTimer = 0
        if (lost) return
        if (performance.now() - Math.max(lastScroll, stalledAt) < TIDY_REST) {
          tidy()
          return
        }
        forget()
        for (const view of views) {
          const { ready, manual, live, unseen, host, backing } = view
          if (!ready || manual || live || unseen || !backing.pin || !backing.taken || backing.dirty) continue
          // (Once for each scroll, whatever comes of it)
          if (backing.takenAt > lastScroll || !movesNow(backing.scroller)[1] || distanceOf(view) > FOLLOW_ROOM) continue
          if (reaches(backing, boxOf(host), grow(boxOf(host), 0, TIDY_ROOM))) continue
          backing.dirty = view.pending = true
          schedule()
          tidy()
          return
        }
      },
      Math.max(TIDY_PACE, lastScroll + TIDY_REST - performance.now())
    )
  }

  let warmTimer = 0
  /** Rows of the page that were painted once. */
  let warm: { width: number; from: number; to: number } | null = null
  const rehearsal = newPicture()
  /**
   * The first time it paints a letter in some font and size, a browser has to look for its shape.
   * For a screenful of text that takes far longer than all the rest of a picture, and in the middle
   * of a scroll the lens would fall behind. So while the page is at rest, what a scroll can bring
   * under a pinned lens is painted once, a few rows at a time, and thrown away.
   */
  const warmUp = () => {
    if (warmTimer) return
    warmTimer = window.setTimeout(function step() {
      warmTimer = 0
      const view = [...views].find(({ rim, backing }) => rim && backing.pin && !backing.scroller)
      if (!view || lost) return
      const again = (ms: number) => (warmTimer = window.setTimeout(step, ms))
      const began = performance.now()
      if (document.hidden || began - lastScroll < WARM_REST) {
        again(WARM_REST)
        return
      }
      forget()
      const { left, top, width, height } = boxOf(view.host)
      const end = (document.scrollingElement ?? document.documentElement).scrollHeight
      const at = window.scrollY + top
      if (!warm || warm.width !== width || at + height < warm.from || at > warm.to) warm = { width, from: at, to: at }
      // The nearer end first
      const up = Math.max(0, at - WARM_FAR)
      const down = Math.min(end, at + WARM_FAR)
      const [above, below] = [warm.from > up, warm.to < down]
      if (!above && !below) return
      const isUp = above && (!below || at - warm.from < warm.to - at)
      const rows = isUp ? Math.min(WARM_ROWS, warm.from - up) : Math.min(WARM_ROWS, down - warm.to)
      const from = isUp ? warm.from - rows : warm.to
      const box = { left, top: from - window.scrollY, width, height: Math.max(1, rows) }
      try {
        drawDom(document.documentElement, {
          target: view.backing.target,
          plain: true,
          textOnly: true,
          region: toRegion(box),
          open: () => sheetFor(rehearsal, box, PAGE, view.backing.dpr || 1, false),
          split: ({ kind }) => (kind === "content" ? null : "skip"),
        })
      } catch {
        // (The real picture will tell)
      }
      if (isUp) warm.from = from
      else warm.to = from + rows
      again(Math.max(30, (performance.now() - began) / WARM_SHARE))
    }, WARM_REST)
  }

  /** Blurs `source` into `out` (or itself) with a deviation of `sigma` device px. */
  const blur = (source: Target, out: Target, sigma: number) => {
    const { blurProgram, blurU } = gpu
    const between = borrow(source.w, source.h)
    gl.useProgram(blurProgram)
    gl.uniform1i(blurU.uTex, 0)
    gl.uniform1f(blurU.uSigma, Math.min(sigma, 21))
    gl.viewport(0, 0, source.w, source.h)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, between.fbo)
    gl.bindTexture(gl.TEXTURE_2D, source.tex)
    gl.uniform2f(blurU.uStep, 1 / source.w, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindFramebuffer(gl.FRAMEBUFFER, out.fbo)
    gl.bindTexture(gl.TEXTURE_2D, between.tex)
    gl.uniform2f(blurU.uStep, 0, 1 / source.h)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    giveBack(between)
  }
  /** A blurred copy of `source`, or `source` itself where the blur would not show. */
  const blurred = (source: Target, sigma: number) => {
    if (sigma < 0.3) return source
    const out = borrow(source.w, source.h)
    blur(source, out, sigma)
    return out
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

  /**
   * How much of the page around a glass its lens reads, px of the glass. A bend that only pulls
   * inward needs no more than the glass covers, unless it is strong enough to reach across and out
   * the other side.
   */
  const marginOf = (optics: LiquidGlOptics, w: number, h: number) => {
    const pull = optics.peak * 0.5
    const past =
      optics.outline || optics.curvature < 0 || pullsOutward(optics.profile) ? pull : Math.max(0, pull - Math.min(w, h))
    return past + Math.max(optics.blur, optics.rimBlur ?? 0) * 3 + 2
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

  /** How far the glass is outside what its viewport and scrollers show, CSS px (0: on screen). */
  const distanceOf = (view: ViewState) => {
    const rect = boxOf(view.host)
    let far = 0
    const past = (port: Box) => {
      far = Math.max(
        far,
        port.top - rect.bottom,
        rect.top - port.top - port.height,
        port.left - rect.right,
        rect.left - port.left - port.width
      )
    }
    past(viewport())
    const shown = windowOf(view.backing.scroller)
    if (shown) past(shown)
    return far
  }

  /** How the glass lies on the page now, and where it bends (as far as it has room for). */
  const shapeOf = ({ host, optics }: ViewState, rect: DOMRect): Shape => {
    const w = host.offsetWidth
    const h = host.offsetHeight
    const half = Math.min(w / 2, optics.openBottom ? h : h / 2)
    const radius = Math.min(optics.radius, half)
    const bezel = Math.max(0, Math.min(optics.bezel, Math.min(w, h) / 2 - 1))
    // (A capsule has no room to round: the bend follows its own curve)
    const rounding = bezel > 0 ? Math.max(-1, Math.min(RIM_ROUNDING, (half - radius) / bezel - 1)) : 0
    const turn = Math.max(radius, Math.min(bezel * RIM_TURN, half))
    return {
      w,
      h,
      scaleX: rect.width / w,
      scaleY: rect.height / h,
      dpr: Math.min(window.devicePixelRatio || 1, MAX_DPR),
      radius,
      bezel,
      rounding,
      turn,
      calm: (CORNER_CALM * Math.max(0, rounding)) / RIM_ROUNDING,
      ends: Math.ceil(Math.max(radius + (1 + Math.max(0, rounding)) * bezel, turn)) + 1,
    }
  }

  /** Takes the pictures again that do not show `box` (viewport) as it is now. Tells whether it did. */
  const cover = (view: ViewState, box: Box, now: number, dpr: number) => {
    let took = false
    // What lies behind each scroller around the glass, shared by all glass in there
    for (let inner = view.backing; inner.scroller; ) {
      const outer = scrollers.get(inner.scroller)
      if (!outer) break
      inner = outer
      if (!outer.taken) settle(outer)
      // Only what the scroller shows of the glass needs the page behind it: glass half
      // scrolled out is cut there, and must not have the picture taken again and again
      const port = grow(boxOf(outer.target), OUTER_ROOM / 2)
      const need = cut(cut(box, port), grow(viewport(), OUTER_ROOM))
      if (outer.taken && !isDue(outer, now) && reaches(outer, need)) continue
      const seen = cut(
        boxOf(outer.target),
        grow(viewport(), outer.scroller ? DRIFT_ROOM : OUTER_ROOM)
      )
      const area = grow(isFlat(seen) ? need : seen, OUTER_ROOM)
      const left = Math.floor(Math.min(area.left, need.left))
      const top = Math.floor(Math.min(area.top, need.top))
      take(
        outer,
        {
          left,
          top,
          width: Math.ceil(Math.max(area.left + area.width, need.left + need.width)) - left,
          height: Math.ceil(Math.max(area.top + area.height, need.top + need.height)) - top,
        },
        0,
        dpr,
        false
      )
      took = true
    }
    return took
  }

  /**
   * All pictures behind a glass that covers `box` (viewport), from the page inwards. The first
   * `still` of them stay in place while the glass scrolls (none if they cannot be shown apart from
   * the rest); `follows`: some do not ride along with it.
   */
  const itemsOf = (backing: Backing, box: Box, dpr: number) => {
    const chain = chainOf(backing)
    const items: Item[] = []
    let still = 0
    let follows = false
    let apart = true
    for (const { layers, target: holder, scroller } of chain) {
      const own = holder === backing.target
      const clipLead = leadOf({ element: scroller, kind: "content" })
      for (const layer of layers) {
        const { element, kind } = layer.frame
        const { picture } = layer
        if (kind !== "content" && element) {
          const pin = pinnedOf(element, kind)
          if (pin.picture === picture) ensurePinned(pin, dpr)
        }
        // (What its own scrollers cut off is cut off the glass as well)
        let clip: Box | null = null
        if (kind === "content" && element && element !== backing.scroller && own) clip = portOf(element)
        else if (kind === "attached" && element && element !== document.body && element !== document.documentElement) {
          // (A box around the glass cuts nothing off it, and goes on doing so as both scroll)
          const { left, top, width, height } = boxOf(element)
          if (!holds({ left, top, width, height }, box, 0, 0)) clip = { left, top, width, height }
        }
        const [x, y] = offsetOf(layer.frame)
        items.push({
          layer,
          x: x - picture.left,
          y: y - picture.top,
          clip,
          lead: leadOf(layer.frame),
          clipLead,
          // Behind the scroller around the glass, or filling the viewport behind the page
          extend:
            !own ||
            (kind !== "content" &&
              picture.width >= window.innerWidth - 1 &&
              picture.height >= window.innerHeight - 1),
        })
        if (layer.veil) apart = false
        if (!own || kind !== "content") follows = true
        const stays = !own || layer.fixed || (kind === "attached" && !clip)
        if (still === items.length - 1 && stays) still++
      }
    }
    return { items, still: apart ? still : 0, follows, ground: chain[0].ground }
  }

  /** The item where it will lie behind a glass that goes `lead` further until the frame is shown. */
  const moved = (item: Item, [gx, gy]: Step): Item => {
    const { lead, clipLead, clip } = item
    const x = gx - lead[0]
    const y = gy - lead[1]
    if (!x && !y) return item
    return {
      ...item,
      x: item.x + x,
      y: item.y + y,
      clip: clip && { ...clip, left: clip.left + clipLead[0] - gx, top: clip.top + clipLead[1] - gy },
    }
  }

  /** What a pass looks like: the same again, the same picture. */
  const keyOf = ({ items, ground, box, left, top, part, bend = 1 }: Pass) => {
    let key = `${part}:${bend}:${ground ?? ""}:${box.width}x${box.height}@${(left - box.left).toFixed(2)},${(top - box.top).toFixed(2)}`
    for (const { layer, x, y, clip } of items) {
      key += `|${layer.picture.version}:${(box.left + x).toFixed(2)},${(box.top + y).toFixed(2)}`
      if (layer.veil) key += `~${layer.veil}`
      if (clip) {
        // (Edges outside the glass make no difference)
        const c = cut(clip, box)
        key += `[${(c.left - box.left).toFixed(1)},${(c.top - box.top).toFixed(1)},${c.width.toFixed(1)},${c.height.toFixed(1)}]`
      }
    }
    return key
  }

  /** Puts the pictures of a pass together, as the page shows them. */
  const compose = ({ items, ground, box }: Pass, out: Target) => {
    const { layerProgram, layerU } = gpu
    const kx = out.w / box.width
    const ky = out.h / box.height
    const [r, g, b, a] = ground ?? [0, 0, 0, 0]
    gl.bindFramebuffer(gl.FRAMEBUFFER, out.fbo)
    gl.viewport(0, 0, out.w, out.h)
    gl.clearColor(r, g, b, a)
    gl.clear(gl.COLOR_BUFFER_BIT)
    for (const { layer, x, y, clip, extend } of items) {
      const { picture } = layer
      if (layer.veil) blur(out, out, layer.veil * kx)
      if (!picture.tex || (clip && isFlat(clip))) continue
      gl.bindFramebuffer(gl.FRAMEBUFFER, out.fbo)
      gl.viewport(0, 0, out.w, out.h)
      gl.useProgram(layerProgram)
      gl.enable(gl.BLEND)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, picture.tex)
      gl.uniform1i(layerU.uTex, 0)
      gl.uniform4f(
        layerU.uMap,
        picture.dpr / kx,
        picture.dpr / ky,
        (box.left + x) * picture.dpr,
        (box.top + y) * picture.dpr
      )
      gl.uniform2f(layerU.uTexSize, picture.canvas.width, picture.canvas.height)
      if (clip) {
        gl.uniform4f(
          layerU.uClip,
          (clip.left - box.left) * kx,
          (clip.top - box.top) * ky,
          (clip.left + clip.width - box.left) * kx,
          (clip.top + clip.height - box.top) * ky
        )
      } else gl.uniform4f(layerU.uClip, -1e5, -1e5, 1e5, 1e5)
      gl.uniform1f(
        layerU.uClipRadius,
        clip ? Math.min(layer.radius, clip.width / 2, clip.height / 2) * kx : 0
      )
      gl.uniform1f(layerU.uExtend, extend ? 1 : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.disable(gl.BLEND)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  /** Puts the outline of a glass on the GPU, unless it is there. */
  const cutOf = (view: ViewState, outline: LiquidGlOutline) => {
    if (view.cut?.outline === outline) return view.cut
    uncover(view)
    const mask = newTexture()
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, outline.mask)
    const relief = newTexture()
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    const { reliefWidth, reliefHeight } = outline
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, reliefWidth, reliefHeight, 0, gl.RGBA, gl.FLOAT, outline.relief)
    return (view.cut = { outline, mask, relief })
  }

  /**
   * The size of the canvas for `cw` x `ch` px of glass. WebKit waits for the GPU at the first copy
   * onto a canvas of a new size, on iOS for up to a quarter of a second, and glass that grows or
   * shrinks (the tab bar folding up) would need a new one for every frame. So there a canvas is
   * kept while the glass fits, and one that has to grow on the way gets some room to spare.
   */
  const roomFor = (view: ViewState, strip: Strip, cw: number, ch: number): [number, number] => {
    const { canvas } = strip
    if (!isWebKit || !strip.key || canvas !== view.canvas || view.onFrame || view.manual) return [cw, ch]
    const { width, height } = canvas
    if (width >= cw && height >= ch && width * height <= ROOMY_CANVAS) return [width, height]
    if (performance.now() >= view.movingUntil || cw * ch > ROOMY_CANVAS / 4) return [cw, ch]
    const grown = (size: number, now: number) => Math.min(MAX_ATLAS, size > now ? Math.ceil(size / 256) * 256 : now)
    return [grown(cw, width), grown(ch, height)]
  }

  /**
   * Draws some rows of a glass, one pass over the other, unless that is what their canvas shows. Tells
   * whether it did. `shown`: the canvas on the screen while it is the turn of another one (see `railOf`).
   */
  const paint = (view: ViewState, strip: Strip, shape: Shape, passes: Pass[], shown = strip) => {
    const { lensProgram, lensU } = gpu
    const { optics } = view
    const { canvas, top, rows } = strip
    const { w, h, scaleX, scaleY, dpr, bezel } = shape
    const density = Math.min(dpr, view.maxDpr, MAX_ATLAS / Math.max(w, rows))
    const cw = Math.max(1, Math.round(w * density))
    const ch = Math.max(1, Math.round(rows * density))
    let key = `${view.version}|${cw}x${ch}|${top}/${h}|${scaleX.toFixed(3)},${scaleY.toFixed(3)}`
    for (const pass of passes) key += `||${keyOf(pass)}`
    const { outline } = optics
    const dye = outline && getComputedStyle(view.host).color
    if (dye) key += `||${dye}`
    if (key === shown.key && shown.canvas.width >= cw && shown.canvas.height >= ch) return false
    const [bw, bh] = roomFor(view, strip, cw, ch)
    strip.key = key
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw
      canvas.height = bh
    }
    const { style } = canvas
    if (bw !== cw || bh !== ch) {
      // The glass takes up its top left part, which stays where it is (in RTL, `right` would win)
      strip.own ??= { width: style.width, height: style.height, right: style.right }
      style.width = `${(bw * w) / cw}px`
      style.height = `${(bh * rows) / ch}px`
      style.right = "auto"
    } else if (strip.own) {
      Object.assign(style, strip.own)
      strip.own = undefined
    }
    const at = slot(cw, ch)
    const gy = glCanvas.height - at.y - ch
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(at.x, gy, cw, ch)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.disable(gl.SCISSOR_TEST)

    const sigmaRim = optics.rimBlur
    const dual =
      sigmaRim !== undefined && optics.rimFocus * (optics.blur - sigmaRim) > 0.3
    const lightRad = (optics.lightAngle * Math.PI) / 180
    passes.forEach((pass, i) => {
      const { box } = pass
      const fit = Math.min(
        dpr,
        Math.max(COARSEST, WIDE_BLUR / Math.max(optics.blur, 0.01)),
        MAX_SNAPSHOT / Math.max(box.width, box.height)
      )
      const base = borrow(
        Math.max(1, Math.round(box.width * fit)),
        Math.max(1, Math.round(box.height * fit))
      )
      compose(pass, base)
      const kx = base.w / box.width
      const ky = base.h / box.height
      const spread = (kx * (scaleX + scaleY)) / 2
      const body = blurred(base, optics.blur * spread)
      const rim = dual ? blurred(base, sigmaRim * spread) : base

      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(at.x, gy, cw, ch)
      const letters = outline && outlineProgram()
      if (outline && letters && dye) {
        const { program, u } = letters
        const { mask, relief } = cutOf(view, outline)
        gl.useProgram(program)
        ;[body.tex, mask, relief].forEach((tex, unit) => {
          gl.activeTexture(gl.TEXTURE0 + unit)
          gl.bindTexture(gl.TEXTURE_2D, tex)
        })
        gl.uniform1i(u.uBody, 0)
        gl.uniform1i(u.uMask, 1)
        gl.uniform1i(u.uRelief, 2)
        gl.uniform2f(u.uSnapSize, base.w, base.h)
        gl.uniform4f(u.uMap, scaleX * kx, scaleY * ky, (pass.left - box.left) * kx, (pass.top - box.top) * ky)
        gl.uniform2f(u.uSize, w, h)
        gl.uniform2f(u.uRows, top, ch)
        gl.uniform2f(u.uOrigin, at.x, gy)
        gl.uniform1f(u.uDpr, cw / w)
        gl.uniform1f(u.uPeak, optics.peak)
        gl.uniform1f(u.uSaturate, optics.saturation)
        gl.uniform4fv(u.uFill, channelsOf(dye).map((v) => v * outline.fillOpacity))
        gl.uniform3f(u.uRim, outline.rimWidth, outline.rimLight, outline.thickness)
        gl.uniform2f(u.uLight, Math.sin(lightRad), -Math.cos(lightRad))
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        giveBack(base, body, rim)
        return
      }
      gl.useProgram(lensProgram)
      gl.uniform2f(lensU.uOrigin, at.x, gy)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, body.tex)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, rim.tex)
      gl.uniform1i(lensU.uBody, 0)
      gl.uniform1i(lensU.uRim, 1)
      gl.uniform2f(lensU.uSnapSize, base.w, base.h)
      gl.uniform4f(
        lensU.uMap,
        scaleX * kx,
        scaleY * ky,
        (pass.left - box.left) * kx,
        (pass.top - box.top) * ky
      )
      gl.uniform2f(lensU.uSize, w, h)
      gl.uniform2f(lensU.uRows, top, ch)
      gl.uniform1f(lensU.uPart, pass.part)
      gl.uniform1f(lensU.uSoft, optics.dispersion > 0 ? 0 : (optics.rimSoftness ?? 0))
      gl.uniform1f(lensU.uSpill, shown === strip ? 0 : 1)
      gl.uniform1f(lensU.uDpr, cw / w)
      gl.uniform1f(lensU.uRadius, shape.radius)
      gl.uniform1f(lensU.uBezel, bezel)
      gl.uniform1f(lensU.uRounding, shape.rounding)
      gl.uniform1f(lensU.uTurn, shape.turn)
      gl.uniform1f(lensU.uCalm, shape.calm)
      gl.uniform1f(lensU.uCurvature, optics.curvature)
      gl.uniform1f(lensU.uPeak, optics.peak * (pass.bend ?? 1))
      gl.uniform1f(lensU.uOpenBottom, optics.openBottom ? 1 : 0)
      gl.uniform4fv(lensU.uProfile, profileOf(optics.profile))
      gl.uniform1f(lensU.uDual, dual ? 1 : 0)
      gl.uniform1f(lensU.uRimFocus, optics.rimFocus)
      gl.uniform1f(lensU.uRimFromBody, sigmaRim !== undefined ? 1 : 0)
      gl.uniform1f(lensU.uSpecOpacity, optics.specularOpacity)
      gl.uniform1f(lensU.uSpecSat, optics.specularSaturation)
      gl.uniform1f(lensU.uColRim, optics.colouredRimOpacity)
      gl.uniform1f(lensU.uLight, Math.atan2(-Math.cos(lightRad), Math.sin(lightRad)))
      gl.uniform1f(lensU.uDispersion, optics.dispersion)
      gl.uniform1f(lensU.uSaturate, optics.saturation)
      if (i > 0) gl.enable(gl.BLEND)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.disable(gl.BLEND)
      giveBack(base, body, rim)
    })
    copies.push({ view, canvas, x: at.x, y: at.y, w: cw, h: ch })
    return true
  }

  /** The two canvases of a riding lens. */
  const RIDING = ["ride a", "ride b"]
  const isRiding = (name: string) => RIDING.includes(name)
  const spillOf = (w: number) => (w > NARROW ? SPILL : SPILL_NARROW)
  /**
   * From where to where (viewport) a lens that rides along can be shown, when its glass lies at `rect`:
   * what is left out shows the frost under it, as all of the glass does further inside.
   *
   * In a fast scroll, iOS goes on to what no frame was drawn for. The page itself is there, but glass
   * has a layer of its own and shows up without what is on it, whole cards of it, until the next frame.
   * The lens has them in its picture: its rim would show the card, around an empty one. And where the
   * picture ends, or lacks an image, the rim is empty: the page may show that image any time, a frame
   * before the lens can.
   */
  const shownTo = ({ backing }: ViewState, rect: DOMRect): [from: number, to: number] => {
    let [from, to] = [-RIDE, RIDE]
    const without = ({ left, right, top, bottom }: DOMRect) => {
      if (right <= rect.left || left >= rect.right || bottom <= top) return
      if (top + bottom > rect.top + rect.bottom) to = Math.min(to, top)
      else from = Math.max(from, bottom)
    }
    for (const { host, backing: other } of views) {
      if (other.pin || other.scroller) continue
      const box = boxOf(host)
      if (box.top >= window.innerHeight || box.bottom <= 0) without(box)
    }
    for (const image of backing.gaps) {
      // (One that is broken never comes)
      if (image.isConnected && !(image.complete && !image.naturalWidth)) without(boxOf(image))
    }
    for (const { frame, top, height } of backing.areas) {
      if (frame.kind !== "content" || frame.element !== backing.scroller) continue
      const y = top - offsetOf(frame)[1]
      from = Math.max(from, y)
      to = Math.min(to, y + height)
    }
    return [from, to]
  }
  /** The canvas for some rows of a glass (`"all"`: the one the glass came with). */
  const stripOf = (view: ViewState, name: string, top: number, rows: number) => {
    let strip = view.strips.get(name)
    if (!strip) {
      const canvas = name === "all" ? view.canvas : document.createElement("canvas")
      if (name !== "all") {
        canvas.setAttribute("data-liquid-gl", "")
        canvas.style.cssText = "position:absolute;left:0;width:100%"
        if (!isRiding(name)) view.canvas.before(canvas)
      }
      strip = { canvas, top: -1, rows: -1, key: "" }
      view.strips.set(name, strip)
      if (isRiding(name)) {
        const clip = (strip.clip = document.createElement("span"))
        const fill = (strip.fill = document.createElement("span"))
        for (const part of [clip, fill]) {
          part.setAttribute("data-liquid-gl", "")
          part.style.cssText = canvas.style.cssText
        }
        clip.style.top = `${-RIDE}px`
        clip.style.overflow = "clip"
        // (Without a layer of its own WebKit has it under the canvas, which has one)
        fill.style.transform = "translateZ(0)"
        clip.append(canvas, fill)
        railOf(view).append(clip)
        bare(view, true)
      }
    }
    if (strip.top !== top || strip.rows !== rows) {
      strip.top = top
      strip.rows = rows
      if (name !== "all") {
        // (A riding one has its place on the rail)
        if (!isRiding(name)) strip.canvas.style.top = `${top}px`
        strip.canvas.style.height = `${rows}px`
      }
    }
    return strip
  }
  const dropStrip = (view: ViewState, name: string) => {
    const strip = view.strips.get(name)
    if (!strip) return
    view.strips.delete(name)
    strip.canvas.width = strip.canvas.height = 0
    if (strip.canvas !== view.canvas) strip.canvas.remove()
    if (isRiding(name)) {
      view.rail?.remove()
      view.rail = view.front = null
      bare(view, false)
    }
  }
  /** Takes the fill of the glass from its lens and from above the canvas: a riding canvas brings its own. */
  const bare = ({ lens, canvas }: ViewState, on: boolean) => {
    for (const part of [lens, canvas.nextElementSibling]) {
      if (!(part instanceof HTMLElement) || !part.hasAttribute("data-liquid-gl")) continue
      if (on) part.style.background = "none"
      else part.style.removeProperty("background")
    }
  }
  /**
   * Puts a riding canvas, drawn for the page scrolled to `aim`, on the rail, cut to the rows `from` to
   * `to`. The fill of the glass is cut along with it: where the canvas is not, there is the frost with
   * the glass's own fill, and any more of it would be a pale ring.
   */
  const place = ({ host }: ViewState, strip: Strip, aim: number, [from, to]: number[], h: number) => {
    const { canvas, clip, fill, top, rows } = strip
    if (!clip || !fill) return
    const first = Math.max(top, Math.min(top + rows, from))
    clip.style.top = `${aim + first}px`
    clip.style.height = `${Math.max(0, Math.min(top + rows, to) - first)}px`
    canvas.style.top = fill.style.top = `${top - first}px`
    fill.style.height = `${rows}px`
    const { backgroundColor, backgroundImage } = getComputedStyle(host)
    fill.style.background = `${backgroundImage} 0 ${-top}px/100% ${h}px ${backgroundColor}`
  }

  /** Glass that was given a layer of its own, or lost it, since the page was last looked at: it looks no different. */
  const layered = new Set<Node>()
  const setLayer = ({ host }: ViewState, on: boolean) => {
    if (!isWebKit) return
    if (on) host.style.transform = "translateZ(0)"
    else host.style.removeProperty("transform")
    layered.add(host)
  }

  /** Readies the canvas that holds the still part of the backdrop in place. Tells where it is, if it can. */
  const hold = (view: ViewState, rect: DOMRect, h: number): { still: Still; box: Box } | null => {
    const { scroller } = view.backing
    const port = scroller ? portOf(scroller) : viewport()
    const all = Math.floor(port.height)
    let { still } = view
    if (!still) {
      const rail = document.createElement("span")
      const canvas = document.createElement("canvas")
      rail.setAttribute("data-liquid-gl", "")
      canvas.setAttribute("data-liquid-gl", "")
      rail.style.cssText = "position:absolute;left:0;right:0"
      canvas.style.cssText = "position:sticky;display:block;width:100%"
      rail.append(canvas)
      ;(view.lens ?? view.host).prepend(rail)
      // WebKit goes on cutting a sticky box to where the glass was before the page scrolled (on iOS
      // until something else changes), unless the glass that cuts it is a layer of its own
      setLayer(view, true)
      still = view.still = { rail, canvas, top: -1, rows: -1, shift: 0, key: "" }
    }
    const { canvas, rail } = still
    const rows = h > all * 0.6 ? all : Math.min(all, Math.ceil(h) + HOLD_ROOM * 2)
    // It follows glass shorter than the screen in steps, long before the glass gets to its end
    const first = rect.top - port.top
    const last = rect.bottom - port.top
    let { top } = still
    if (
      rows !== still.rows ||
      (top > 0 && first - top < HOLD_ROOM / 2) ||
      (top + rows < all && top + rows - last < HOLD_ROOM / 2)
    ) {
      top = Math.max(0, Math.min(all - rows, Math.round(first) - HOLD_ROOM))
    }
    if (top !== still.top || rows !== still.rows) {
      still.top = top
      still.rows = rows
      rail.style.top = rail.style.bottom = `${-all}px`
      canvas.style.top = `${top + still.shift}px`
      canvas.style.height = `${rows}px`
      boxes.delete(canvas)
    }
    const box: Box = { left: rect.left, top: port.top + top, width: rect.width, height: rows }
    // (Off screen it does not stick yet)
    if (first >= all || last <= 0) return { still, box }
    const off = () => boxOf(canvas).top - box.top
    if (Math.abs(off()) > 0.25) {
      still.shift -= off()
      canvas.style.top = `${top + still.shift}px`
      boxes.delete(canvas)
      if (Math.abs(off()) > 1) return null
    }
    return { still, box }
  }
  const letGo = (view: ViewState) => {
    if (!view.still) return
    view.still.rail.remove()
    view.still = null
    setLayer(view, false)
  }

  const draw = (view: ViewState) => {
    if (lost) return
    const { host, optics, backing } = view
    if (!(host.offsetWidth > 1 && host.offsetHeight > 1) || !host.isConnected) return
    if (!backing.taken) settle(backing)
    const rect = boxOf(host)
    if (rect.width < 0.5 || rect.height < 0.5) {
      view.pending = true
      return
    }
    view.pending = false
    const now = performance.now()
    const shape = shapeOf(view, rect)
    const { w, h, scaleX, scaleY, dpr, bezel, ends } = shape

    const pull = optics.peak * 0.5
    const margin = snap(marginOf(optics, w, h) * Math.max(scaleX, scaleY))
    const own: Frame = backing.pin
      ? { element: backing.pin, kind: "pinned" }
      : { element: backing.scroller, kind: "content" }
    const [ox, oy] = offsetOf(own)
    // The part of the page some rows of the lens read (viewport, CSS px), on whole px of what the
    // glass itself moves with: it stays the same box of that content however far it is scrolled
    const read = (top: number, rows: number): Box => {
      const x = Math.floor(snap(rect.left + ox) - margin)
      const y = Math.floor(snap(rect.top + top * scaleY + oy) - margin)
      return {
        left: x - ox,
        top: y - oy,
        width: Math.ceil(snap(rect.right + ox) + margin) - x,
        height: Math.ceil(snap(rect.top + (top + rows) * scaleY + oy) + margin) - y,
      }
    }

    // Tall glass: only the rows near the screen, on several canvases
    // (Cut to an outline, it is one piece)
    const whole = optics.outline !== undefined
    const tall = view.panel && !whole && !view.live && h > STRIP * 1.25
    const screen = viewport()
    const far = view.ready ? 0 : distanceOf(view)
    const within = (room: number): [from: number, to: number] => [
      Math.max(0, Math.min(h, (screen.top - room - rect.top) / scaleY)),
      Math.max(0, Math.min(h, (screen.top + screen.height + room - rect.top) / scaleY)),
    ]
    const [from, to] = tall ? within(far + screen.height / 2) : [0, h]
    if (from >= to) return

    // Glass moving over its content by itself (a drawer following the finger)
    const moving = now < view.movingUntil
    const spot = view.lastSpot
    const sx = rect.left + ox
    const sy = rect.top + oy
    if (spot && (Math.abs(spot[0] - sx) > 0.75 || Math.abs(spot[1] - sy) > 0.75)) {
      // (Once: the page was laid out anew. Again right after: it is on its way)
      if (now - view.movedAt < 100) view.driftUntil = now + 1000
      view.movedAt = now
    }
    view.lastSpot = [sx, sy]
    // (While an animation takes it along, that tells nothing)
    if (now < view.carriedUntil) view.place = null
    const drifting = now < view.driftUntil

    const box = read(from, to - from)
    // Where the scroll goes on to until this is on the screen (see `leadOf`)
    const coming = backing.pin && !view.manual && !view.live ? leadOf({ element: backing.scroller, kind: "content" }) : REST
    const [cx, cy] = coming.map((way) => Math.max(-DRIFT_ROOM / 2, Math.min(DRIFT_ROOM / 2, -way)))
    const need: Box = {
      left: box.left + Math.min(0, cx),
      top: box.top + Math.min(0, cy),
      width: box.width + Math.abs(cx),
      height: box.height + Math.abs(cy),
    }
    // (A quarter of the pixels, and in WebKit the time a picture takes goes by its pixels)
    const sharp = view.live || optics.blur < SOFT_BLUR ? dpr : 1
    // Before what passes under it runs out, and not in the same frame as the picture of other pinned glass
    const run =
      backing.pin && slides(view, now) && now - lastPicture > SOON_PACE ? runs.get(backing.scroller ?? document) : undefined
    const soon = run && {
      left: need.left + Math.min(0, run.x * SOON),
      top: need.top + Math.min(0, run.y * SOON),
      width: need.width + Math.abs(run.x * SOON),
      height: need.height + Math.abs(run.y * SOON),
    }
    if (view.live || !backing.taken || backing.dpr < sharp || isDue(backing, now) || !reaches(backing, box, soon ?? need)) {
      const room = view.live ? 0 : drifting ? DRIFT_ROOM : moving ? MOVING_ROOM : 0
      const [a, b] = tall ? within(far + screen.height) : [0, h]
      // (Pinned glass on iOS will be cut to its rim)
      const plain = view.rim !== null || view.wasCut || (scrollsAhead && backing.pin !== null && canFrost(view))
      take(backing, read(a, b - a), room, sharp, view.live, plain)
    }
    cover(view, box, now, dpr)
    let { items, still, follows, ground } = itemsOf(backing, box, dpr)

    // What stays in place behind glass that scrolls goes on a canvas that stays in place too
    const held =
      still > 0 &&
      view.panel &&
      !whole &&
      !view.live &&
      !view.manual &&
      backing.holds &&
      optics.curvature === 0 &&
      !optics.openBottom &&
      Math.abs(scaleX - 1) + Math.abs(scaleY - 1) < 0.002 &&
      h >= bezel * 2 + HOLD_MIDDLE
        ? hold(view, rect, h)
        : null
    if (held) {
      const area = { ...held.box, top: held.box.top - margin, height: held.box.height + margin * 2, left: box.left, width: box.width }
      if (cover(view, area, now, dpr)) ({ items, still, follows, ground } = itemsOf(backing, box, dpr))
      paint(view, held.still, { ...shape, h: held.still.rows }, [
        {
          items: items.slice(0, still),
          ground,
          box: area,
          left: rect.left,
          top: held.box.top - held.still.top,
          part: 1,
        },
      ])
    } else if (view.still) letGo(view)

    // Does anything pass under it as the page scrolls?
    const passes = backing.areas.some(
      ({ frame: { element, kind } }) =>
        kind === "content" && (element !== backing.scroller || (backing.pin !== null && backing.scrolls))
    )
    if (scrollsAhead && passes && !held && now > view.carriedUntil && canFrost(view)) {
      cutToRim(view, shape)
      if (backing.pin && !backing.scroller) warmUp()
    } else uncut(view)

    const seen = (first: number, last: number) =>
      rect.top + last * scaleY > -FOLLOW_ROOM && rect.top + first * scaleY < screen.height + FOLLOW_ROOM
    view.follows =
      follows &&
      !backing.pin &&
      backing.scrolls &&
      (held ? seen(0, ends) || seen(h - ends, h) : seen(0, h))

    const lead = view.manual || view.live ? REST : leadOf(own)
    const drifts = (step: Step) => Math.abs(step[0] - lead[0]) + Math.abs(step[1] - lead[1]) > 0.1
    view.leads = items.some((item) => drifts(item.lead))

    // What rides with the glass, and all of it at its ends
    const wanted = new Set<string>()
    const strip = (name: string, top: number, rows: number, isEnd: boolean) => {
      wanted.add(name)
      const room = isEnd && held ? FOLLOW_ROOM + Math.min(screen.height / 2, scrollSpeed * 2) : screen.height / 2
      const [first, last] = tall ? within(far + room) : [0, h]
      if (top >= last || top + rows <= first) return
      // (The ends look as far into the glass as their bend pulls)
      const a = Math.max(0, top - pull)
      const b = Math.min(h, top + rows + pull)
      const pass = { box: read(a, b - a), left: rect.left, top: rect.top }
      const ahead = items.map((item) => moved(item, lead))
      const riding = ahead.slice(still)
      paint(
        view,
        stripOf(view, name, top, rows),
        shape,
        !held
          ? [{ ...pass, items: ahead, ground, part: 0 }]
          : [
              ...(isEnd ? [{ ...pass, items: ahead.slice(0, still), ground, part: 2 as const }] : []),
              ...(riding.length ? [{ ...pass, items: riding, ground: null, part: 0 as const }] : []),
            ]
      )
    }
    // Pinned over a page that scrolls by itself, it rides along with what passes under it
    const rides =
      timeline !== null &&
      passes &&
      (view.rim !== null || slides(view, now)) &&
      canFrost(view) &&
      !whole &&
      backing.pin !== null &&
      !backing.scroller &&
      h < screen.height / 2 &&
      stays(view, rect.top)
    if (rides) {
      for (const name of RIDING) wanted.add(name)
      const spill = spillOf(w)
      const [, way] = leadOf(PAGE)
      // (The page may stop right here: there have to be rows for that as well)
      const share = Math.min(1, (spill / 2 - SPILL_LEAST) / Math.max(1, Math.abs(way)))
      const going = way * share
      const behind = Math.round(Math.max(spill * (1 - SPILL_AHEAD), Math.abs(going) + SPILL_LEAST))
      const up = going < 0 ? behind : going > 0 ? spill - behind : spill / 2
      // On two canvases that take turns: what is drawn may be on the screen before the place it is
      // given, which waits for the end of the frame. So it is drawn on the one out of sight.
      const [a, b] = RIDING.map((name) => stripOf(view, name, -up, h + spill))
      const [front, back] = view.front === b ? [b, a] : [a, b]
      railOf(view)
      const aim = Math.max(0, Math.min(lengthOf(), window.scrollY)) - going
      // How far off was the last one in the end? (It is on time where the page has gone on by a frame.)
      const miss = view.front && going ? Math.abs(aim - view.aim) - Math.abs(going) / LEAD : 0
      const sure = 1 - Math.max(0, Math.min(1, (miss - MISS_LEAST) / (MISS_MOST - MISS_LEAST)))
      view.bend = Math.max(view.bend - BEND_OUT, Math.min(view.bend + BEND_IN, sure))
      if (view.bend < 1) view.leads = true
      view.aim = aim
      const pass = {
        items: items.map((item) =>
          moved({ ...item, lead: [item.lead[0], item.lead[1] * share], clipLead: [item.clipLead[0], item.clipLead[1] * share] }, lead)
        ),
        ground,
        box: read(-up, h + spill),
        left: rect.left,
        top: rect.top,
        part: 0 as const,
        bend: Math.round(view.bend * 24) / 24,
      }
      // (It is put where the page will be, `going` further on)
      const shown = shownTo(view, rect).map((y) => y + going - rect.top)
      if (paint(view, back, shape, [pass], front)) {
        place(view, back, aim, shown, h)
        if (front.clip) front.clip.style.top = `${-RIDE}px`
        view.front = back
        view.spare = [up, spill - up]
      } else place(view, front, aim, shown, h)
    } else if (held && ends * 2 < h) {
      strip("start", 0, ends, true)
      strip("end", h - ends, ends, true)
      if (items.length > still) {
        for (let top = ends; top < h - ends; top += STRIP) strip(`at ${top}`, top, Math.min(STRIP, h - ends - top), false)
      }
    } else if (tall) {
      for (let top = 0; top < h; top += STRIP) strip(`at ${top}`, top, Math.min(STRIP, h - top), !!held)
    } else strip("all", 0, h, true)
    for (const name of view.strips.keys()) if (!wanted.has(name)) dropStrip(view, name)
  }

  /* --------------------------------- Atlas -------------------------------- */

  // Every view of a frame is drawn into its own part of the shared canvas and
  // copied out at the end: one wait for the GPU per frame, not one per view.
  const MAX_ATLAS = Math.min(4096, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number)
  glCanvas.width = glCanvas.height = Math.min(2048, MAX_ATLAS)
  let atlasX = 0
  let atlasY = 0
  let rowHeight = 0
  const copies: {
    view: ViewState
    canvas: HTMLCanvasElement
    x: number
    y: number
    w: number
    h: number
  }[] = []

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

  /** The frame in which the shared canvas was last copied out (iOS). */
  let spentIn: CSSNumberish | null = null
  /**
   * iOS waits for the GPU, 50 ms and more, whenever something is drawn on the shared canvas after it was
   * copied out in the same frame. So it is copied out once a frame there: what comes later is drawn in
   * the next one.
   */
  const isSpent = () => scrollsAhead && spentIn !== null && spentIn === document.timeline.currentTime
  /** Is there room left on it for all that this glass may draw now? */
  const fits = (view: ViewState) => {
    if (!scrollsAhead) return true
    if (isSpent()) return false
    if (!copies.length) return true
    const { host, optics, still, rail, backing } = view
    const { w, h, dpr, ends } = shapeOf(view, boxOf(host))
    const density = Math.min(dpr, view.maxDpr)
    const holding = still !== null || (view.panel && !backing.pin && optics.curvature === 0 && h > HOLD_MIDDLE)
    const parts = rail
      ? [h + spillOf(w)]
      : holding
        ? [still?.rows ?? Math.min(window.innerHeight, h + HOLD_ROOM * 2), ends, ends]
        : [h]
    const cw = Math.round(w * density)
    let [x, y, row] = [atlasX, atlasY, rowHeight]
    return parts.every((rows) => {
      const ch = Math.round(rows * density)
      if (x + cw > glCanvas.width) [x, y, row] = [0, y + row, 0]
      if (x + cw > glCanvas.width || y + ch > glCanvas.height) return false
      x += cw
      row = Math.max(row, ch)
      return true
    })
  }
  /** For how many frames in a row it was too small. */
  let crowded = 0

  let pixels = new Uint8Array(0)
  /**
   * Glass its owner turns into an image (text fields): all of it is read from the GPU at once, as
   * every read waits for the GPU to finish, and put onto the canvases from memory.
   */
  const readBack = (read: typeof copies) => {
    const began = performance.now()
    const left = Math.min(...read.map(({ x }) => x))
    const top = Math.min(...read.map(({ y }) => y))
    const width = Math.max(...read.map(({ x, w }) => x + w)) - left
    const height = Math.max(...read.map(({ y, h }) => y + h)) - top
    if (pixels.length < width * height * 4) pixels = new Uint8Array(width * height * 4)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.readPixels(left, glCanvas.height - top - height, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    for (const { view, canvas, x, y, w, h } of read) {
      const ctx = canvas.getContext("2d", { willReadFrequently: true })
      if (!ctx) continue
      const image = ctx.createImageData(w, h)
      const { data } = image
      for (let row = 0; row < h; row++) {
        // (The GPU's rows start at the bottom)
        const from = ((top + height - 1 - (y + row)) * width + x - left) * 4
        data.set(pixels.subarray(from, from + w * 4), row * w * 4)
      }
      for (let i = 3; i < data.length; i += 4) {
        const alpha = data[i]
        if (alpha === 255 || alpha === 0) continue
        for (let c = i - 3; c < i; c++) data[c] = (data[c] * 255) / alpha
      }
      ctx.putImageData(image, 0, 0)
      view.onFrame?.(canvas)
    }
    const cost = (performance.now() - began) / read.length
    for (const { view } of read) view.backing.readCost = cost
  }

  /** Copies everything drawn since the last flush onto its own canvas. */
  function flush() {
    if (copies.length) spentIn = document.timeline.currentTime
    const read = copies.filter(({ view }) => view.onFrame)
    if (read.length) readBack(read)
    for (const { view, canvas, x, y, w, h } of copies) {
      const ctx = view.onFrame ? null : canvas.getContext("2d")
      if (!ctx) continue
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(glCanvas, x, y, w, h, 0, 0, w, h)
    }
    for (const { view } of copies) {
      if (view.ready) continue
      view.ready = true
      // (In this same frame, for what is painted above the canvas)
      view.canvas.dataset.ready = ""
      if (view.lens) view.lens.dataset.ready = ""
      view.onReady?.()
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
  /** `started`: when the frame began, for a tick that comes with one. */
  function tick(started?: number) {
    frame = 0
    forget()
    const now = performance.now()
    if (beating && now - lastTick > STALL) stalledAt = now
    lastTick = now
    beating = false
    if (scrollsAhead) missed()
    let moving = findMoving(now)
    const follows = followed
    let hasDirty = false
    for (const view of views) {
      if (view.backing.dirty) hasDirty = true
      if (view.movingUntil > now) {
        view.pending = true
        moving = true
      }
    }
    // Frost first, and on the screen right away: whatever else there is to draw comes in the next frame
    let frosts = false
    for (const view of views) {
      const isHollow = view.ready && !view.frosted && canFrost(view) && hollow(view)
      if (!isHollow && !(slides(view, now) && outruns(view, now))) continue
      frost(view, isHollow || view.rail !== null)
      frosts = true
    }
    // (iOS: the system takes the fade over at the end of the frame after it was started, which has to come soon)
    const handsOver = fading && scrollsAhead
    fading = frosts
    if (frosts || handsOver) {
      beating = true
      schedule()
      return
    }
    const sorted =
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
    // (On iOS pinned glass, which shows none of the others, comes first: not all may fit in this frame)
    const ordered = scrollsAhead ? [...sorted].sort((a, b) => Number(b.rim !== null) - Number(a.rim !== null)) : sorted
    if (crowded > CROWDED && glCanvas.height < MAX_ATLAS) {
      glCanvas.height = Math.min(MAX_ATLAS, glCanvas.height + 1024)
      crowded = 0
    }
    let isLeft = false
    // The faster the scroll, the further ahead glass has to be ready for the next frames
    const room = FOLLOW_ROOM + Math.min(window.innerHeight / 2, scrollSpeed * 2)
    const soon = Math.max(room, window.innerHeight * AHEAD)
    const ahead: [far: number, view: ViewState][] = []
    const step = (view: ViewState) => {
      // Glass its owner moves frame by frame is drawn by the owner (`render()`),
      // once ahead of time so the first press does not pay for warming up
      if (view.manual ? view.ready || view.live : !(view.backing.dirty || view.pending || view.live)) return
      // Invisible for now, it waits (where pictures are slow, as frost: that is right from the
      // first frame on, wherever the page is by then)
      if (canFrost(view) && (scrollsAhead || isSlow(view))) {
        if (!view.backing.taken) settle(view.backing)
        view.unseen = view.backing.pin !== null && getComputedStyle(view.host).opacity === "0"
      } else view.unseen = false
      if (view.unseen && !view.frosted) {
        if (isSlow(view)) frost(view)
        // (Drawn once, and once more to be cut to its rim)
        else if (view.ready && (view.rim || now < view.carriedUntil)) return
      }
      // (A riding lens is right in the middle of a scroll as well)
      if (view.frosted && (view.unseen || (!view.rail && waits(view, now)))) return
      const reach = view.ready ? room : soon
      const { away } = view
      if (away && away.far - (travelled - away.at) > reach) return
      const far = distanceOf(view)
      view.away = far > reach ? { far, at: travelled } : null
      if (far <= room && !view.manual) {
        if (!fits(view)) {
          isLeft = view.pending = true
          return
        }
        // It has been on the screen as frost already: the lens fades in over that
        if (!view.ready && !view.frosted && far <= 0 && now - view.born > ANIMATION_WINDOW && canFrost(view)) frost(view)
        draw(view)
        if (!view.pending && !view.frosted) tether(view)
        // (Not while a picture is still waiting for the page to settle)
        if (view.frosted && !view.pending && !chainOf(view.backing).some(({ dirty }) => dirty) && !hollow(view) && !(view.rail && springs())) thaw(view)
      } else {
        // Off screen: drawn once it comes back, the first time ahead of that
        view.follows = false
        if (!view.ready) ahead.push([far, view])
      }
    }
    // Glass that is read back goes first, while the GPU has nothing else to finish before it
    for (const view of ordered) if (view.onFrame) step(view)
    if (copies.length) flush()
    for (const view of ordered) if (!view.onFrame) step(view)
    if (ahead.length) {
      const until = Math.max(now + AHEAD_BUDGET, performance.now() + 2)
      ahead.sort((a, b) => a[0] - b[0])
      for (const [far, view] of ahead) {
        if (far > soon) break
        if (performance.now() > until || !fits(view)) {
          schedule()
          break
        }
        draw(view)
      }
    }
    flush()
    if (follows) {
      spent = performance.now() - now
      credit -= spent
    }
    dropUnused()
    trimPool()
    keepPace(now, started)
    crowded = isLeft ? crowded + 1 : 0
    if (isLeft) moving = true
    for (const view of views) {
      if (!view.leads) continue
      view.leads = false
      view.pending = moving = true
    }
    for (const view of views) {
      if (view.frosted && !view.unseen && waits(view, now)) moving = true
    }
    beating = moving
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
   * A browser scrolls the page by itself and shows it before any script has drawn the glass for the
   * new offset: for that frame, a wallpaper that stands still would move along inside the glass, and
   * jump back in the next. A background attached to the viewport tells it that the page looks
   * different at every offset, so it shows a scroll together with what was drawn for it (Chromium,
   * Safari on the Mac). This box has no size and paints nothing; it takes two layers, as a single
   * one is left to the compositor. It is only there while such glass is on screen, and not where
   * the page is too busy to keep up: smooth scrolling comes first then.
   */
  let pacer: HTMLElement | null = null
  let late = 0
  let lateCount = 0
  let freeUntil = 0
  let lastFollowed = 0
  const keepPace = (now: number, started: number | undefined) => {
    if (pacer && started !== undefined && now - lastScroll < 50) {
      late += performance.now() - started
      if (++lateCount === 16) {
        if (late / lateCount > PACE_LIMIT) freeUntil = now + PACE_RETRY
        late = lateCount = 0
      }
    }
    let follows = false
    for (const view of views) follows ||= view.follows
    if (follows) lastFollowed = now
    if (now < freeUntil || (!follows && now - lastFollowed > 1000)) {
      pacer?.remove()
      pacer = null
    } else if (follows && !pacer) {
      pacer = document.createElement("span")
      pacer.setAttribute("data-liquid-gl", "")
      pacer.setAttribute("aria-hidden", "true")
      const none = "linear-gradient(transparent,transparent)"
      pacer.style.cssText = `position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;background:${none} fixed,${none}`
      document.body.append(pacer)
      late = lateCount = 0
    }
  }

  /** Lets go of pinned boxes no glass lies over any more. */
  const dropUnused = () => {
    if (!pinned.size) return
    const used = new Set<Picture>()
    const collect = (backing: Backing) => {
      for (const layer of backing.layers) used.add(layer.picture)
    }
    for (const view of views) collect(view.backing)
    scrollers.forEach(collect)
    for (const [key, pin] of pinned) {
      if (used.has(pin.picture)) continue
      dropPicture(pin.picture)
      pinned.delete(key)
    }
  }

  /** Is there a new picture of something moving in this frame? */
  let followed = false
  let credit = 0
  let credited = 0
  /** What the last frame with new pictures of something moving took this thread, ms (0: there were none in it). */
  let spent = 0
  /**
   * What moves is followed as fast as the page can afford, all glass together: the pictures that
   * are the oldest come first, for as long as the time lasts that has been earned since. A frame
   * that comes late was held up by the last ones as well, if not here, then on the GPU.
   */
  const takeTurns = (waiting: Set<Backing>, now: number) => {
    const gap = now - credited
    const held = spent && Math.max(0, gap - LATE_FRAME - spent)
    credit = Math.max(-ALIVE_DEBT, Math.min(ALIVE_CREDIT, credit + gap * ALIVE_SHARE - held))
    credited = now
    spent = 0
    let left = credit
    for (const backing of [...waiting].sort((a, b) => a.takenAt - b.takenAt)) {
      if (left <= 0) break
      if (now - backing.takenAt < (backing.readCost ? ALIVE_READ_PACE : ALIVE_PACE)) continue
      backing.turn = true
      left -= backing.cost + backing.readCost
    }
    return left < credit
  }

  /**
   * Finds what is moving right now: animations keep the glass behind or in front of which they run
   * up to date, frame by frame, for as long as they run. Tells whether anything does.
   */
  const findMoving = (now: number) => {
    const backings = new Set<Backing>(scrollers.values())
    for (const view of views) backings.add(view.backing)
    let any = false
    for (const backing of backings) {
      backing.alive = backing.videos.some((video) => !video.paused && !video.ended)
      backing.turn = false
    }
    for (const pin of pinned.values()) pin.alive = false
    const targets = new Set<Element>()
    for (const { playState, timeline, effect } of document.getAnimations?.() ?? []) {
      // (One that a scroll drives only moves with it)
      if (playState !== "running" || (timeline !== document.timeline && now - lastScroll > 100)) continue
      const target = effect instanceof KeyframeEffect && !effect.pseudoElement ? effect.target : null
      if (target && !isOwn(target)) targets.add(target)
    }
    for (const target of targets) {
      for (const backing of backings) backing.alive ||= backing.taken && shows(backing, target)
      for (const pin of pinned.values()) pin.alive ||= pin.frame.element.contains(target)
    }
    const waiting = new Set<Backing>()
    for (const view of views) {
      if (view.manual || (view.away && view.ready) || view.unseen || (view.frosted && waits(view, now))) continue
      const seen = chainOf(view.backing)
      const follows =
        seen.some(({ alive }) => alive) ||
        seen.some(({ layers }) =>
          layers.some(({ frame: { element, kind } }) => kind !== "content" && element && pinnedOf(element, kind).alive)
        ) ||
        [...targets].some((target) => target.contains(view.host))
      if (!follows) continue
      view.pending = any = true
      for (const backing of seen) if (backing.alive) waiting.add(backing)
    }
    followed = takeTurns(waiting, now)
    return any
  }

  /**
   * An animation or transition on the glass or around it (an overlay sliding or
   * scaling in, a drawer following the finger) moves the glass without telling
   * anyone: it is drawn every frame for a while, and once more when it ends.
   */
  const onMotion = (event: Event) => {
    const moved = event.target
    if (!(moved instanceof Element) || isOwn(moved)) return
    const ending = event.type.endsWith("end") || event.type.endsWith("cancel")
    const now = performance.now()
    // (One that starts is followed from the next frame on, see `findMoving`)
    let any = !ending
    forget()
    for (const view of views) {
      const { backing } = view
      if (moved.contains(view.host)) {
        view.movingUntil = ending ? Math.max(view.movingUntil, now + 50) : now + ANIMATION_WINDOW
        if (moved !== view.host) {
          view.carriedUntil = view.movingUntil
          uncut(view)
        }
        view.pending = true
        view.away = null
        // Its own background is part of the picture
        if (ending && moved === backing.target) backing.dirty = true
        any = true
      } else if (ending && backing.taken && !backing.dirty && !backing.target.contains(moved)) {
        // Something behind the glass looks different now (a row lit up under the pointer)
        if (!shows(backing, moved)) continue
        backing.dirty = view.pending = true
        any = true
      }
    }
    if (any) schedule()
  }
  /** A video behind the glass starts, or shows another frame. */
  const onVideo = ({ target }: Event) => {
    if (!(target instanceof HTMLVideoElement)) return
    forget()
    const check = (backing: Backing) => {
      if (backing.taken && shows(backing, target)) backing.dirty = true
    }
    scrollers.forEach(check)
    for (const view of views) {
      check(view.backing)
      view.pending = true
    }
    schedule()
  }
  const VIDEO_EVENTS = ["play", "seeked", "loadeddata"]
  const MOTION_EVENTS = [
    "transitionrun",
    "transitionend",
    "transitioncancel",
    "animationstart",
    "animationend",
    "animationcancel",
  ]

  /* ------------------------------ Invalidation ---------------------------- */

  /**
   * Draws right away. Sizes are reported after layout and before the frame is painted: new glass
   * (an opening menu) already has its lens in the first frame, and resized glass keeps up.
   */
  const drawNow = () => {
    if (isSpent()) {
      schedule()
      return
    }
    cancelAnimationFrame(frame)
    tick()
  }
  const resize = new ResizeObserver((entries) => {
    for (const entry of entries) {
      for (const view of views) {
        if (view.host !== entry.target) continue
        view.pending = true
        view.away = null
      }
    }
    drawNow()
  })

  let lastLayout = -Infinity
  /** Sizes of the boxes the glass is in, and how many pieces of glass are in each. */
  const around = new Map<Element, { users: number; size: string }>()
  const layout = new ResizeObserver((entries) => {
    let any = false
    for (const { target: box, contentRect } of entries) {
      const entry = around.get(box)
      if (!entry) continue
      const size = `${Math.round(contentRect.width)}x${Math.round(contentRect.height)}`
      const before = entry.size
      entry.size = size
      if (!before || before === size) continue
      // Laid out anew: what is behind the glass in there may have moved under it
      for (const view of views) {
        if (!box.contains(view.host)) continue
        if (!view.host.contains(box)) view.backing.dirty = true
        view.pending = any = true
      }
      for (const [scroller, outer] of scrollers) {
        if (box.contains(scroller)) outer.dirty = any = true
      }
    }
    if (!any) return
    lastLayout = performance.now()
    for (const view of views) view.away = null
    drawNow()
  })
  const watch = (host: Element) => {
    const boxes: Element[] = []
    for (let el = host.parentElement; el; el = el.parentElement) {
      boxes.push(el)
      const entry = around.get(el)
      if (entry) entry.users++
      else {
        around.set(el, { users: 1, size: "" })
        layout.observe(el)
      }
    }
    return boxes
  }
  const unwatch = (el: Element) => {
    const entry = around.get(el)
    if (!entry || --entry.users > 0) return
    around.delete(el)
    layout.unobserve(el)
  }

  let lastScroll = -Infinity
  /** CSS px between the last two scroll events, and all of them together. */
  let scrollSpeed = 0
  let travelled = 0
  const scrolled = new WeakMap<Element | Document, [x: number, y: number]>()
  let settleTimer = 0
  /** Draws once more when the page has come to rest, for pictures that were kept. */
  function settleLater() {
    if (settleTimer) return
    const now = performance.now()
    const rest = Math.max(lastScroll + SCROLL_SETTLE, lastLayout + LAYOUT_SETTLE) - now
    settleTimer = window.setTimeout(() => {
      settleTimer = 0
      const now = performance.now()
      if (now - lastScroll < SCROLL_SETTLE) {
        settleLater()
        return
      }
      scrollSpeed = 0
      for (const view of views) {
        view.pending = true
        view.away = null
      }
      schedule()
    }, Math.max(16, rest + 1))
  }
  const onScroll = (event: Event) => {
    const from = event.target instanceof Element ? event.target : document
    const scroller =
      from === document || from === document.documentElement || from === document.body
        ? null
        : (from as Element)
    onScrolled(scroller)
  }
  const scrollOf = (scroller: Element | null): [x: number, y: number] =>
    scroller ? [scroller.scrollLeft, scroller.scrollTop] : [window.scrollX, window.scrollY]
  /** iOS moves the page for a good many frames without an event where this thread is busy: looked for in every frame. */
  const missed = () => {
    for (const scroller of [null, ...scrollers.keys()]) {
      const before = scrolled.get(scroller ?? document)
      if (!before) continue
      const [x, y] = scrollOf(scroller)
      if (Math.abs(x - before[0]) + Math.abs(y - before[1]) > 0.1) onScrolled(scroller)
    }
  }
  const onScrolled = (scroller: Element | null) => {
    const now = performance.now()
    const since = now - lastScroll
    lastScroll = now
    const at = scrollOf(scroller)
    const before = scrolled.get(scroller ?? document)
    scrolled.set(scroller ?? document, at)
    scrollSpeed = before ? Math.max(Math.abs(at[0] - before[0]), Math.abs(at[1] - before[1])) : 0
    // (Out of rest, the first step took a frame)
    const took = since > 100 ? 16 : Math.max(8, since)
    runs.set(scroller ?? document, before ? { x: (at[0] - before[0]) / took, y: (at[1] - before[1]) / took } : { x: 0, y: 0 })
    // (The first scroll of a box: from anywhere)
    if (before) travelled += scrollSpeed
    else for (const view of views) view.away = null
    // A picture of things that now moved against each other is no good any more
    const part = (backing: Backing) => {
      if (backing.mixed.has(scroller)) backing.dirty = backing.urgent = true
    }
    for (const view of views) {
      part(view.backing)
      // The rest ride along; glass that moved is put together and drawn again
      view.pending = true
      if (slidesOver(view, scroller)) view.slidAt = lastScroll
    }
    scrollers.forEach(part)
    for (const pin of pinned.values()) {
      if (pin.mixed.has(scroller)) pin.dirty = true
    }
    settleLater()
    tidy()
    // Scroll events come before the animation callbacks of the same frame: the glass is
    // drawn for the very offset that frame shows
    schedule()
  }
  const invalidateAll = () => {
    for (const view of views) {
      view.backing.dirty = true
      view.away = null
    }
    for (const outer of scrollers.values()) outer.dirty = true
    for (const pin of pinned.values()) pin.dirty = true
    schedule()
  }

  const isOwn = (node: Node) =>
    node instanceof Element && node.closest("[data-liquid-gl]") !== null

  /** `node` comes after `el` in the document and does not hold it: painted over it. */
  const follows = (el: Element, node: Node) =>
    (el.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 &&
    !node.contains(el)

  const meets = (r: DOMRect, areas: Backing["areas"]) =>
    areas.some((area) => {
      const [x, y] = offsetOf(area.frame)
      return (
        r.right + x > area.left &&
        r.left + x < area.left + area.width &&
        r.bottom + y > area.top &&
        r.top + y < area.top + area.height
      )
    })

  /** Is `node` part of something pinned that lies over `el` (a bar over the page)? No picture of what is behind `el` has it. */
  const isOver = (node: Element, el: Element) => {
    let around = pins.get(node)
    if (!around) {
      pins.set(node, (around = []))
      for (let box: Element | null = node; box; box = box.parentElement) {
        if (isPinned(getComputedStyle(box))) around.push(box)
      }
    }
    return around.some((pin) => {
      if (pin.contains(el) || el.contains(pin)) return false
      let known = over.get(pin)
      if (!known) over.set(pin, (known = new Map()))
      let is = known.get(el)
      if (is === undefined) known.set(el, (is = !paintsBefore(pin, el)))
      return is
    })
  }

  /** Is `node` something behind `backing.target`, as far as its box and its place in the page tell? */
  const shows = ({ target, pin, scroller, areas }: Backing, node: Element) =>
    areas.length > 0 &&
    !target.contains(node) &&
    !node.contains(target) &&
    (pin !== null || !follows(target, node)) &&
    (!scroller || scroller.contains(node)) &&
    meets(boxOf(node), areas) &&
    !isOver(node, target)

  /** Added without moving anything on the page: overlays and their empty containers. */
  const overlays = new WeakSet<Node>()
  const takesNoRoom = (node: Node) => {
    if (!(node instanceof Element)) return node.nodeType === Node.COMMENT_NODE
    if (!node.isConnected) return false
    const { display, position } = getComputedStyle(node)
    if (display === "none" || position === "fixed" || position === "absolute") return true
    const rect = node.getBoundingClientRect()
    return display !== "contents" && rect.width * rect.height === 0
  }

  /** Set on whole parts of the page while an overlay is open; nothing looks different for it. */
  const UNSEEN = /^(inert|aria-hidden|data-base-ui-|data-floating-ui-|data-liquid-frost)/

  const mutations = new MutationObserver((records) => {
    // Each changed element, and whether only its inline style changed
    const changed = new Map<Element, boolean>()
    const note = (node: Node, styleOnly: boolean) => {
      const element = node instanceof Element ? node : node.parentElement
      if (!element || isOwn(element)) return
      changed.set(element, (changed.get(element) ?? true) && styleOnly)
    }
    /** Boxes an overlay was taken out of, and what stood before it. */
    const emptied: { parent: Element; before: Node | null }[] = []
    for (const record of records) {
      if (record.type === "childList") {
        const parent = record.target as Element
        for (const node of record.addedNodes) {
          if (isOwn(node)) continue
          // An overlay added to <body> lies over the glass and moves nothing: only it is looked at
          if (takesNoRoom(node)) overlays.add(node)
          else note(parent, false)
          note(node, false)
        }
        for (const node of record.removedNodes) {
          if (isOwn(node) || isOwn(parent)) continue
          if (overlays.has(node)) emptied.push({ parent, before: record.previousSibling })
          else note(parent, false)
        }
      } else if (record.attributeName === "style" && layered.has(record.target)) {
        continue
      } else if (record.attributeName === null || !UNSEEN.test(record.attributeName)) {
        note(record.target, record.attributeName === "style")
      }
    }
    layered.clear()
    if (!changed.size && !emptied.length) return
    forget()

    /** Has something changed that is in the pictures behind `backing.target`? */
    const check = (backing: Backing) => {
      const { target: el, pin, scroller, taken } = backing
      if (backing.dirty || !taken) return
      for (const [node, styleOnly] of changed) {
        if (!node.isConnected || (node !== el && el.contains(node))) continue
        if (!pin && follows(el, node)) continue
        if (node.contains(el)) {
          // (A script that only moves the glass, or an overlay around it, changes no picture)
          if (styleOnly) continue
          backing.dirty = true
          return
        }
        if (scroller && !scroller.contains(node)) continue
        if (meets(boxOf(node), backing.areas) && !isOver(node, el)) {
          backing.dirty = true
          return
        }
      }
      for (const { parent, before } of emptied) {
        if (el.contains(parent) || (scroller && !scroller.contains(parent))) continue
        if (!pin) {
          // It stood after the glass: over it
          if (before ? before.contains(el) || follows(el, before) : follows(el, parent)) continue
        }
        if (
          parent.contains(el) ||
          !parent.isConnected ||
          (meets(boxOf(parent), backing.areas) && !isOver(parent, el))
        ) {
          backing.dirty = true
          return
        }
      }
    }
    scrollers.forEach(check)
    for (const view of views) {
      if (!view.live) check(view.backing)
      // Whatever changed may have moved the glass: it is drawn again if it did
      view.pending = true
      view.away = null
    }
    for (const { frame, dirty } of pinned.values()) {
      if (dirty) continue
      const { element, kind } = frame
      const touches = (node: Element) =>
        node.contains(element) || (kind === "pinned" && element.contains(node))
      if ([...changed.keys()].some(touches) || emptied.some(({ parent }) => element.contains(parent))) {
        pinnedOf(element, kind as "pinned" | "attached").dirty = true
      }
    }
    schedule()
  })

  let listening = false
  const listen = (on: boolean) => {
    if (on === listening) return
    listening = on
    if (on) {
      scrolled.set(document, [window.scrollX, window.scrollY])
      addEventListener("scroll", onScroll, { capture: true, passive: true })
      for (const type of MOTION_EVENTS) document.addEventListener(type, onMotion, true)
      for (const type of VIDEO_EVENTS) document.addEventListener(type, onVideo, true)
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
      for (const type of VIDEO_EVENTS) document.removeEventListener(type, onVideo, true)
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
    const prepared = prepare()
    if (!prepared) return
    gpu = prepared
    lost = false
    // Textures are gone: every picture is taken again on the next frame
    const reset = (backing: Backing) => {
      for (const picture of backing.pictures) picture.tex = null
      backing.taken = false
      backing.dirty = true
    }
    outlines = null
    for (const view of views) {
      reset(view.backing)
      view.cut = null
      for (const strip of view.strips.values()) strip.key = ""
      if (view.still) view.still.key = ""
      view.pending = true
    }
    pool.length = 0
    scrollers.forEach(reset)
    for (const pin of pinned.values()) {
      pin.picture.tex = null
      pin.taken = false
    }
    schedule()
  })

  return {
    register({
      canvas,
      host,
      surface,
      lens = null,
      onFrost,
      optics,
      maxDpr = MAX_DPR,
      live = false,
      manual = false,
      onReady,
      onFrame,
    }) {
      const view: ViewState = {
        canvas,
        host,
        lens,
        onFrost,
        slidAt: -Infinity,
        frosted: false,
        fade: null,
        tether: null,
        rail: null,
        course: 0,
        front: null,
        spare: [0, 0],
        aim: 0,
        bend: 1,
        place: null,
        rim: null,
        wasCut: false,
        carriedUntil: performance.now() + ANIMATION_WINDOW,
        unseen: false,
        born: performance.now(),
        panel: !!surface,
        optics,
        maxDpr,
        live,
        manual,
        onReady,
        onFrame,
        ready: false,
        movingUntil: 0,
        lastSpot: null,
        movedAt: -Infinity,
        driftUntil: 0,
        pending: true,
        away: null,
        backing: surface ? newBacking(surface, "background") : newBacking(host, undefined),
        cut: null,
        strips: new Map(),
        still: null,
        follows: false,
        leads: false,
        version: 0,
      }
      views.add(view)
      resize.observe(host)
      const watched = watch(host)
      listen(true)
      schedule()
      // Once whatever opened it is over, its lens may be cut to the rim
      const settled = scrollsAhead
        ? window.setTimeout(() => {
            view.pending = true
            schedule()
          }, ANIMATION_WINDOW + 50)
        : 0
      return {
        setOptics(next) {
          view.optics = next
          view.version++
          view.pending = true
          schedule()
        },
        invalidate() {
          view.backing.dirty = true
          schedule()
        },
        render() {
          forget()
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
          clearTimeout(settled)
          if (!views.size) {
            clearTimeout(warmTimer)
            warmTimer = 0
            warm = null
            dropPicture(rehearsal)
          }
          if (!views.size) {
            pacer?.remove()
            pacer = null
          }
          resize.unobserve(host)
          watched.forEach(unwatch)
          free(view)
          view.fade?.cancel()
          view.tether?.animation.cancel()
          uncut(view)
          delete host.dataset.liquidFrost
          delete canvas.dataset.ready
          if (lens) delete lens.dataset.ready
          if (!views.size) listen(false)
        },
      }
    },
  }
}

/** The one WebGL2 context all glass of the page is drawn with (`null`: there is none to be had). */
function getEngine() {
  if (engine === undefined) {
    try {
      engine = createEngine()
    } catch {
      engine = null
    }
  }
  return engine
}

/* -------------------------------------------------------------------------- */
/* React                                                                      */
/* -------------------------------------------------------------------------- */

export interface UseLiquidGlOptions {
  /** Draw with WebGL2 at all. */
  enabled: boolean
  /**
   * The element whose backdrop the glass shows, with its own background in it, when that is not
   * `host` itself (a glass layer inside a card shows what is behind the card).
   */
  surface?: Element | null
  /**
   * The element that holds all of the lens (its canvas and what is painted above it). Where the
   * lens cannot keep up with what scrolls under the glass, the host gets `data-liquid-frost` and has
   * to show frost, over which the engine cuts this element to its rim, or fades it out and in.
   */
  lens?: HTMLElement | null
  /** Told when frost takes over from a lens without such an element, and when it is done. */
  onFrost?: (frosted: boolean) => void
  /** Most px its canvas has per CSS px. @default 2 */
  maxDpr?: number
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
  { enabled, surface = null, lens = null, onFrost, maxDpr, manual = false, onFrame }: UseLiquidGlOptions
) {
  const viewRef = React.useRef<LiquidGlView | null>(null)
  const [ready, setReady] = React.useState(false)
  const opticsRef = React.useRef(optics)
  opticsRef.current = optics
  const hasOptics = optics !== null
  const onFrameRef = React.useRef(onFrame)
  onFrameRef.current = onFrame
  const isRead = onFrame !== undefined
  const onFrostRef = React.useRef(onFrost)
  onFrostRef.current = onFrost
  const isTold = onFrost !== undefined

  React.useLayoutEffect(() => {
    const initial = opticsRef.current
    if (!enabled || !canvas || !host || !initial) return
    const engine = getEngine()
    if (!engine) return
    const view = engine.register({
      canvas,
      host,
      surface,
      lens,
      onFrost: isTold ? (frosted) => onFrostRef.current?.(frosted) : undefined,
      optics: initial,
      maxDpr,
      manual,
      onReady: () => setReady(true),
      // (Only where it is asked for: such glass is read back from the GPU)
      onFrame: isRead ? (drawn) => onFrameRef.current?.(drawn) : undefined,
    })
    viewRef.current = view
    return () => {
      view.dispose()
      viewRef.current = null
      setReady(false)
    }
  }, [canvas, enabled, hasOptics, host, isRead, isTold, lens, manual, maxDpr, surface])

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
