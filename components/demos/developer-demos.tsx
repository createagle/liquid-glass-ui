'use client';

import * as React from 'react';
import {
  CheckCircle2Icon,
  CircleDashedIcon,
  ClockIcon,
  FileCodeIcon,
  FileSearchIcon,
  SparklesIcon,
  TerminalIcon,
  UserPlusIcon,
  XCircleIcon,
} from 'lucide-react';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
  CodeBlockWrapButton,
} from '@/components/ui/code-block';
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker';
import { Spinner } from '@/components/ui/spinner';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace';

/* -------------------------------------------------------------------------- */
/* CodeBlock                                                                  */
/* -------------------------------------------------------------------------- */

const BUTTON_SNIPPET = `import { Button } from '@/components/ui/button';

export function Example() {
  return (
    <Button glass size="lg">
      继续
    </Button>
  );
}
`;

export function CodeBlockDemo({ glass = true }: { glass?: boolean }) {
  return (
    <CodeBlock glass={glass} className="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>
          <FileCodeIcon />
          example.tsx
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockWrapButton />
          <CodeBlockCopyButton value={BUTTON_SNIPPET} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent language="tsx" lineNumbers>
        {BUTTON_SNIPPET}
      </CodeBlockContent>
      <CodeBlockFooter>TypeScript React · 9 行</CodeBlockFooter>
    </CodeBlock>
  );
}

const INSTALL_COMMAND = 'npx shadcn@latest add @apple-liquid/code-block';

export function CodeBlockDiffDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <CodeBlock glass={glass}>
        <CodeBlockActions>
          <CodeBlockWrapButton />
          <CodeBlockCopyButton value="glass" />
        </CodeBlockActions>
        <CodeBlockContent lineNumbers startLine={12}>
          <CodeBlockLine>{'<Card>'}</CodeBlockLine>
          <CodeBlockLine variant="removed">
            {'  <Button variant="outline">继续</Button>'}
          </CodeBlockLine>
          <CodeBlockLine variant="added">
            {'  <Button glass>继续</Button>'}
          </CodeBlockLine>
          <CodeBlockLine variant="highlighted">
            {'  <Switch glass={glass} defaultChecked />'}
          </CodeBlockLine>
          <CodeBlockLine>{'</Card>'}</CodeBlockLine>
        </CodeBlockContent>
      </CodeBlock>
      <CodeBlock glass={glass} size="sm">
        <CodeBlockHeader>
          <CodeBlockTitle>
            <TerminalIcon />
            终端
          </CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockWrapButton />
            <CodeBlockCopyButton value={INSTALL_COMMAND} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent language="bash">{INSTALL_COMMAND}</CodeBlockContent>
      </CodeBlock>
      <CodeBlock variant="destructive" size="sm" glass={glass}>
        <CodeBlockHeader>
          <CodeBlockTitle>
            <XCircleIcon />
            构建失败
          </CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent wrap>
          {"Type error: Property 'glass' does not exist on type 'IntrinsicAttributes'."}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Marker                                                                     */
/* -------------------------------------------------------------------------- */

export function MarkerDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <Marker variant="separator">
        <MarkerContent>今天 14:32</MarkerContent>
      </Marker>
      <Marker className="justify-center">
        <MarkerIcon>
          <UserPlusIcon />
        </MarkerIcon>
        <MarkerContent>
          <strong>周宁</strong> 加入了对话
        </MarkerContent>
      </Marker>
      <Marker variant="border">
        <MarkerIcon>
          <ClockIcon />
        </MarkerIcon>
        <MarkerContent>最近项目</MarkerContent>
      </Marker>
      <Marker>
        <MarkerIcon>
          <SparklesIcon />
        </MarkerIcon>
        <MarkerContent>
          回答由 AI 生成，可能包含错误。<a href="#">了解更多</a>
        </MarkerContent>
      </Marker>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Trace                                                                      */
/* -------------------------------------------------------------------------- */

export function TraceDemo() {
  return (
    <Trace className="max-w-md">
      <TraceLine>
        <TraceIcon>
          <CheckCircle2Icon className="text-(--apple-green)" />
        </TraceIcon>
        <TraceTitle>读取 components/ui/button.tsx</TraceTitle>
        <TraceDescription>0.4s</TraceDescription>
      </TraceLine>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <FileSearchIcon />
            </TraceIcon>
            <TraceTitle>搜索 3 个相关文件</TraceTitle>
            <TraceDescription>1.2s</TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          liquid-surface.tsx、toolbar.tsx、input-group.tsx
        </TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine status="error">
            <TraceIcon>
              <XCircleIcon />
            </TraceIcon>
            <TraceTitle>运行类型检查</TraceTitle>
            <TraceDescription>失败</TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          button.tsx:42 — 类型「string」不能赋值给类型「boolean」。
        </TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceLine status="running">
        <TraceIcon>
          <Spinner />
        </TraceIcon>
        <TraceTitle>正在修复类型错误…</TraceTitle>
      </TraceLine>
      <TraceLine status="pending">
        <TraceIcon>
          <CircleDashedIcon />
        </TraceIcon>
        <TraceTitle>重新构建文档站</TraceTitle>
      </TraceLine>
    </Trace>
  );
}
