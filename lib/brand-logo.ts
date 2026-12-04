import {
  isLiquidGlassAccentPreset,
  type LiquidGlassAccent,
  type LiquidGlassAccentPreset,
} from '@/components/ui/liquid-glass-provider';

export interface BrandLogoPalette {
  from: string;
  via: string;
  to: string;
  drop: string;
  arc: string;
}

export const BRAND_LOGO_PALETTES: Record<
  LiquidGlassAccentPreset,
  { light: BrandLogoPalette; dark: BrandLogoPalette }
> = {
  blue: {
    light: {
      from: '#5AC8FA',
      via: '#0A84FF',
      to: '#0055D4',
      drop: '#E0F2FE',
      arc: '#0A84FF',
    },
    dark: {
      from: '#64D2FF',
      via: '#0A84FF',
      to: '#0058D6',
      drop: '#E0F2FE',
      arc: '#0A84FF',
    },
  },
  purple: {
    light: {
      from: '#E879F9',
      via: '#CB30E0',
      to: '#8E1FA8',
      drop: '#FAE8FF',
      arc: '#CB30E0',
    },
    dark: {
      from: '#F08BFF',
      via: '#DB34F2',
      to: '#9D24BA',
      drop: '#FAE8FF',
      arc: '#DB34F2',
    },
  },
  pink: {
    light: {
      from: '#FF8AC2',
      via: '#F74F9E',
      to: '#C4256F',
      drop: '#FCE7F3',
      arc: '#F74F9E',
    },
    dark: {
      from: '#FF94C8',
      via: '#F74F9E',
      to: '#CE2B77',
      drop: '#FCE7F3',
      arc: '#F74F9E',
    },
  },
  red: {
    light: {
      from: '#FF7B70',
      via: '#FF383C',
      to: '#C81D25',
      drop: '#FEE2E2',
      arc: '#FF383C',
    },
    dark: {
      from: '#FF857A',
      via: '#FF4245',
      to: '#D4222A',
      drop: '#FEE2E2',
      arc: '#FF4245',
    },
  },
  orange: {
    light: {
      from: '#FFC069',
      via: '#FF8D28',
      to: '#D95B00',
      drop: '#FFEDD5',
      arc: '#FF8D28',
    },
    dark: {
      from: '#FFC775',
      via: '#FF9230',
      to: '#E06306',
      drop: '#FFEDD5',
      arc: '#FF9230',
    },
  },
  yellow: {
    light: {
      from: '#FFD447',
      via: '#F5A600',
      to: '#C97600',
      drop: '#FEF3C7',
      arc: '#D98A00',
    },
    dark: {
      from: '#FFE04D',
      via: '#F5B400',
      to: '#C97A00',
      drop: '#FEF9C3',
      arc: '#D99200',
    },
  },
  green: {
    light: {
      from: '#6BE585',
      via: '#34C759',
      to: '#16913B',
      drop: '#DCFCE7',
      arc: '#24A148',
    },
    dark: {
      from: '#72EC8C',
      via: '#30D158',
      to: '#189C41',
      drop: '#DCFCE7',
      arc: '#28B04F',
    },
  },
  graphite: {
    light: {
      from: '#B8B8BE',
      via: '#8E8E93',
      to: '#5C5C62',
      drop: '#F2F2F7',
      arc: '#6E6E73',
    },
    dark: {
      from: '#C2C2C8',
      via: '#98989D',
      to: '#636369',
      drop: '#F2F2F7',
      arc: '#76767C',
    },
  },
};

const STRICT_HEX_RE = /^#[0-9a-f]{6}$/i;

type RgbTuple = [number, number, number];

let cachedColorCanvasCtx: CanvasRenderingContext2D | null = null;

function getColorCanvasContext(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (cachedColorCanvasCtx) return cachedColorCanvasCtx;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx) {
      cachedColorCanvasCtx = ctx;
    }
    return ctx;
  } catch {
    return null;
  }
}

/** Parses `#rgb`, `#rgba`, `#rrggbb`, or `#rrggbbaa` without DOM access (SSR-safe). */
function parseHexColor(value: string): RgbTuple | null {
  const match = value
    .trim()
    .match(/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (!match) return null;
  const hex = match[1];
  if (hex.length === 3 || hex.length === 4) {
    if (hex.length === 4 && Number.parseInt(hex[3] + hex[3], 16) === 0) {
      return null;
    }
    return [
      Number.parseInt(hex[0] + hex[0], 16),
      Number.parseInt(hex[1] + hex[1], 16),
      Number.parseInt(hex[2] + hex[2], 16),
    ];
  }
  if (hex.length === 8 && Number.parseInt(hex.slice(6, 8), 16) === 0) {
    return null;
  }
  return [
    Number.parseInt(hex.slice(0, 2), 16),
    Number.parseInt(hex.slice(2, 4), 16),
    Number.parseInt(hex.slice(4, 6), 16),
  ];
}

/** Browser-only CSS color parser (`rgb()`, `oklch()`, named colors, etc.). */
function parseCssColorToRgb(value: string): RgbTuple | null {
  if (typeof document === 'undefined') return null;
  if (
    typeof CSS === 'undefined' ||
    typeof CSS.supports !== 'function' ||
    !CSS.supports('color', value)
  ) {
    return null;
  }
  const ctx = getColorCanvasContext();
  if (!ctx) return null;
  try {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    if (a === 0) return null;
    return [r, g, b];
  } catch {
    return null;
  }
}

function clampByte(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => clampByte(v).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function mixRgb(a: RgbTuple, weightA: number, b: RgbTuple): string {
  const weightB = 1 - weightA;
  return rgbToHex(
    a[0] * weightA + b[0] * weightB,
    a[1] * weightA + b[1] * weightB,
    a[2] * weightA + b[2] * weightB
  );
}

function deriveBrandLogoPaletteFromRgb(rgb: RgbTuple): BrandLogoPalette {
  const base = rgbToHex(rgb[0], rgb[1], rgb[2]);
  return {
    from: mixRgb(rgb, 0.66, [255, 255, 255]),
    via: base,
    to: mixRgb(rgb, 0.68, [0, 0, 0]),
    drop: mixRgb(rgb, 0.14, [255, 255, 255]),
    arc: base,
  };
}

/**
 * Resolves the 5-color Liquid Glass logo palette for any preset or custom CSS color.
 * Falls back to the default blue palette when `accent` is unset or unparseable.
 */
export function resolveBrandLogoPalette(
  accent: LiquidGlassAccent | undefined,
  isDark: boolean,
  options?: { allowDomColorParse?: boolean }
): BrandLogoPalette {
  const mode = isDark ? 'dark' : 'light';
  if (isLiquidGlassAccentPreset(accent)) {
    return BRAND_LOGO_PALETTES[accent][mode];
  }
  if (typeof accent === 'string') {
    const trimmed = accent.trim();
    if (trimmed.length > 0) {
      const hexRgb = parseHexColor(trimmed);
      if (hexRgb) {
        return deriveBrandLogoPaletteFromRgb(hexRgb);
      }
      if (options?.allowDomColorParse) {
        const cssRgb = parseCssColorToRgb(trimmed);
        if (cssRgb) {
          return deriveBrandLogoPaletteFromRgb(cssRgb);
        }
      }
    }
  }
  return BRAND_LOGO_PALETTES.blue[mode];
}

/** Stable cache key for a resolved `BrandLogoPalette`. */
export function brandLogoPaletteKey(palette: BrandLogoPalette): string {
  return `${palette.from}|${palette.via}|${palette.to}|${palette.drop}|${palette.arc}`;
}

function sanitizeHexColor(value: string, fallback: string): string {
  return STRICT_HEX_RE.test(value) ? value : fallback;
}

/**
 * Renders a self-contained SVG markup string for the brand logo / favicon.
 * All color stops are strictly validated as `#rrggbb` to prevent SVG/CSS injection.
 */
export function renderBrandLogoSvg(
  palette: BrandLogoPalette,
  options?: { size?: number }
): string {
  const fallback = BRAND_LOGO_PALETTES.blue.light;
  const from = sanitizeHexColor(palette.from, fallback.from);
  const via = sanitizeHexColor(palette.via, fallback.via);
  const to = sanitizeHexColor(palette.to, fallback.to);
  const drop = sanitizeHexColor(palette.drop, fallback.drop);
  const arc = sanitizeHexColor(palette.arc, fallback.arc);

  const rawSize = options?.size ?? 64;
  const size = Number.isFinite(rawSize)
    ? Math.max(16, Math.min(512, Math.round(rawSize)))
    : 64;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none">`,
    '<defs>',
    '<linearGradient id="bg" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">',
    `<stop offset="0%" stop-color="${from}" />`,
    `<stop offset="50%" stop-color="${via}" />`,
    `<stop offset="100%" stop-color="${to}" />`,
    '</linearGradient>',
    '<linearGradient id="rim" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">',
    '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.7" />',
    '<stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.18" />',
    '<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.35" />',
    '</linearGradient>',
    '<linearGradient id="sheen" x1="16" y1="1" x2="16" y2="18" gradientUnits="userSpaceOnUse">',
    '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.32" />',
    '<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />',
    '</linearGradient>',
    '<linearGradient id="drop" x1="16" y1="7" x2="16" y2="25" gradientUnits="userSpaceOnUse">',
    '<stop offset="0%" stop-color="#FFFFFF" />',
    `<stop offset="100%" stop-color="${drop}" />`,
    '</linearGradient>',
    '</defs>',
    '<rect x="1" y="1" width="30" height="30" rx="8" fill="url(#bg)" />',
    '<rect x="1" y="1" width="30" height="16" rx="8" fill="url(#sheen)" />',
    '<rect x="1.5" y="1.5" width="29" height="29" rx="7.5" stroke="url(#rim)" stroke-width="1" />',
    '<path d="M16 7C16 7 22.5 14.2 22.5 18.5C22.5 22.09 19.59 25 16 25C12.41 25 9.5 22.09 9.5 18.5C9.5 14.2 16 7 16 7Z" fill="url(#drop)" />',
    `<path d="M12.6 18.5C12.6 20.38 14.12 21.9 16 21.9" stroke="${arc}" stroke-opacity="0.32" stroke-width="1.35" stroke-linecap="round" />`,
    '</svg>',
  ].join('');
}
