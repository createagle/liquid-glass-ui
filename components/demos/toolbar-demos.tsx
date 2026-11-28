'use client';

import * as React from 'react';
import {
  ArrowUpFromLineIcon,
  BoldIcon,
  ChevronLeftIcon,
  EllipsisIcon,
  GridIcon,
  ItalicIcon,
  ListIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  ShareIcon,
  SidebarIcon,
  TrashIcon,
  UnderlineIcon,
} from 'lucide-react';
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  ToolbarSpacer,
} from '@/components/ui/toolbar';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';

export function ToolbarLiquidHeroDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      {/* iOS 27 navigation bar: back, title, grouped actions, prominent Done */}
      <Toolbar aria-label="文稿工具栏">
        <ToolbarButton size="icon" aria-label="返回">
          <ChevronLeftIcon />
        </ToolbarButton>
        <ToolbarSpacer />
        <ToolbarGroup>
          <ToolbarButton size="icon" aria-label="共享">
            <ShareIcon />
          </ToolbarButton>
          <ToolbarButton size="icon" aria-label="编辑">
            <PencilIcon />
          </ToolbarButton>
          <ToolbarButton size="icon" aria-label="更多">
            <EllipsisIcon />
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarButton variant="default">完成</ToolbarButton>
      </Toolbar>

      {/* macOS 27 window toolbar: sidebar toggle, view switcher, search */}
      <Toolbar aria-label="窗口工具栏">
        <ToolbarButton size="icon" aria-label="显示边栏">
          <SidebarIcon />
        </ToolbarButton>
        <ToggleGroup defaultValue={['grid']} aria-label="显示方式">
          <ToggleGroupItem value="grid" aria-label="图标">
            <GridIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="列表">
            <ListIcon />
          </ToggleGroupItem>
        </ToggleGroup>
        <ToolbarSpacer />
        <InputGroup className="w-44 md:w-52">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput placeholder="搜索" aria-label="搜索" />
        </InputGroup>
      </Toolbar>
    </div>
  );
}

export function ToolbarGroupsDemo() {
  return (
    <Toolbar aria-label="格式工具栏" className="w-fit">
      <ToggleGroup multiple defaultValue={['bold']} aria-label="文字样式">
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
      <ToolbarSeparator />
      <ToolbarGroup>
        <ToolbarButton size="icon" aria-label="上传">
          <ArrowUpFromLineIcon />
        </ToolbarButton>
        <ToolbarButton size="icon" variant="destructive" aria-label="删除">
          <TrashIcon />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarButton size="icon" variant="default" aria-label="新建">
        <PlusIcon />
      </ToolbarButton>
    </Toolbar>
  );
}

export function ToolbarContentLayerDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-2">
        <span className="text-[13px] text-muted-foreground md:text-[11.5px]">
          内容层（默认 Bordered，不是玻璃）
        </span>
        <div className="flex items-center gap-2.5">
          <Button size="icon" variant="secondary" aria-label="共享">
            <ShareIcon />
          </Button>
          <Button variant="secondary">取消</Button>
          <Button>完成</Button>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2">
        <span className="text-[13px] text-muted-foreground md:text-[11.5px]">
          控件层（Toolbar 内自动变为玻璃）
        </span>
        <Toolbar aria-label="控件层示例" className="w-fit">
          <ToolbarButton size="icon" variant="secondary" aria-label="共享">
            <ShareIcon />
          </ToolbarButton>
          <ToolbarButton variant="secondary">取消</ToolbarButton>
          <ToolbarButton variant="default">完成</ToolbarButton>
        </Toolbar>
      </div>
    </div>
  );
}
