import { useId } from 'react';
import { cn } from '@/lib/utils';

export function BrandLogo({ className }: { className?: string }) {
  const id = useId();
  const bgId = `${id}-bg`;
  const rimId = `${id}-rim`;
  const sheenId = `${id}-sheen`;
  const dropId = `${id}-drop`;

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
          <stop offset="0%" stopColor="#5AC8FA" />
          <stop offset="50%" stopColor="#0A84FF" />
          <stop offset="100%" stopColor="#0055D4" />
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
          <stop offset="100%" stopColor="#E0F2FE" />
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
        stroke="#0A84FF"
        strokeOpacity="0.32"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}
