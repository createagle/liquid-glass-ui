'use client';

import * as React from 'react';
import { TagIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ColorPicker, ColorPickerPanel } from '@/components/ui/color-picker';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function ColorPickerLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const [color, setColor] = React.useState('#0088FF');
  const valid = HEX_COLOR.test(color);

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <Field>
        <FieldLabel htmlFor={`${uid}-color`}>标签颜色</FieldLabel>
        <ColorPicker
          id={`${uid}-color`}
          name="tagColor"
          glass={glass}
          title="标签颜色"
          value={color}
          onValueChange={setColor}
        />
        <FieldDescription>点左侧色块打开取色面板，也可以直接输入十六进制色值。</FieldDescription>
      </Field>
      <span
        className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-medium text-white shadow-sm transition-colors"
        style={{ backgroundColor: valid ? color : '#8E8E93' }}
      >
        <TagIcon className="size-3.5" />
        {valid ? '设计评审' : '未设置颜色'}
      </span>
    </div>
  );
}

export function ColorPickerPanelDemo({ glass = true }: { glass?: boolean }) {
  const [color, setColor] = React.useState('#CB30E0');

  return (
    <Card glass={glass} className="w-full max-w-[18rem] gap-3">
      <CardHeader>
        <CardTitle>文字颜色</CardTitle>
        <CardDescription className="font-mono" style={{ color }}>
          {color}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ColorPickerPanel value={color} onValueChange={setColor} />
      </CardContent>
    </Card>
  );
}

export function ColorPickerStatesDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();

  return (
    <FieldGroup className="w-full max-w-xs">
      <Field>
        <FieldLabel htmlFor={`${uid}-empty`}>未设置（默认尺寸）</FieldLabel>
        <ColorPicker id={`${uid}-empty`} glass={glass} title="背景色" />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${uid}-sm`}>小尺寸 · 自定义预设</FieldLabel>
        <ColorPicker
          id={`${uid}-sm`}
          glass={glass}
          size="sm"
          defaultValue="#34C759"
          presets={['#34C759', '#00C8B3', '#00C0E8', '#0088FF', '#6155F5', '#FF2D55']}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${uid}-readonly`}>只读</FieldLabel>
        <ColorPicker id={`${uid}-readonly`} glass={glass} defaultValue="#FF8D28" readOnly />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${uid}-disabled`}>禁用</FieldLabel>
        <ColorPicker id={`${uid}-disabled`} glass={glass} defaultValue="#FF383C" disabled />
      </Field>
    </FieldGroup>
  );
}
