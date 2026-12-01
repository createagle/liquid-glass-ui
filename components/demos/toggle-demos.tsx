'use client';

import * as React from 'react';
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  BookmarkIcon,
  Columns3Icon,
  GridIcon,
  ItalicIcon,
  ListIcon,
  SidebarIcon,
  StarIcon,
  UnderlineIcon,
} from 'lucide-react';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function ToggleLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Toggle glass={glass} aria-label="Toggle sidebar" defaultPressed>
        <SidebarIcon />
      </Toggle>
      <ToggleGroup glass={glass} multiple defaultValue={['bold']}>
        <ToggleGroupItem value="bold" aria-label="Bold">
          <BoldIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
          <ItalicIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Underline">
          <UnderlineIcon />
        </ToggleGroupItem>
      </ToggleGroup>
      <Toggle glass={glass} aria-label="Favorite">
        <StarIcon />
        Favorite
      </Toggle>
    </div>
  );
}

export function ToggleVariantsDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Toggle glass={glass} aria-label="Bookmark (default)">
          <BookmarkIcon />
          Default
        </Toggle>
        <Toggle glass={glass} variant="outline" aria-label="Bookmark (outline)">
          <BookmarkIcon />
          Outline
        </Toggle>
        <Toggle glass={glass} aria-label="Bookmark (glass)">
          <BookmarkIcon />
          Glass
        </Toggle>
        <Toggle glass={glass} variant="outline" disabled aria-label="Disabled">
          Disabled
        </Toggle>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Toggle glass={glass} size="sm" variant="outline" defaultPressed aria-label="Small">
          <StarIcon />
        </Toggle>
        <Toggle glass={glass} size="default" variant="outline" defaultPressed aria-label="Default">
          <StarIcon />
        </Toggle>
        <Toggle glass={glass} size="lg" variant="outline" defaultPressed aria-label="Large">
          <StarIcon />
        </Toggle>
      </div>
    </div>
  );
}

export function ToggleGroupSegmentedDemo({ glass = true }: { glass?: boolean }) {
  const [view, setView] = React.useState<string[]>(['grid']);

  return (
    <div className="flex flex-col items-center gap-4">
      <ToggleGroup
        glass={glass}
        value={view}
        onValueChange={(next) => {
          // Keep one segment selected like a native segmented control
          if (next.length > 0) setView(next);
        }}
      >
        <ToggleGroupItem value="list" aria-label="List">
          <ListIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="grid" aria-label="Grid">
          <GridIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="columns" aria-label="Columns">
          <Columns3Icon />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup glass={glass} size="sm" multiple defaultValue={['left']}>
        <ToggleGroupItem value="left">
          <AlignLeftIcon />
          Left
        </ToggleGroupItem>
        <ToggleGroupItem value="center">
          <AlignCenterIcon />
          Center
        </ToggleGroupItem>
        <ToggleGroupItem value="right">
          <AlignRightIcon />
          Right
        </ToggleGroupItem>
      </ToggleGroup>
      <p className="text-muted-foreground text-xs">View: {view.join(', ')}</p>
    </div>
  );
}

export function ToggleGroupSpacingDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <ToggleGroup glass={glass} variant="outline" spacing={2} multiple defaultValue={['b']}>
        <ToggleGroupItem value="b" aria-label="Bold">
          <BoldIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="i" aria-label="Italic">
          <ItalicIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="u" aria-label="Underline">
          <UnderlineIcon />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup glass={glass} orientation="vertical" defaultValue={['left']}>
        <ToggleGroupItem value="left">
          <AlignLeftIcon />
          Left
        </ToggleGroupItem>
        <ToggleGroupItem value="center">
          <AlignCenterIcon />
          Center
        </ToggleGroupItem>
        <ToggleGroupItem value="right">
          <AlignRightIcon />
          Right
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}

export function ToggleOverGlassDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Card glass={glass} className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Text Style</CardTitle>
        <CardDescription>Format your selected text.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        <ToggleGroup glass multiple defaultValue={['italic']}>
          <ToggleGroupItem value="bold" aria-label="Bold">
            <BoldIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic">
            <ItalicIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline">
            <UnderlineIcon />
          </ToggleGroupItem>
        </ToggleGroup>
        <Toggle glass variant="outline" aria-label="Favorite">
          <StarIcon />
          Favorite
        </Toggle>
      </CardContent>
    </Card>
  );
}
