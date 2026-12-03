'use client';

import * as React from 'react';

import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { DynamicIcon, IconPicker } from '@/components/ui/icon-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

export function IconPickerLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const [icon, setIcon] = React.useState('lucide:sparkles');

  return (
    <FieldGroup className="w-full max-w-xs">
      <Field>
        <FieldLabel htmlFor={`${uid}-icon`}>Menu Icon</FieldLabel>
        <IconPicker
          id={`${uid}-icon`}
          name="icon"
          glass={glass}
          className="w-full"
          title="Menu Icon"
          value={icon}
          onValueChange={setIcon}
        />
        <FieldDescription>Search by keyword or switch icon sets.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor={`${uid}-empty`}>Empty · Material Design Icons</FieldLabel>
        <IconPicker
          id={`${uid}-empty`}
          glass={glass}
          size="sm"
          className="w-full"
          defaultPrefix="mdi"
          title="Category Icon"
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

/** The panel is a popover on desktop and a bottom drawer on phones, where everything opened in it is its next page. */
export function IconPickerInDrawerDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button glass={glass} variant="secondary">
            Edit Category
          </Button>
        }
      />
      <PopoverContent glass={glass} className="w-80">
        <PopoverHeader>
          <PopoverTitle>Edit Category</PopoverTitle>
        </PopoverHeader>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor={`${uid}-name`}>Name</FieldLabel>
            <Input id={`${uid}-name`} defaultValue="Travel" />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${uid}-icon`}>Icon</FieldLabel>
            <IconPicker
              id={`${uid}-icon`}
              className="w-full"
              title="Icon"
              defaultValue="lucide:plane"
            />
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
