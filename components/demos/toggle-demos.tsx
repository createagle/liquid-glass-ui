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
      <Toggle glass={glass} aria-label="切换侧边栏" defaultPressed>
        <SidebarIcon />
      </Toggle>
      <ToggleGroup glass={glass} multiple defaultValue={['bold']}>
        <ToggleGroupItem value="bold" aria-label="粗体">
          <BoldIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="斜体">
          <ItalicIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="下划线">
          <UnderlineIcon />
        </ToggleGroupItem>
      </ToggleGroup>
      <Toggle glass={glass} aria-label="收藏">
        <StarIcon />
        收藏
      </Toggle>
    </div>
  );
}

export function ToggleVariantsDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Toggle glass={glass} aria-label="书签（默认）">
          <BookmarkIcon />
          默认
        </Toggle>
        <Toggle glass={glass} variant="outline" aria-label="书签（描边）">
          <BookmarkIcon />
          描边
        </Toggle>
        <Toggle glass={glass} aria-label="书签（玻璃）">
          <BookmarkIcon />
          玻璃
        </Toggle>
        <Toggle glass={glass} variant="outline" disabled aria-label="禁用">
          禁用
        </Toggle>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Toggle glass={glass} size="sm" variant="outline" defaultPressed aria-label="小号">
          <StarIcon />
        </Toggle>
        <Toggle glass={glass} size="default" variant="outline" defaultPressed aria-label="默认">
          <StarIcon />
        </Toggle>
        <Toggle glass={glass} size="lg" variant="outline" defaultPressed aria-label="大号">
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
      <ToggleGroup glass={glass}
        value={view}
        onValueChange={(next) => {
          // Keep one segment selected like a native segmented control
          if (next.length > 0) setView(next);
        }}
      >
        <ToggleGroupItem value="list" aria-label="列表">
          <ListIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="grid" aria-label="网格">
          <GridIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="columns" aria-label="分栏">
          <Columns3Icon />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup glass={glass} size="sm" multiple defaultValue={['left']}>
        <ToggleGroupItem value="left">
          <AlignLeftIcon />
          左对齐
        </ToggleGroupItem>
        <ToggleGroupItem value="center">
          <AlignCenterIcon />
          居中
        </ToggleGroupItem>
        <ToggleGroupItem value="right">
          <AlignRightIcon />
          右对齐
        </ToggleGroupItem>
      </ToggleGroup>
      <p className="text-muted-foreground text-xs">当前视图：{view.join('、')}</p>
    </div>
  );
}

export function ToggleGroupSpacingDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <ToggleGroup glass={glass} variant="outline" spacing={2} multiple defaultValue={['b']}>
        <ToggleGroupItem value="b" aria-label="粗体">
          <BoldIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="i" aria-label="斜体">
          <ItalicIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="u" aria-label="下划线">
          <UnderlineIcon />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup glass={glass} orientation="vertical" defaultValue={['left']}>
        <ToggleGroupItem value="left">
          <AlignLeftIcon />
          左对齐
        </ToggleGroupItem>
        <ToggleGroupItem value="center">
          <AlignCenterIcon />
          居中
        </ToggleGroupItem>
        <ToggleGroupItem value="right">
          <AlignRightIcon />
          右对齐
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}

export function ToggleOverGlassDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Card glass={glass} className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>文本样式</CardTitle>
        <CardDescription>玻璃卡片上的切换按钮自动改用 Over-Glass 平涂样式</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        <ToggleGroup glass multiple defaultValue={['italic']}>
          <ToggleGroupItem value="bold" aria-label="粗体">
            <BoldIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="斜体">
            <ItalicIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="下划线">
            <UnderlineIcon />
          </ToggleGroupItem>
        </ToggleGroup>
        <Toggle glass variant="outline" aria-label="收藏">
          <StarIcon />
          收藏
        </Toggle>
      </CardContent>
    </Card>
  );
}
