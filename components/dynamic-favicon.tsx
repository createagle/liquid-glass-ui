'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from 'fumadocs-ui/provider/base';
import { useLiquidGlass } from '@/components/ui/liquid-glass-provider';
import {
  brandLogoPaletteKey,
  renderBrandLogoSvg,
  resolveBrandLogoPalette,
} from '@/lib/brand-logo';

const FAVICON_PNG_SIZE = 64;
const FAVICON_PNG_CACHE_LIMIT = 24;
const FAVICON_PNG_CACHE = new Map<string, string>();

function setCachedPngFavicon(key: string, pngUrl: string) {
  if (
    !FAVICON_PNG_CACHE.has(key) &&
    FAVICON_PNG_CACHE.size >= FAVICON_PNG_CACHE_LIMIT
  ) {
    const oldestKey = FAVICON_PNG_CACHE.keys().next().value;
    if (oldestKey !== undefined) {
      FAVICON_PNG_CACHE.delete(oldestKey);
    }
  }
  FAVICON_PNG_CACHE.set(key, pngUrl);
}

/**
 * Keeps the browser tab favicon in sync with the active Liquid Glass accent color
 * and light/dark theme. Updates existing `<link rel="icon">` nodes in place and
 * watches `document.head` so React 19 / Next.js async metadata hoisting cannot
 * revert the tab icon back to the static blue asset.
 */
export function DynamicFavicon() {
  const { accent } = useLiquidGlass();
  const { resolvedTheme } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof document === 'undefined' || !document.head) return;

    try {
      if (window.self !== window.top) return;
    } catch {
      return;
    }

    const isDark = resolvedTheme
      ? resolvedTheme === 'dark'
      : document.documentElement.classList.contains('dark');

    const palette = resolveBrandLogoPalette(accent, isDark, {
      allowDomColorParse: true,
    });
    const svg = renderBrandLogoSvg(palette, { size: FAVICON_PNG_SIZE });
    const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    const cacheKey = brandLogoPaletteKey(palette);
    const sizeAttr = `${FAVICON_PNG_SIZE}x${FAVICON_PNG_SIZE}`;

    let cancelled = false;
    let latestPngUrl: string | null = FAVICON_PNG_CACHE.get(cacheKey) ?? null;

    const syncIconLinks = () => {
      const iconLinks = Array.from(
        document.head.querySelectorAll<HTMLLinkElement>(
          'link[rel="icon"], link[rel="shortcut icon"]'
        )
      );
      const svgLinks: HTMLLinkElement[] = [];
      const rasterLinks: HTMLLinkElement[] = [];

      for (const link of iconLinks) {
        if (
          link.type === 'image/svg+xml' ||
          link.dataset.dynamicFavicon === 'svg'
        ) {
          svgLinks.push(link);
        } else {
          rasterLinks.push(link);
        }
      }

      if (svgLinks.length > 0) {
        for (const link of svgLinks) {
          if (link.getAttribute('href') !== svgDataUrl) {
            link.setAttribute('href', svgDataUrl);
          }
        }
      } else {
        const link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/svg+xml';
        link.setAttribute('sizes', 'any');
        link.dataset.dynamicFavicon = 'svg';
        link.href = svgDataUrl;
        document.head.appendChild(link);
        svgLinks.push(link);
      }

      if (latestPngUrl !== null) {
        if (rasterLinks.length > 0) {
          for (const link of rasterLinks) {
            if (link.getAttribute('type') !== 'image/png') {
              link.setAttribute('type', 'image/png');
            }
            if (link.getAttribute('sizes') !== sizeAttr) {
              link.setAttribute('sizes', sizeAttr);
            }
            if (link.getAttribute('href') !== latestPngUrl) {
              link.setAttribute('href', latestPngUrl);
            }
          }
        } else {
          const link = document.createElement('link');
          link.rel = 'icon';
          link.type = 'image/png';
          link.setAttribute('sizes', sizeAttr);
          link.dataset.dynamicFavicon = 'png';
          link.href = latestPngUrl;
          document.head.insertBefore(link, svgLinks[0] ?? null);
        }
      }
    };

    syncIconLinks();

    const observer = new MutationObserver((mutations) => {
      if (cancelled) return;
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (
            node instanceof HTMLLinkElement &&
            !node.dataset.dynamicFavicon &&
            (node.rel === 'icon' || node.rel === 'shortcut icon')
          ) {
            syncIconLinks();
            return;
          }
        }
      }
    });
    observer.observe(document.head, { childList: true });

    if (latestPngUrl === null) {
      const img = new Image();
      img.width = FAVICON_PNG_SIZE;
      img.height = FAVICON_PNG_SIZE;

      img.onload = () => {
        if (cancelled) return;
        try {
          const canvas = document.createElement('canvas');
          canvas.width = FAVICON_PNG_SIZE;
          canvas.height = FAVICON_PNG_SIZE;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.clearRect(0, 0, FAVICON_PNG_SIZE, FAVICON_PNG_SIZE);
          ctx.drawImage(img, 0, 0, FAVICON_PNG_SIZE, FAVICON_PNG_SIZE);
          const pngUrl = canvas.toDataURL('image/png');
          if (!cancelled && pngUrl.startsWith('data:image/png')) {
            latestPngUrl = pngUrl;
            setCachedPngFavicon(cacheKey, pngUrl);
            syncIconLinks();
          }
        } catch {
          // Canvas rasterization unavailable; SVG favicon remains active.
        }
      };

      img.src = svgDataUrl;
    }

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [accent, resolvedTheme, pathname]);

  return null;
}
