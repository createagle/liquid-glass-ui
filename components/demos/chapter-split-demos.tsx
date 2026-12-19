'use client';

import * as React from 'react';
import {
  BookmarkIcon,
  ChevronRightIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  RotateCwIcon,
} from 'lucide-react';

import {
  ChapterSplit,
  ChapterSplitBackButton,
  ChapterSplitContent,
  ChapterSplitEmpty,
  ChapterSplitGroup,
  ChapterSplitItem,
  ChapterSplitList,
  ChapterSplitPager,
  useChapterSplit,
} from '@/components/blocks/chapter-split';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tree } from '@/components/ui/tree';

/* --------------------------------- Book ---------------------------------- */

interface Chapter {
  key: string;
  part: string;
  title: string;
  summary: string;
  minutes: number;
  isNew?: boolean;
  draft?: boolean;
  body: string[];
}

const CHAPTERS: Chapter[] = [
  {
    key: 'light',
    part: 'Part I · Material',
    title: 'What light does in glass',
    summary: 'Refraction, reflection and the rim',
    minutes: 4,
    body: [
      'Glass never shows what is behind it unchanged. Near its edges the surface curves away, so the view bends toward the middle and the background seems to fold around the rim.',
      'In the middle the slab is flat and thick, which is why the content there stays steady while only a soft blur and a little saturation give the material away.',
      'Liquid Glass keeps this split on purpose: a calm, readable center and a lively edge that tells you where the surface ends.',
    ],
  },
  {
    key: 'tint',
    part: 'Part I · Material',
    title: 'Clear, regular and tinted',
    summary: 'One slider for every surface',
    minutes: 6,
    body: [
      'Every surface reads the same transparency value. At zero the glass is almost invisible and refracts strongly; at one it is nearly opaque and quiet.',
      'Because menus, sheets, cards and controls all follow the same curve, moving the slider changes the whole interface at once instead of piece by piece.',
    ],
  },
  {
    key: 'over-glass',
    part: 'Part I · Material',
    title: 'Never glass on glass',
    summary: 'How controls flatten on a pane',
    minutes: 5,
    isNew: true,
    body: [
      'A button floating on the page is a small piece of glass. Put the same button on a glass panel and it becomes a flat, translucent fill instead.',
      'Stacking two layers of glass would double the blur and muddy the edges, so the panel hands its material down and the controls inside adapt on their own.',
    ],
  },
  {
    key: 'density',
    part: 'Part II · Layout',
    title: 'Desktop density, touch comfort',
    summary: 'One breakpoint, two personalities',
    minutes: 7,
    body: [
      'Above 768 pixels the layout follows the Mac: compact rows, small type and panes that sit side by side. Below it, the iPhone rules apply — 44-point targets, larger type and one page at a time.',
      'This split view is a good example. On a wide screen you see the contents and the chapter together and can drag the divider to give either more room. On a phone the contents is a page of its own, and the chapter slides in on top.',
    ],
  },
  {
    key: 'navigation',
    part: 'Part II · Layout',
    title: 'Pushing and popping pages',
    summary: 'Back buttons and edge swipes',
    minutes: 5,
    body: [
      'On a phone, picking a chapter pushes it in from the trailing edge while the contents slides away. The round back button in the top corner brings the contents back.',
      'You can also drag from the leading edge of the chapter: the contents follows your finger, and letting go past a third of the width — or with a quick flick — finishes the gesture.',
    ],
  },
  {
    key: 'motion',
    part: 'Part II · Layout',
    title: 'Motion with restraint',
    summary: 'Springs, and when to skip them',
    minutes: 3,
    body: [
      'Pages move on the same spring curve as the system. When Reduce Motion is on, they cross-fade instead of sliding, and the divider stops animating.',
    ],
  },
  {
    key: 'glossary',
    part: 'Appendix',
    title: 'Glossary',
    summary: 'Coming soon',
    minutes: 0,
    draft: true,
    body: [],
  },
];

const PARTS = [...new Set(CHAPTERS.map((chapter) => chapter.part))];
const READABLE = CHAPTERS.filter((chapter) => !chapter.draft);

export function ChapterSplitDemo({ glass = true }: { glass?: boolean }) {
  const [value, setValue] = React.useState('light');
  const [saved, setSaved] = React.useState<Set<string>>(() => new Set());
  const current = CHAPTERS.find((chapter) => chapter.key === value)!;
  const index = READABLE.indexOf(current);
  const previous = READABLE[index - 1];
  const next = READABLE[index + 1];
  const bookmarked = saved.has(value);

  return (
    <ChapterSplit glass={glass} className="h-[640px] w-full max-w-5xl md:h-[520px]">
      <ChapterSplitList
        title="The Glass Handbook"
        header={
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[13px] text-muted-foreground md:text-[11.5px]">
              <span>Reading progress</span>
              <span dir="ltr" className="tabular-nums">
                {index + 1} / {READABLE.length}
              </span>
            </div>
            <Progress value={((index + 1) / READABLE.length) * 100} />
          </div>
        }
      >
        {PARTS.map((part) => (
          <ChapterSplitGroup key={part} label={part}>
            {CHAPTERS.filter((chapter) => chapter.part === part).map((chapter) => (
              <ChapterSplitItem
                key={chapter.key}
                active={chapter.key === value}
                title={chapter.title}
                description={chapter.summary}
                meta={chapter.minutes ? `${chapter.minutes} min` : undefined}
                badge={chapter.isNew ? <Badge variant="secondary">New</Badge> : undefined}
                disabled={chapter.draft}
                onClick={() => setValue(chapter.key)}
              />
            ))}
          </ChapterSplitGroup>
        ))}
      </ChapterSplitList>

      <ChapterSplitContent
        title={current.title}
        description={current.summary}
        scrollKey={value}
        actions={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark chapter'}
            aria-pressed={bookmarked}
            onClick={() =>
              setSaved((items) => {
                const nextItems = new Set(items);
                if (nextItems.has(value)) nextItems.delete(value);
                else nextItems.add(value);
                return nextItems;
              })
            }
          >
            <BookmarkIcon className={bookmarked ? 'fill-current text-(--liquid-blue)' : undefined} />
          </Button>
        }
      >
        <article className="flex flex-col gap-3.5 px-5 pt-2 pb-6 text-[16px] leading-relaxed text-foreground/85 md:gap-3 md:px-6 md:pt-3 md:pb-8 md:text-[14px]">
          {current.body.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </article>
        <ChapterSplitPager
          previous={previous && { title: previous.title, onSelect: () => setValue(previous.key) }}
          next={next && { title: next.title, onSelect: () => setValue(next.key) }}
        />
      </ChapterSplitContent>
    </ChapterSplit>
  );
}

/* --------------------------------- Tree ---------------------------------- */

interface ManualNode {
  id: string;
  name: string;
  children?: ManualNode[];
  body?: string;
}

const MANUAL: ManualNode[] = [
  {
    id: 'start',
    name: 'Getting started',
    children: [
      { id: 'install', name: 'Installation', body: 'Add a component with the shadcn CLI. Every block and component installs its own dependencies, so one command is all it takes.' },
      { id: 'provider', name: 'Provider setup', body: 'Wrap your app in LiquidGlassProvider to control transparency, accent color, language and motion for every component at once.' },
    ],
  },
  {
    id: 'guides',
    name: 'Guides',
    children: [
      {
        id: 'theming',
        name: 'Theming',
        children: [
          { id: 'tint', name: 'Transparency', body: 'One value from 0 (clear) to 1 (tinted) drives every glass surface. The default is 0.75.' },
          { id: 'accent', name: 'Accent color', body: 'Pick one of the system accents or any color; buttons, selections and focus rings follow it.' },
        ],
      },
      { id: 'rtl', name: 'Right-to-left', body: 'Layouts use logical properties, so Arabic and other right-to-left languages mirror without extra work.' },
    ],
  },
  { id: 'faq', name: 'FAQ', body: 'Why does glass look different in Safari? Each browser renders it with the same WebGL kernel, but colors follow the display profile.' },
];

function findNode(nodes: ManualNode[], id: string, path: string[] = []): { node: ManualNode; path: string[] } | null {
  for (const node of nodes) {
    if (node.id === id) return { node, path };
    const found = node.children && findNode(node.children, id, [...path, node.name]);
    if (found) return found;
  }
  return null;
}

/** Any list works inside the pane: here a `Tree` calls `showContent()` when a page is picked. */
function ManualTree({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  const { showContent } = useChapterSplit();
  return (
    <Tree
      aria-label="Manual"
      data={MANUAL}
      selectedId={selected}
      onSelect={(id) => {
        onSelect(id);
        showContent();
      }}
      getSelectable={(node) => !node.children}
      showSelectedCheck={false}
      renderIcon={(node, { expanded }) =>
        node.children ? expanded ? <FolderOpenIcon /> : <FolderIcon /> : <FileTextIcon />
      }
    />
  );
}

export function ChapterSplitTreeDemo({ glass = true }: { glass?: boolean }) {
  const [selected, setSelected] = React.useState<string | null>(null);
  const found = selected ? findNode(MANUAL, selected) : null;

  return (
    <ChapterSplit glass={glass} defaultSize={36} className="h-[600px] w-full max-w-5xl md:h-[460px]">
      <ChapterSplitList title="Manual">
        <ManualTree selected={selected} onSelect={setSelected} />
      </ChapterSplitList>
      {/* `header={false}`: the content draws its own header — a breadcrumb and a large title */}
      <ChapterSplitContent header={false} aria-label={found?.node.name ?? 'Manual'} scrollKey={selected}>
        {found ? (
          <article className="flex flex-col gap-3 px-5 pt-3 pb-6 md:px-7 md:pt-6">
            <div className="flex min-h-11 items-center gap-2 md:min-h-0">
              <ChapterSplitBackButton />
              <ol className="flex min-w-0 flex-wrap items-center gap-1 text-[13px] text-muted-foreground md:text-[12px]">
                {['Manual', ...found.path].map((crumb) => (
                  <li key={crumb} className="flex items-center gap-1">
                    {crumb}
                    <ChevronRightIcon aria-hidden className="size-3.5 opacity-60 rtl:rotate-180" />
                  </li>
                ))}
              </ol>
            </div>
            <h2 className="text-[28px] leading-tight font-bold tracking-[-0.02em] md:text-[24px]">{found.node.name}</h2>
            <p className="text-[16px] leading-relaxed text-foreground/85 md:text-[14px]">{found.node.body}</p>
          </article>
        ) : (
          <>
            <div className="px-3 pt-3 md:hidden">
              <ChapterSplitBackButton />
            </div>
            <ChapterSplitEmpty icon={<FileTextIcon />}>Pick a page from the manual</ChapterSplitEmpty>
          </>
        )}
      </ChapterSplitContent>
    </ChapterSplit>
  );
}

export function ChapterSplitLoadingDemo({ glass = true }: { glass?: boolean }) {
  const [chapters, setChapters] = React.useState<typeof CHAPTERS | null>(null);
  const [value, setValue] = React.useState('light');
  const current = CHAPTERS.find((chapter) => chapter.key === value)!;

  // Stand-in for a request: the chapter list arrives after 1.5 s
  const load = React.useCallback(() => {
    setChapters(null);
    const timer = window.setTimeout(() => setChapters(CHAPTERS), 1500);
    return () => window.clearTimeout(timer);
  }, []);
  React.useEffect(load, [load]);

  return (
    <div className="flex w-full max-w-5xl flex-col items-start gap-4">
      <Button glass={glass} size="sm" variant="outline" loading={!chapters} onClick={load}>
        <RotateCwIcon />
        Reload
      </Button>
      <ChapterSplit glass={glass} className="h-[560px] w-full md:h-[440px]">
        {/* The title is fixed and shows right away; the rows draw placeholders until they arrive */}
        <ChapterSplitList title="The Glass Handbook" loading={!chapters}>
          {chapters &&
            PARTS.map((part) => (
              <ChapterSplitGroup key={part} label={part}>
                {chapters
                  .filter((chapter) => chapter.part === part)
                  .map((chapter) => (
                    <ChapterSplitItem
                      key={chapter.key}
                      active={chapter.key === value}
                      title={chapter.title}
                      description={chapter.summary}
                      disabled={chapter.draft}
                      onClick={() => setValue(chapter.key)}
                    />
                  ))}
              </ChapterSplitGroup>
            ))}
        </ChapterSplitList>
        <ChapterSplitContent title={current.title} description={current.summary} scrollKey={value}>
          <article className="flex flex-col gap-3.5 px-5 pt-2 pb-6 text-[16px] leading-relaxed text-foreground/85 md:gap-3 md:px-6 md:pt-3 md:pb-8 md:text-[14px]">
            {current.body.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </article>
        </ChapterSplitContent>
      </ChapterSplit>
    </div>
  );
}
