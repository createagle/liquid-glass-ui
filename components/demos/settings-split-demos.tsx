'use client';

import * as React from 'react';
import { BellIcon, HandIcon, PaletteIcon, SettingsIcon, UserRoundIcon } from 'lucide-react';

import { SettingsSplit, type SettingsNavItem } from '@/components/blocks/settings-split';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

const SECTIONS = [
  { key: 'general', title: '通用', subtitle: '语言、日期与时间', icon: SettingsIcon, tile: 'bg-[#8e8e93]' },
  { key: 'account', title: '账户', subtitle: '姓名、邮箱与密码', icon: UserRoundIcon, tile: 'bg-(--apple-blue)' },
  { key: 'appearance', title: '外观', subtitle: '浅色、深色与强调色', icon: PaletteIcon, tile: 'bg-[#6155f5]' },
  { key: 'notifications', title: '通知', subtitle: '横幅、声音与角标', icon: BellIcon, tile: 'bg-[#ff383c]' },
  { key: 'privacy', title: '隐私与安全', subtitle: '定位、相机与麦克风', icon: HandIcon, tile: 'bg-[#0088ff]' },
] as const;

type SectionKey = (typeof SECTIONS)[number]['key'];

export function SettingsSplitDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const [active, setActive] = React.useState<SectionKey>('account');
  const [name, setName] = React.useState('Tim Apple');
  const dirty = name !== 'Tim Apple';

  const items: SettingsNavItem[] = SECTIONS.map((section) => ({
    ...section,
    active: section.key === active,
    onClick: () => setActive(section.key),
    badge:
      section.key === 'account' && dirty ? (
        <span className="rounded-full bg-[#ff8d28]/15 px-1.5 text-[11px] font-semibold text-[#c96a12] dark:text-[#ffb05c]">
          未保存
        </span>
      ) : undefined,
  }));
  const current = SECTIONS.find((section) => section.key === active)!;

  return (
    <SettingsSplit
      label="设置"
      items={items}
      glass={glass}
      className="w-full max-w-4xl md:h-[420px]"
    >
      <Card glass={glass} className="flex-1">
        <CardHeader>
          <CardTitle>{current.title}</CardTitle>
          <CardDescription>{current.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          {active === 'account' ? (
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor={`${uid}-name`}>姓名</FieldLabel>
                <Input id={`${uid}-name`} value={name} onChange={(event) => setName(event.target.value)} />
                <FieldDescription>改动后左侧导航会出现「未保存」标记，收起时显示为橙色圆点。</FieldDescription>
              </Field>
            </FieldGroup>
          ) : (
            <FieldGroup>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor={`${uid}-${active}-a`}>启用{current.title}同步</FieldLabel>
                  <FieldDescription>在所有设备间保持一致。</FieldDescription>
                </FieldContent>
                <Switch id={`${uid}-${active}-a`} defaultChecked />
              </Field>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor={`${uid}-${active}-b`}>显示在菜单栏</FieldLabel>
                  <FieldDescription>拖动左右之间的竖条可调整导航宽度，往左拖到底收起为图标。</FieldDescription>
                </FieldContent>
                <Switch id={`${uid}-${active}-b`} />
              </Field>
            </FieldGroup>
          )}
        </CardContent>
      </Card>
    </SettingsSplit>
  );
}
