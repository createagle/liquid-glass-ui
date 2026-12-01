'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import type { HomeMessages } from '@/lib/home-messages';
import { Skeleton } from '@/components/ui/skeleton';
import { Toaster } from '@/components/ui/toast';
import { HomeWallpaper } from '@/components/home/home-stage';

type Sample = HomeMessages['editor']['sample'];

const EDITOR_HEIGHT = 'h-[440px] md:h-[500px]';

// Tiptap + its extensions are heavy: keep them out of the homepage bundle and
// only fetch them once the showcase scrolls near the viewport.
const VellumEditor = dynamic(
  () => import('@/components/blocks/vellum').then((m) => m.VellumEditor),
  { ssr: false, loading: () => <EditorSkeleton /> }
);

function text(value: string, marks?: Array<Record<string, unknown>>) {
  return marks ? { type: 'text', text: value, marks } : { type: 'text', text: value };
}

function paragraph(...content: unknown[]) {
  return { type: 'paragraph', content };
}

function buildSampleDoc(s: Sample): string {
  const [a, b, c, d, e] = s.intro;
  const [draft, review, publish, approved] = s.flow;
  return JSON.stringify({
    type: 'doc',
    content: [
      { type: 'heading', attrs: { level: 1 }, content: [text(s.title)] },
      paragraph(
        text(a),
        text(b, [{ type: 'bold' }]),
        text(c),
        text(d, [{ type: 'highlight', attrs: { color: '#facc15' } }]),
        text(e),
        { type: 'math', attrs: { latex: 'E=mc^2', display: false } },
        text('.')
      ),
      {
        type: 'card',
        attrs: { variant: 'blue' },
        content: [
          { type: 'heading', attrs: { level: 3 }, content: [text(s.calloutTitle)] },
          paragraph(text(s.calloutBody)),
        ],
      },
      {
        type: 'taskList',
        content: s.tasks.map((task, i) => ({
          type: 'taskItem',
          attrs: { checked: i === 0 },
          content: [paragraph(text(task))],
        })),
      },
      {
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: s.tableHeader.map((h) => ({
              type: 'tableHeader',
              content: [paragraph(text(h))],
            })),
          },
          ...s.tableRows.map((row) => ({
            type: 'tableRow',
            content: row.map((cell) => ({
              type: 'tableCell',
              content: [paragraph(text(cell))],
            })),
          })),
        ],
      },
      paragraph(text(s.mathLabel)),
      {
        type: 'math',
        attrs: { latex: '\\int_0^1 x^2\\,dx=\\frac{1}{3}', display: true },
      },
      { type: 'heading', attrs: { level: 2 }, content: [text(s.diagramHeading)] },
      {
        type: 'mermaid',
        attrs: {
          code: `flowchart LR\n  A[${draft}] --> B[${review}]\n  B --> C{${approved}}\n  C -->|✓| D[${publish}]\n  C -->|✗| A`,
        },
      },
      paragraph(),
    ],
  });
}

function EditorSkeleton() {
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[26px] bg-white/45 shadow-[0_14px_38px_-10px_rgba(0,0,0,0.16)] backdrop-blur-xl md:rounded-[22px] dark:bg-neutral-900/55">
      <div className="flex gap-1.5 border-b border-black/[0.06] p-3 dark:border-white/[0.08]">
        {Array.from({ length: 9 }, (_, i) => (
          <Skeleton key={i} className="h-7 w-8 rounded-full" />
        ))}
      </div>
      <div className={`flex flex-col gap-4 p-6 md:p-8 ${EDITOR_HEIGHT}`}>
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/5" />
      </div>
    </div>
  );
}

export function HomeEditorShowcase({ sample }: { sample: Sample }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(false);
  const initial = React.useMemo(() => buildSampleDoc(sample), [sample]);
  const [value, setValue] = React.useState(initial);

  React.useEffect(() => setValue(initial), [initial]);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="relative isolate overflow-hidden rounded-[32px] border border-black/[0.06] shadow-[0_30px_80px_-30px_rgba(15,23,42,0.45)] md:rounded-[40px] dark:border-white/[0.08]"
    >
      <HomeWallpaper />
      <div className="relative p-3 sm:p-6 md:p-10">
        {visible ? (
          <VellumEditor
            value={value}
            onChange={setValue}
            className="mx-auto w-full max-w-4xl"
            contentClassName={EDITOR_HEIGHT}
          />
        ) : (
          <div className="mx-auto w-full max-w-4xl">
            <EditorSkeleton />
          </div>
        )}
      </div>
      {visible && <Toaster />}
    </div>
  );
}
