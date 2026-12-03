'use client';

import * as React from 'react';
import { TagIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ColorPicker, ColorPickerPanel } from '@/components/ui/color-picker';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function ColorPickerLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const [color, setColor] = React.useState('#0088FF');
  const valid = HEX_COLOR.test(color);

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <Field>
        <FieldLabel htmlFor={`${uid}-color`}>Tag Color</FieldLabel>
        <ColorPicker
          id={`${uid}-color`}
          name="tagColor"
          glass={glass}
          title="Tag Color"
          value={color}
          onValueChange={setColor}
        />
        <FieldDescription>Pick a swatch or enter a hex value.</FieldDescription>
      </Field>
      <span
        className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-medium text-white shadow-sm transition-colors"
        style={{ backgroundColor: valid ? color : '#8E8E93' }}
      >
        <TagIcon className="size-3.5" />
        {valid ? 'Design Review' : 'No Color'}
      </span>
    </div>
  );
}

export function ColorPickerPanelDemo({ glass = true }: { glass?: boolean }) {
  const [color, setColor] = React.useState('#CB30E0');

  return (
    <Card glass={glass} className="w-full max-w-[18rem] gap-3">
      <CardHeader>
        <CardTitle>Text Color</CardTitle>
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
        <FieldLabel htmlFor={`${uid}-empty`}>Empty (Default)</FieldLabel>
        <ColorPicker id={`${uid}-empty`} glass={glass} title="Background Color" />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${uid}-sm`}>Small · Custom Presets</FieldLabel>
        <ColorPicker
          id={`${uid}-sm`}
          glass={glass}
          size="sm"
          defaultValue="#34C759"
          presets={['#34C759', '#00C8B3', '#00C0E8', '#0088FF', '#6155F5', '#FF2D55']}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${uid}-readonly`}>Read-only</FieldLabel>
        <ColorPicker id={`${uid}-readonly`} glass={glass} defaultValue="#FF8D28" readOnly />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${uid}-disabled`}>Disabled</FieldLabel>
        <ColorPicker id={`${uid}-disabled`} glass={glass} defaultValue="#FF383C" disabled />
      </Field>
    </FieldGroup>
  );
}

/** The panel is a popover on desktop and a bottom drawer on phones, where everything opened in it is its next page. */
export function ColorPickerInDrawerDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button glass={glass} variant="secondary">
            <TagIcon />
            Edit Tag
          </Button>
        }
      />
      <PopoverContent glass={glass} className="w-80">
        <PopoverHeader>
          <PopoverTitle>Edit Tag</PopoverTitle>
        </PopoverHeader>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor={`${uid}-name`}>Name</FieldLabel>
            <Input id={`${uid}-name`} defaultValue="Design Review" />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${uid}-color`}>Color</FieldLabel>
            <ColorPicker id={`${uid}-color`} title="Color" defaultValue="#0088FF" />
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
