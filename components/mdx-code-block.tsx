// Server component on purpose: it inspects the Shiki `<code>` / `.line`
// children that Fumadocs passes to `<pre>`. Done on the client, large subtrees
// arrive as lazy RSC references (not plain `code` elements) and the code
// disappears, so build the lines here and hand plain data to the client parts.
import * as React from 'react';
import { cn } from 'cn';

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
  CodeBlockWrapButton,
} from '@/components/ui/code-block';

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('');
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

function toCodeBlockLines(node: React.ReactNode): React.ReactNode {
  if (typeof node === 'string') {
    return node;
  }

  const children = React.Children.toArray(node);
  const lineElements = children.filter(
    (
      child
    ): child is React.ReactElement<{
      className?: string;
      children?: React.ReactNode;
    }> =>
      React.isValidElement<{ className?: string; children?: React.ReactNode }>(
        child
      ) &&
      typeof child.props.className === 'string' &&
      child.props.className.split(/\s+/).includes('line')
  );

  if (lineElements.length > 0) {
    return lineElements.map((lineEl, index) => (
      <CodeBlockLine key={index}>{lineEl.props.children}</CodeBlockLine>
    ));
  }

  return extractText(node);
}

export function MdxCodeBlock({
  title,
  children,
  className,
  ...props
}: React.ComponentProps<'pre'> & {
  title?: string;
  icon?: React.ReactNode;
}) {
  // Fumadocs MDX passes `<code className="...">{lines}</code>` as `children` of `<pre>`.
  const innerCode =
    React.isValidElement<{
      children?: React.ReactNode;
      className?: string;
    }>(children) && children.type === 'code'
      ? children.props.children
      : children;

  const copyValue = extractText(innerCode).replace(/\n$/, '');
  const lines = toCodeBlockLines(innerCode);

  return (
    <CodeBlock
      glass={false}
      surface="default"
      className={cn('not-prose my-5', className)}
    >
      {title ? (
        <CodeBlockHeader>
          <CodeBlockTitle>{title}</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockWrapButton />
            <CodeBlockCopyButton value={copyValue} />
          </CodeBlockActions>
        </CodeBlockHeader>
      ) : (
        <CodeBlockActions>
          <CodeBlockWrapButton />
          <CodeBlockCopyButton value={copyValue} />
        </CodeBlockActions>
      )}
      <CodeBlockContent lineNumbers className="max-h-[520px]" {...props}>
        {lines}
      </CodeBlockContent>
    </CodeBlock>
  );
}
