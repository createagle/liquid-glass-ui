'use client';

import * as React from 'react';
import {
  ArchiveIcon,
  BellIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleAlertIcon,
  CloudIcon,
  CopyIcon,
  EllipsisIcon,
  InboxIcon,
  InfoIcon,
  PencilIcon,
  PlusIcon,
  ShareIcon,
  TrashIcon,
} from 'lucide-react';
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@/components/ui/avatar';
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { ButtonGroup, ButtonGroupText } from '@/components/ui/button-group';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

export function AvatarDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <Avatar size="sm">
        <AvatarFallback>TC</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="https://github.com/shadcn.png" alt="shadcn" />
        <AvatarFallback>CN</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>王</AvatarFallback>
        <AvatarBadge />
      </Avatar>
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>李</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>张</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>陈</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}

export function AlertDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Alert glass={glass}>
        <InfoIcon />
        <AlertTitle>软件更新可用</AlertTitle>
        <AlertDescription>
          macOS 27.1 包含安全性改进与错误修复。
        </AlertDescription>
        <AlertAction>
          <Button size="xs" variant="secondary">
            更新
          </Button>
        </AlertAction>
      </Alert>
      <Alert glass={glass} variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>iCloud 储存空间已满</AlertTitle>
        <AlertDescription>
          照片与文稿将不再同步，请升级 iCloud+ 或释放空间。
        </AlertDescription>
      </Alert>
    </div>
  );
}

export function BreadcrumbDemo() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">iCloud 云盘</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">设计</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Liquid Glass.sketch</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function PaginationDemo() {
  const [page, setPage] = React.useState(2);
  const go = (p: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    setPage(Math.min(10, Math.max(1, p)));
  };

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#" onClick={go(page - 1)} />
        </PaginationItem>
        {[1, 2, 3].map((p) => (
          <PaginationItem key={p}>
            <PaginationLink href="#" isActive={page === p} onClick={go(p)}>
              {p}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#" isActive={page === 10} onClick={go(10)}>
            10
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#" onClick={go(page + 1)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

const FILES = [
  {
    name: 'Liquid Glass.sketch',
    kind: 'Sketch 文稿',
    size: '128 MB',
    date: '今天 09:41',
  },
  {
    name: '发布会.key',
    kind: 'Keynote 讲演',
    size: '86.4 MB',
    date: '昨天 18:20',
  },
  {
    name: '预算.numbers',
    kind: 'Numbers 表格',
    size: '1.2 MB',
    date: '11月24日',
  },
  { name: '说明.pages', kind: 'Pages 文稿', size: '640 KB', date: '11月20日' },
];

export function TableDemo({ glass = true }: { glass?: boolean }) {
  const [selected, setSelected] = React.useState(0);

  return (
    <div className="w-full max-w-xl">
      <Table glass={glass}>
        <TableCaption>iCloud 云盘中的最近项目</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>名称</TableHead>
            <TableHead>种类</TableHead>
            <TableHead className="text-right">大小</TableHead>
            <TableHead className="hidden sm:table-cell">修改日期</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {FILES.map((file, i) => (
            <TableRow
              key={file.name}
              data-state={selected === i ? 'selected' : undefined}
              onClick={() => setSelected(i)}
              className="cursor-default"
            >
              <TableCell className="font-medium">{file.name}</TableCell>
              <TableCell className="text-muted-foreground">
                {file.kind}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {file.size}
              </TableCell>
              <TableCell className="hidden text-muted-foreground sm:table-cell">
                {file.date}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function ScrollAreaDemo() {
  return (
    <ScrollArea className="h-64 w-56 rounded-[16px] bg-white/70 shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] md:rounded-[12px] dark:bg-white/[0.06]">
      <div className="p-4">
        <h4 className="mb-3 text-[15px] font-semibold md:text-[13px]">
          版本历史
        </h4>
        {Array.from({ length: 30 }, (_, i) => (
          <React.Fragment key={i}>
            <div className="py-1 text-[15px] md:text-[13px]">
              macOS 27.{30 - i}
            </div>
            <Separator className="my-1.5" />
          </React.Fragment>
        ))}
      </div>
    </ScrollArea>
  );
}

export function SeparatorDemo() {
  return (
    <div className="w-full max-w-xs">
      <div className="text-[15px] font-semibold md:text-[13px]">
        Apple Liquid UI
      </div>
      <p className="text-[13px] text-muted-foreground md:text-[11.5px]">
        macOS 27 与 iOS 27 液态玻璃组件库
      </p>
      <Separator className="my-4" />
      <div className="flex h-5 items-center gap-4 text-[15px] md:text-[13px]">
        <span>文档</span>
        <Separator orientation="vertical" />
        <span>组件</span>
        <Separator orientation="vertical" />
        <span>Registry</span>
      </div>
    </div>
  );
}

export function ItemDemo({ glass = true }: { glass?: boolean }) {
  return (
    <ItemGroup className="max-w-md">
      <Item glass={glass} variant="muted">
        <ItemMedia variant="icon">
          <CloudIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>iCloud 云盘</ItemTitle>
          <ItemDescription>已使用 124 GB，共 200 GB</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Switch glass={glass} defaultChecked aria-label="iCloud 云盘" />
        </ItemActions>
      </Item>
      <Item glass={glass} variant="outline" render={<a href="#" />}>
        <ItemMedia variant="icon">
          <BellIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>通知</ItemTitle>
          <ItemDescription>横幅、声音与标记</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon className="size-4 text-muted-foreground" />
        </ItemActions>
      </Item>
    </ItemGroup>
  );
}

export function EmptyDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Empty glass={glass} className="max-w-md">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <InboxIcon />
        </EmptyMedia>
        <EmptyTitle>没有邮件</EmptyTitle>
        <EmptyDescription>收件箱中的新邮件会显示在这里。</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">
          <PlusIcon />
          新建邮件
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function InputOTPDemo({ glass = true }: { glass?: boolean }) {
  const [value, setValue] = React.useState('');

  return (
    <div className="flex flex-col items-center gap-3">
      <InputOTP glass={glass} maxLength={6} value={value} onChange={setValue}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <p className="text-[13px] text-muted-foreground md:text-[11.5px]">
        {value.length === 6
          ? `已输入验证码 ${value}`
          : '请输入发送到你设备上的 6 位验证码'}
      </p>
    </div>
  );
}

export function ButtonGroupDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <ButtonGroup glass={glass}>
        <Button glass={glass} variant="secondary">
          <ArchiveIcon />
          归档
        </Button>
        <Button glass={glass} variant="secondary">
          <ShareIcon />
          共享
        </Button>
        <Button glass={glass} variant="destructive">
          <TrashIcon />
          删除
        </Button>
      </ButtonGroup>
      <ButtonGroup glass={glass}>
        <ButtonGroupText>apple.com/</ButtonGroupText>
        <Button glass={glass} variant="secondary" size="icon" aria-label="复制">
          <CopyIcon />
        </Button>
      </ButtonGroup>
    </div>
  );
}

export function ButtonGroupGlassDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-md items-center gap-2.5 md:gap-2">
      <Button glass={glass} size="icon" variant="ghost" aria-label="返回">
        <ChevronLeftIcon />
      </Button>
      <div className="flex-1" />
      <ButtonGroup glass={glass} aria-label="文稿操作">
        <Button glass={glass} size="icon" variant="ghost" aria-label="共享">
          <ShareIcon />
        </Button>
        <Button glass={glass} size="icon" variant="ghost" aria-label="编辑">
          <PencilIcon />
        </Button>
        <Button glass={glass} size="icon" variant="ghost" aria-label="更多">
          <EllipsisIcon />
        </Button>
      </ButtonGroup>
      <Button glass={glass}>完成</Button>
    </div>
  );
}

export function KbdDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 text-[15px] md:text-[13px]">
      <div className="flex items-center gap-2">
        聚焦搜索
        <KbdGroup glass={glass}>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </div>
      <div className="flex items-center gap-2">
        截屏
        <KbdGroup glass={glass}>
          <Kbd>⇧</Kbd>
          <Kbd>⌘</Kbd>
          <Kbd>4</Kbd>
        </KbdGroup>
      </div>
    </div>
  );
}

const SLIDE_COLORS = [
  'from-[#0a84ff] to-[#5e5ce6]',
  'from-[#ff375f] to-[#ff9f0a]',
  'from-[#30d158] to-[#64d2ff]',
  'from-[#bf5af2] to-[#ff2d55]',
];

export function CarouselDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Carousel className="w-full max-w-[16rem] sm:max-w-xs">
      <CarouselContent>
        {SLIDE_COLORS.map((color, i) => (
          <CarouselItem key={color}>
            <div
              className={`flex aspect-square items-center justify-center rounded-[22px] bg-linear-to-br text-4xl font-semibold text-white ${color}`}
            >
              {i + 1}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious glass={glass} />
      <CarouselNext glass={glass} />
    </Carousel>
  );
}

export function ResizableDemo() {
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="max-w-lg overflow-hidden rounded-[18px] bg-white/70 shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] md:rounded-[12px] dark:bg-white/[0.06]"
    >
      <ResizablePanel defaultSize="35%" minSize="20%">
        <div className="flex h-56 items-center justify-center text-[15px] font-medium text-muted-foreground md:text-[13px]">
          边栏
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="65%">
        <div className="flex h-56 items-center justify-center text-[15px] font-medium text-muted-foreground md:text-[13px]">
          内容
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
