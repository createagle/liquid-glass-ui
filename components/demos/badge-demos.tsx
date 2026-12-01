'use client';

import * as React from 'react';
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  SparklesIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function BadgeLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Badge glass={glass} variant="default">
        <SparklesIcon />
        Liquid Glass
      </Badge>
      <Badge glass={glass} variant="secondary">macOS 27</Badge>
      <Badge glass={glass} variant="outline">iOS 27</Badge>
      <Badge glass={glass} variant="destructive">
        <AlertTriangleIcon />
        Update Required
      </Badge>
      <Badge glass={glass} variant="ghost">Draft</Badge>
      <Badge glass={glass} variant="link" render={<a href="#props-api" />}>
        View Docs
      </Badge>
    </div>
  );
}

export function BadgeSizesDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Badge glass={glass} size="sm" variant="default">
        Small
      </Badge>
      <Badge glass={glass} size="default" variant="default">
        Default
      </Badge>
      <Badge glass={glass} size="lg" variant="default">
        <CheckCircle2Icon />
        Large
      </Badge>
    </div>
  );
}
