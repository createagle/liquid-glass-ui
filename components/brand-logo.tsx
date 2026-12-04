'use client';

import { useId, useSyncExternalStore } from 'react';
import { useTheme } from 'fumadocs-ui/provider/base';
import {
  useLiquidGlass,
  type LiquidGlassAccent,
} from '@/components/ui/liquid-glass-provider';
import { resolveBrandLogoPalette } from '@/lib/brand-logo';
import { cn } from '@/lib/utils';

const noopSubscribe = () => () => {};

export function BrandLogo({
  className,
  accent: accentProp,
}: {
  className?: string;
  accent?: LiquidGlassAccent;
}) {
  const id = useId();
  const bgId = `${id}-bg`;
  const rimId = `${id}-rim`;
  const sheenId = `${id}-sheen`;
  const dropId = `${id}-drop`;

  const { accent: contextAccent } = useLiquidGlass();
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

  const activeAccent = accentProp ?? contextAccent;
  const palette = resolveBrandLogoPalette(
    activeAccent,
    mounted && resolvedTheme === 'dark',
    { allowDomColorParse: mounted }
  );

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn('size-6 shrink-0', className)}
    >
      <defs>
        <linearGradient
          id={bgId}
          x1="4"
          y1="2"
          x2="28"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={palette.from} />
          <stop offset="50%" stopColor={palette.via} />
          <stop offset="100%" stopColor={palette.to} />
        </linearGradient>
        <linearGradient
          id={rimId}
          x1="2"
          y1="2"
          x2="30"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient
          id={sheenId}
          x1="16"
          y1="1"
          x2="16"
          y2="18"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={dropId}
          x1="16"
          y1="7"
          x2="16"
          y2="25"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor={palette.drop} />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="8" fill={`url(#${bgId})`} />
      <rect x="1" y="1" width="30" height="16" rx="8" fill={`url(#${sheenId})`} />
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="7.5"
        stroke={`url(#${rimId})`}
        strokeWidth="1"
      />
      <path
        d="M16 7C16 7 22.5 14.2 22.5 18.5C22.5 22.09 19.59 25 16 25C12.41 25 9.5 22.09 9.5 18.5C9.5 14.2 16 7 16 7Z"
        fill={`url(#${dropId})`}
      />
      <path
        d="M12.6 18.5C12.6 20.38 14.12 21.9 16 21.9"
        stroke={palette.arc}
        strokeOpacity="0.32"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}
