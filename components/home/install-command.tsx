import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
} from '@/components/ui/code-block';
import { cn } from '@/lib/utils';

/** One-line `CodeBlock` capsule: shell prompt, command, always-visible copy button. */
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
  return (
    <CodeBlock
      dir="ltr"
      messages={{ copy: copyLabel, copied: copiedLabel }}
      className={cn(
        'h-11 flex-row items-center gap-2 rounded-full pe-1.5 ps-4 md:rounded-full md:text-[13px]',
        className
      )}
    >
      <span aria-hidden="true" className="shrink-0 font-mono text-(--liquid-blue) select-none">
        $
      </span>
      <CodeBlockContent className="flex-1 px-0 py-0 [scrollbar-width:none] md:px-0 md:py-0">
        {command}
      </CodeBlockContent>
      <CodeBlockCopyButton value={command} size="icon-sm" className="shrink-0" />
    </CodeBlock>
  );
}
