'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  BlocksIcon,
  ChevronRightIcon,
  HashIcon,
  LayoutGridIcon,
  RocketIcon,
  SearchIcon,
  SparklesIcon,
  XIcon,
} from 'lucide-react';
import type { SharedProps } from 'fumadocs-ui/components/dialog/search';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import {
  useHighlightQuery,
  useStaticSearch,
  type SearchResultItem,
  type SearchResultRecord,
  type SearchResultTable,
} from 'fumadocs-core/search/client';
import { staticClient } from 'fumadocs-core/search/client/orama-static';
import { toJsx, type ToJsxOptions } from 'fumadocs-core/utils/hast-to-jsx';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { cn } from 'cn';

import { localizeHref, normalizeLocale } from '@/lib/i18n';
import { SITE_MESSAGES } from '@/lib/locales';
import { withBasePath } from '@/lib/shared';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { Spinner } from '@/components/ui/spinner';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@/components/ui/command';

const QUICK_LINK_ITEMS = [
  {
    key: 'quickStart' as const,
    path: '/docs',
    icon: RocketIcon,
  },
  {
    key: 'liquidGlass' as const,
    path: '/docs/liquid-glass',
    icon: SparklesIcon,
  },
  {
    key: 'componentsOverview' as const,
    path: '/docs/components',
    icon: LayoutGridIcon,
  },
  {
    key: 'blocksOverview' as const,
    path: '/docs/blocks',
    icon: BlocksIcon,
  },
] as const;

const EMPTY_ITEMS: SearchResultItem[] = [];

type CustomTagProps = {
  tagName?: string;
  children?: React.ReactNode;
  [key: string]: unknown;
};

function SearchCustomTag({ tagName, children, ...rest }: CustomTagProps) {
  const entries = Object.entries(rest).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string'
  );

  return (
    <span className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-md border border-black/[0.08] bg-black/[0.03] px-1.5 py-0.5 text-xs text-foreground dark:border-white/[0.1] dark:bg-white/[0.06]">
      {tagName && (
        <code className="rounded bg-(--liquid-blue)/15 px-1 py-0.25 font-mono text-[11px] font-medium text-(--liquid-blue)">
          {tagName}
        </code>
      )}
      {entries.map(([k, v]) => (
        <span key={k} className="inline-flex min-w-0 items-center gap-0.5 truncate text-muted-foreground">
          <span className="font-mono text-[11px] text-foreground/75">{k}:</span>
          <span className="truncate">{v}</span>
        </span>
      ))}
      {children ? <span className="ps-0.5">{children}</span> : null}
    </span>
  );
}

const searchMdComponents = {
  mark(props: React.ComponentProps<'span'>) {
    return (
      <span
        {...props}
        className="rounded-xs bg-(--liquid-blue)/15 text-(--liquid-blue) underline"
      />
    );
  },
  a: 'span' as const,
  p({ className, ...props }: React.ComponentProps<'p'>) {
    return (
      <p
        {...props}
        className={cn('m-0 min-w-0 leading-relaxed', className)}
      />
    );
  },
  strong({ className, ...props }: React.ComponentProps<'strong'>) {
    return (
      <strong
        {...props}
        className={cn('font-semibold text-foreground', className)}
      />
    );
  },
  code({ className, ...props }: React.ComponentProps<'code'>) {
    return (
      <code
        {...props}
        className={cn(
          'rounded-[5px] border border-black/[0.07] bg-black/[0.055] px-1.25 py-0.25 font-mono text-[0.86em] font-medium text-foreground/95',
          'dark:border-white/[0.1] dark:bg-white/[0.1] dark:text-white/95',
          className
        )}
      />
    );
  },
  pre({ className, ...props }: React.ComponentProps<'pre'>) {
    return (
      <pre
        {...props}
        className={cn(
          'my-1 flex max-h-20 flex-col overflow-hidden rounded-lg border border-black/[0.08] bg-black/[0.04] p-2 font-mono text-xs text-foreground/85',
          'dark:border-white/[0.1] dark:bg-white/[0.06]',
          '*:mask-[linear-gradient(to_bottom,white,white_30px,transparent_76px)]',
          '[&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:font-normal',
          className
        )}
      />
    );
  },
  custom: SearchCustomTag,
} as ToJsxOptions['components'];

const renderOptions: ToJsxOptions = {
  components: searchMdComponents,
};

function PassThrough({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

function TableCell({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={cn('min-w-0 not-last:truncate last:line-clamp-2', className)}
    />
  );
}

const tableRenderOptions: ToJsxOptions = {
  components: {
    ...searchMdComponents,
    table: PassThrough,
    thead: PassThrough,
    tbody: PassThrough,
    tr: PassThrough,
    th: TableCell,
    td: TableCell,
  } as ToJsxOptions['components'],
};

const rowRenderOptions: ToJsxOptions = {
  components: {
    ...tableRenderOptions.components,
    thead: () => null,
  } as ToJsxOptions['components'],
};

interface SearchPageSection {
  key: string;
  items: SearchResultItem[];
}

function groupSearchItemsByPage(items: SearchResultItem[]): SearchPageSection[] {
  const sections: SearchPageSection[] = [];
  for (const item of items) {
    if (item.type === 'page' || sections.length === 0) {
      sections.push({ key: item.id, items: [item] });
    } else {
      sections[sections.length - 1].items.push(item);
    }
  }
  return sections;
}

function getFirstSelectableValue(items: SearchResultItem[]): string {
  for (const item of items) {
    if (item.type === 'table') {
      if (item.rows[0]) return item.rows[0].id;
    } else {
      return item.id;
    }
  }
  return '';
}

function SearchResultRow({
  item,
  query,
  onSelect,
}: {
  item: SearchResultRecord;
  query: string;
  onSelect: (url: string) => void;
}) {
  const highlightRef = useHighlightQuery(query);
  const content = React.useMemo(
    () =>
      'hastContent' in item && item.hastContent
        ? toJsx(item.hastContent, renderOptions)
        : item.content,
    [item]
  );

  const isPage = item.type === 'page';
  const isHeading = item.type === 'heading';
  const isText = item.type === 'text';

  return (
    <CommandItem
      value={item.id}
      selectionTone="subtle"
      onSelect={() => onSelect(item.url)}
      className={cn(
        'relative min-h-0 w-full flex-col items-stretch gap-0.5 rounded-[11px] px-3 py-2 text-start text-[13.5px] md:px-2.5 md:py-2',
        isPage && 'pt-2 pb-1.5'
      )}
    >
      {!isPage && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-s-3.5 inset-y-0 w-px bg-black/[0.12] dark:bg-white/[0.15]"
        />
      )}

      {isPage && item.breadcrumbs && item.breadcrumbs.length > 0 && (
        <div className="mb-0.5 flex flex-wrap items-center gap-0.5 text-[11.5px] font-normal text-muted-foreground/85">
          {item.breadcrumbs.map((crumb, index) => (
            <React.Fragment key={`${crumb}-${index}`}>
              {index > 0 && (
                <ChevronRightIcon className="size-3 shrink-0 text-muted-foreground/65 rtl:rotate-180" />
              )}
              <span>{crumb}</span>
            </React.Fragment>
          ))}
        </div>
      )}

      {isHeading && (
        <HashIcon
          aria-hidden="true"
          className="pointer-events-none absolute inset-s-6 top-2.5 size-3.5 text-muted-foreground/80"
        />
      )}

      <div
        key={`${query}-${item.id}`}
        ref={highlightRef}
        className={cn(
          'min-w-0 break-words',
          isText && 'ps-4 text-[13px] leading-relaxed text-foreground/80',
          isHeading && 'ps-7.5 text-[13.5px] font-medium text-foreground',
          isPage && 'text-[14px] font-semibold tracking-[-0.01em] text-foreground'
        )}
      >
        {content}
      </div>
    </CommandItem>
  );
}

function SearchResultTableRow({
  row,
  table,
  query,
  onSelect,
}: {
  row: SearchResultRecord;
  table: SearchResultTable;
  query: string;
  onSelect: (url: string) => void;
}) {
  const highlightRef = useHighlightQuery(query);
  const content = React.useMemo(
    () =>
      toJsx(
        row.hastContent,
        table.header ? rowRenderOptions : tableRenderOptions
      ),
    [row.hastContent, table.header]
  );

  return (
    <CommandItem
      value={row.id}
      selectionTone="subtle"
      onSelect={() => onSelect(row.url)}
      className="col-span-full grid min-h-0 grid-cols-subgrid items-baseline gap-x-3 rounded-none px-3 py-2 text-[12.5px] not-first:border-t not-first:border-black/[0.06] dark:not-first:border-white/[0.08]"
    >
      <div
        key={`${query}-${row.id}`}
        ref={highlightRef}
        className={cn(
          'contents',
          !table.header &&
            '*:first:font-medium *:first:text-foreground *:nth-2:text-xs *:not-first:text-muted-foreground'
        )}
      >
        {content}
      </div>
    </CommandItem>
  );
}

function SearchResultTableBlock({
  table,
  query,
  onSelect,
}: {
  table: SearchResultTable;
  query: string;
  onSelect: (url: string) => void;
}) {
  const highlightRef = useHighlightQuery(query);
  const header = React.useMemo(
    () => (table.header ? toJsx(table.header, tableRenderOptions) : null),
    [table.header]
  );

  return (
    <div className="relative ms-3.5 border-s border-black/[0.12] py-1.5 ps-3.5 pe-1 dark:border-white/[0.15]">
      <div
        className="grid gap-x-3 overflow-hidden rounded-xl border border-black/[0.08] bg-black/[0.025] text-[12.5px] dark:border-white/[0.1] dark:bg-white/[0.04]"
        style={{
          gridTemplateColumns: `${'fit-content(30%) '.repeat(Math.max(0, table.columns - 1))}minmax(30%, 1fr)`,
        }}
      >
        {header && (
          <div
            key={`${query}-${table.id}-header`}
            ref={highlightRef}
            aria-hidden="true"
            className="col-span-full grid grid-cols-subgrid border-b border-black/[0.06] bg-black/[0.035] px-3 py-1.5 text-[11.5px] font-medium text-muted-foreground dark:border-white/[0.08] dark:bg-white/[0.05]"
          >
            {header}
          </div>
        )}
        {table.rows.map((row) => (
          <SearchResultTableRow
            key={row.id}
            row={row}
            table={table}
            query={query}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

export default function DefaultSearchDialog({
  open,
  onOpenChange,
}: SharedProps) {
  const router = useRouter();
  const { locale } = useI18n();
  const currentLocale = normalizeLocale(locale);
  const t = SITE_MESSAGES[currentLocale].search;
  const quickLinks = React.useMemo(
    () =>
      QUICK_LINK_ITEMS.map((item) => ({
        title: t[item.key],
        url: localizeHref(item.path, currentLocale),
        icon: item.icon,
      })),
    [currentLocale, t]
  );
  const [selectedValue, setSelectedValue] = React.useState('');
  // fumadocs caches the index download per URL, including a failed one, so after a failure
  // every search keeps failing until reload. Retrying bumps a query param to get a fresh cache key.
  const [attempt, setAttempt] = React.useState(0);
  const indexUrl = withBasePath(
    `/api/search/${currentLocale}.json${attempt > 0 ? `?retry=${attempt}` : ''}`
  );
  const search = useStaticSearch({
    from: indexUrl,
    locale: currentLocale,
    delayMs: 50,
  });

  // Start downloading the index as soon as the dialog opens instead of on the first keystroke.
  // Shares the module-level cache with useStaticSearch (same URL), so it is fetched only once.
  React.useEffect(() => {
    if (!open) return;
    const client = staticClient({ from: indexUrl, locale: currentLocale });
    Promise.resolve()
      .then(() => client.search(''))
      .catch(() => {});
  }, [open, indexUrl, currentLocale]);

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (!next) {
        search.onSearchChange('');
        setSelectedValue('');
      }
      onOpenChange(next);
    },
    [onOpenChange, search.onSearchChange]
  );

  const handleSelectUrl = React.useCallback(
    (url: string) => {
      router.push(url);
      handleOpenChange(false);
    },
    [handleOpenChange, router]
  );

  const hasQuery = search.search.trim().length > 0;
  const activeQuery = search.data?.query ?? search.search;
  const items = search.data?.items ?? EMPTY_ITEMS;
  const sections = React.useMemo(
    () => groupSearchItemsByPage(items),
    [items]
  );
  const firstSelectableValue = React.useMemo(
    () => (hasQuery ? getFirstSelectableValue(items) : quickLinks[0].url),
    [hasQuery, items, quickLinks]
  );

  React.useEffect(() => {
    if (!open) return;
    if (firstSelectableValue) {
      setSelectedValue(firstSelectableValue);
    }
  }, [open, activeQuery, hasQuery, firstSelectableValue]);

  const inputEndAdornment = (
    <div className="flex shrink-0 items-center gap-1.5">
      {search.isLoading && hasQuery && (
        <Spinner className="size-4 text-muted-foreground" />
      )}
      {hasQuery && (
        <Button
          glass={false}
          type="button"
          variant="secondary"
          size="icon-xs"
          aria-label={t.clearAriaLabel}
          onClick={() => search.onSearchChange('')}
          className="text-muted-foreground hover:text-foreground md:size-5"
        >
          <XIcon className="size-3" />
        </Button>
      )}
      <Kbd className="hidden md:inline-flex">ESC</Kbd>
    </div>
  );

  return (
    <CommandDialog
      open={open}
      onOpenChange={handleOpenChange}
      // Capture-phase ⌘K / Ctrl+K toggle: cmdk's built-in vim bindings treat Ctrl+K as "previous item"
      // and call preventDefault(), which makes Fumadocs' own hotkey ignore it while the dialog is open.
      shortcut="k"
      title={t.dialogTitle}
      description={t.dialogDescription}
      className="md:max-w-[640px]"
    >
      <Command
        shouldFilter={false}
        value={selectedValue}
        onValueChange={setSelectedValue}
      >
        <CommandInput
          value={search.search}
          onValueChange={search.onSearchChange}
          placeholder={t.placeholder}
          endAdornment={inputEndAdornment}
        />
        <CommandList className="md:max-h-[460px]">
          {!hasQuery ? (
            <CommandGroup heading={t.quickLinksHeading}>
              {quickLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <CommandItem
                    key={item.url}
                    value={item.url}
                    selectionTone="subtle"
                    onSelect={() => handleSelectUrl(item.url)}
                  >
                    <Icon />
                    <span>{item.title}</span>
                    <CommandShortcut>↵</CommandShortcut>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ) : sections.length > 0 ? (
            <div
              data-slot="docs-search-results"
              className="flex flex-col gap-2.5 py-0.5 md:gap-1.5"
            >
              {sections.map((section) => (
                <div
                  key={section.key}
                  className="flex flex-col rounded-2xl bg-black/[0.035] p-1 dark:bg-white/[0.05] md:rounded-none md:bg-transparent md:p-0 md:dark:bg-transparent"
                >
                  {section.items.map((item) =>
                    item.type === 'table' ? (
                      <SearchResultTableBlock
                        key={item.id}
                        table={item}
                        query={activeQuery}
                        onSelect={handleSelectUrl}
                      />
                    ) : (
                      <SearchResultRow
                        key={item.id}
                        item={item}
                        query={activeQuery}
                        onSelect={handleSelectUrl}
                      />
                    )
                  )}
                </div>
              ))}
            </div>
          ) : search.isLoading && !search.data ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Spinner aria-hidden="true" className="size-4" />
              <span>{t.loading}</span>
            </div>
          ) : search.error ? (
            <div className="flex flex-col items-center gap-3 py-10 text-sm text-muted-foreground">
              <span>{t.error}</span>
              <Button
                glass={false}
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setAttempt((n) => n + 1)}
              >
                {t.retry}
              </Button>
            </div>
          ) : (
            <CommandEmpty>{t.empty(search.search)}</CommandEmpty>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}

export function SidebarSearchTrigger() {
  const { setOpenSearch, enabled } = useSearchContext();
  const { locale } = useI18n();
  const t = SITE_MESSAGES[normalizeLocale(locale)].search;
  if (!enabled) return null;

  return (
    <Button glass={false}
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => setOpenSearch(true)}
      className="h-9 w-full justify-between rounded-full border border-black/[0.06] bg-black/[0.035] px-3 text-muted-foreground shadow-none transition-colors hover:bg-black/[0.065] hover:text-foreground dark:border-white/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.1] md:h-9 md:px-3"
    >
      <span className="inline-flex items-center gap-2 truncate">
        <SearchIcon className="size-3.5 shrink-0 opacity-75" />
        <span className="truncate text-[13px] font-normal">
          {t.triggerPlaceholder}
        </span>
      </span>
      <Kbd
        dir="ltr"
        className="ms-auto shrink-0 border-0 bg-black/[0.06] text-[11px] dark:bg-white/[0.1]"
      >
        ⌘K
      </Kbd>
    </Button>
  );
}

export function MobileSearchTrigger() {
  const { setOpenSearch, enabled } = useSearchContext();
  const { locale } = useI18n();
  const t = SITE_MESSAGES[normalizeLocale(locale)].search;
  if (!enabled) return null;

  return (
    <Button glass={false}
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={t.triggerAriaLabel}
      onClick={() => setOpenSearch(true)}
      className="text-muted-foreground"
    >
      <SearchIcon className="size-4" />
    </Button>
  );
}
