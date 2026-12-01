'use client';

import * as React from 'react';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function InstallCommand({
  command,
  copyLabel,
  copiedLabel,
  className,
}: {
  command: string;
  copyLabel: string;
  copiedLabel: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can be blocked (insecure context / permissions); ignore.
    }
  };

  return (
    <div
      className={cn(
        'flex h-11 max-w-full items-center gap-2 rounded-full border border-black/[0.08] bg-white/70 pr-1.5 pl-4 font-mono text-[13px] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.18)] backdrop-blur-md dark:border-white/[0.1] dark:bg-white/[0.06]',
        className
      )}
    >
      <span aria-hidden="true" className="text-(--apple-blue) select-none">
        $
      </span>
      <code className="min-w-0 flex-1 truncate text-foreground/90">{command}</code>
      <Button
        glass={false}
        variant="ghost"
        size="icon-sm"
        onClick={copy}
        aria-label={copied ? copiedLabel : copyLabel}
        title={copied ? copiedLabel : copyLabel}
        className="shrink-0 rounded-full text-muted-foreground hover:text-foreground"
      >
        {copied ? <CheckIcon className="text-(--apple-green)" /> : <CopyIcon />}
      </Button>
    </div>
  );
}
