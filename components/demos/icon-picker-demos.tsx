'use client';

import * as React from 'react';

import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { DynamicIcon, IconPicker } from '@/components/ui/icon-picker';

export function IconPickerLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const [icon, setIcon] = React.useState('lucide:sparkles');

  return (
    <FieldGroup className="w-full max-w-xs">
      <Field>
        <FieldLabel htmlFor={`${uid}-icon`}>菜单图标</FieldLabel>
        <IconPicker
          id={`${uid}-icon`}
          name="icon"
          glass={glass}
          className="w-full"
          title="菜单图标"
          value={icon}
          onValueChange={setIcon}
        />
        <FieldDescription>搜索关键词，或在右上角切换图标集浏览。</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor={`${uid}-empty`}>未选择 · 默认浏览 Material Design Icons</FieldLabel>
        <IconPicker
          id={`${uid}-empty`}
          glass={glass}
          size="sm"
          className="w-full"
          defaultPrefix="mdi"
          title="分类图标"
        />
      </Field>
    </FieldGroup>
  );
}

const NAMES = [
  'BookOpen',
  'settings',
  'mdi:home-variant',
  'ph:rocket-launch-duotone',
  'tabler:brand-github',
  'solar:heart-angle-bold',
  'fluent-emoji-flat:sparkles',
  'logos:apple',
];

export function DynamicIconDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-2 sm:grid-cols-4">
      {NAMES.map((name) => (
        <div
          key={name}
          className="flex flex-col items-center gap-2 rounded-2xl bg-black/[0.04] px-2 py-3 dark:bg-white/[0.07]"
        >
          <DynamicIcon name={name} className="size-7 text-foreground" />
          <code className="max-w-full truncate text-[11px] text-muted-foreground">{name}</code>
        </div>
      ))}
    </div>
  );
}
