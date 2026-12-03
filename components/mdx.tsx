import * as React from 'react';
import Link from 'next/link';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { cn } from 'cn';

import { ComponentPreview } from '@/components/component-preview';
import { FilePreviewFormatMatrix } from '@/components/file-preview-format-matrix';
import { MdxCodeBlock } from '@/components/mdx-code-block';
import { getDocsLinkIcon } from '@/lib/docs-icons';
import { Button } from '@/components/ui/button';
import {
  Card as UICard,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ButtonAllVariantsDemo,
  ButtonLiquidHeroDemo,
  ButtonOverGlassDemo,
  ButtonSizesDemo,
} from '@/components/demos/button-demos';
import {
  TabsFloatingTabBarDemo,
  TabsLineDemo,
  TabsLiquidHeroDemo,
  TabsSegmentedDemo,
  TabsVerticalDemo,
} from '@/components/demos/tabs-demos';
import {
  SelectControlledDemo,
  SelectGroupedDemo,
  SelectLiquidHeroDemo,
  SelectVariantsDemo,
} from '@/components/demos/select-demos';

function MdxCards({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'not-prose my-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2',
        className
      )}
      {...props}
    />
  );
}

function MdxCard({
  title,
  description,
  href,
  icon,
  children,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  href?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  // Component / block links get the same icon as in the sidebar.
  const LinkIcon = !icon && href ? getDocsLinkIcon(href) : null;

  const card = (
    <UICard
      glass={false}
      surface="default"
      size="sm"
      className={cn(
        'h-full transition-colors duration-150',
        href &&
          'hover:bg-black/[0.02] dark:hover:bg-white/[0.04]',
        className
      )}
    >
      <CardHeader className="gap-1.5">
        {icon ? (
          <div className="mb-1 text-muted-foreground [&_svg]:size-4">
            {icon}
          </div>
        ) : null}
        <CardTitle className="flex items-center gap-2 transition-colors group-hover/mdx-card:text-(--liquid-blue)">
          {LinkIcon ? (
            <LinkIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground transition-colors group-hover/mdx-card:text-(--liquid-blue)"
            />
          ) : null}
          <span className="min-w-0">{title}</span>
        </CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
        {children}
      </CardHeader>
    </UICard>
  );

  if (href) {
    const isExternal = /^https?:\/\//.test(href);
    return isExternal ? (
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className="group/mdx-card block h-full no-underline"
      >
        {card}
      </a>
    ) : (
      <Link href={href} className="group/mdx-card block h-full no-underline">
        {card}
      </Link>
    );
  }

  return card;
}

function MdxTable({ className, ...props }: React.ComponentProps<'table'>) {
  return (
    <div className="not-prose my-5">
      <Table glass={false} surface="default" className={className} {...props} />
    </div>
  );
}

function MdxTableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <TableCell
      className={cn('whitespace-normal align-top leading-relaxed', className)}
      {...props}
    />
  );
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    pre: MdxCodeBlock,
    Cards: MdxCards,
    Card: MdxCard,
    table: MdxTable,
    thead: TableHeader,
    tbody: TableBody,
    tr: TableRow,
    th: TableHead,
    td: MdxTableCell,
    ComponentPreview,
    FilePreviewFormatMatrix,
    Button,
    ButtonLiquidHeroDemo,
    ButtonAllVariantsDemo,
    ButtonSizesDemo,
    ButtonOverGlassDemo,
    TabsLiquidHeroDemo,
    TabsFloatingTabBarDemo,
    TabsSegmentedDemo,
    TabsLineDemo,
    TabsVerticalDemo,
    SelectLiquidHeroDemo,
    SelectVariantsDemo,
    SelectGroupedDemo,
    SelectControlledDemo,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
