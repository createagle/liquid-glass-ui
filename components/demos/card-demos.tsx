'use client';

import * as React from 'react';
import { BellIcon, CloudIcon, SparklesIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';

export function CardLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [icloudSync, setIcloudSync] = React.useState(true);
  const [handoff, setHandoff] = React.useState(true);

  return (
    <Card glass={glass} refract className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>iCloud+ 同步概览</CardTitle>
        <CardDescription>
          独立背景层不会截断内部 Switch 的液态折射水滴效果。
        </CardDescription>
        <CardAction>
          <Badge glass={glass} variant="default">2 TB</Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-2.5">
        <Card size="sm" className="gap-0 py-0">
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <CloudIcon className="size-4 text-(--apple-blue)" />
                <span className="text-[13.5px] font-medium text-foreground">
                  照片与文稿自动同步
                </span>
              </div>
              <Switch glass={glass} checked={icloudSync} onCheckedChange={setIcloudSync} />
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <SparklesIcon className="size-4 text-(--apple-blue)" />
                <span className="text-[13.5px] font-medium text-foreground">
                  跨设备接力与剪贴板
                </span>
              </div>
              <Switch glass={glass} checked={handoff} onCheckedChange={setHandoff} />
            </div>
          </div>
        </Card>
      </CardContent>

      <CardFooter className="justify-end">
        <Button size="sm" variant="secondary">
          管理空间
        </Button>
        <Button size="sm" variant="default">
          立即同步
        </Button>
      </CardFooter>
    </Card>
  );
}

export function CardCompactDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Card glass={glass} size="sm" className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BellIcon className="size-4 text-(--apple-blue)" />
          <span>通知摘要 · 14:30</span>
        </CardTitle>
        <CardDescription>
          设计团队在“Apple Liquid UI”中新增了 3 条评论。
        </CardDescription>
        <CardAction>
          <Badge glass={glass} size="sm" variant="secondary">
            刚刚
          </Badge>
        </CardAction>
      </CardHeader>
    </Card>
  );
}
