'use client';

import * as React from 'react';

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/components/ui/combobox';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';

const FRAMEWORKS = [
  'Next.js',
  'React 19',
  'Tailwind CSS v4',
  'Base UI',
  'Motion',
  'Fumadocs',
] as const;

export function ComboboxLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [value, setValue] = React.useState<string | null>('Next.js');

  return (
    <div className="flex w-full max-w-xs flex-col gap-2.5">
      <Combobox
        items={FRAMEWORKS}
        value={value}
        onValueChange={(next) => setValue(next)}
      >
        <ComboboxInput glass={glass} placeholder="Search or select framework…" showClear />
        <ComboboxContent glass={glass}>
          <ComboboxEmpty>No matches found</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <p className="px-1 text-xs text-muted-foreground">
        Selected: {value ?? 'None'}
      </p>
    </div>
  );
}

const DEVICES = [
  'MacBook Pro 16"',
  'iPhone 17 Pro',
  'iPad Pro M5',
  'Apple Vision Pro',
  'Studio Display',
  'AirPods Max',
] as const;

export function ComboboxMultipleDemo({ glass = true }: { glass?: boolean }) {
  const anchor = useComboboxAnchor();
  const [values, setValues] = React.useState<string[]>([
    'MacBook Pro 16"',
    'iPhone 17 Pro',
  ]);

  return (
    <div className="w-full max-w-sm">
      <Combobox
        multiple
        items={DEVICES}
        value={values}
        onValueChange={(next) => setValues(next)}
      >
        <ComboboxChips glass={glass} ref={anchor}>
          <ComboboxValue>
            {(selected: string[]) => (
              <>
                {selected.map((item) => (
                  <ComboboxChip key={item}>{item}</ComboboxChip>
                ))}
                <ComboboxChipsInput
                  placeholder={selected.length === 0 ? 'Search and add devices…' : ''}
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent glass={glass} anchor={anchor}>
          <ComboboxEmpty>No matching devices</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

interface TimezoneGroup {
  value: string;
  items: string[];
}

const TIMEZONE_GROUPS: TimezoneGroup[] = [
  {
    value: 'Asia',
    items: ['Shanghai (UTC+8)', 'Singapore (UTC+8)', 'Tokyo (UTC+9)'],
  },
  {
    value: 'Americas',
    items: ['Cupertino (UTC-8)', 'New York (UTC-5)'],
  },
  {
    value: 'Europe',
    items: ['London (UTC+0)', 'Zurich (UTC+1)'],
  },
];

export function ComboboxGroupedDemo({ glass = true }: { glass?: boolean }) {
  const [tz, setTz] = React.useState<string | null>('Singapore (UTC+8)');

  return (
    <div className="w-full max-w-xs">
      <Combobox
        items={TIMEZONE_GROUPS}
        value={tz}
        onValueChange={(next) => setTz(next)}
      >
        <ComboboxInput glass={glass} placeholder="Search city or time zone…" showClear />
        <ComboboxContent glass={glass}>
          <ComboboxEmpty>No matching time zones</ComboboxEmpty>
          <ComboboxList>
            {(group: TimezoneGroup) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxLabel>{group.value}</ComboboxLabel>
                <ComboboxCollection>
                  {(item: string) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

/** The panel is a popover on desktop and a bottom drawer on phones, where everything opened in it is its next page. */
export function ComboboxInDrawerDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const people = ['Ada Chen', 'Ben Ortiz', 'Chloe Park', 'Daniel Weiss', 'Emma Rossi'];
  const labels = ['Bug', 'Design', 'Docs', 'Feature', 'Performance'];

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button glass={glass} variant="secondary">
            New Task
          </Button>
        }
      />
      <PopoverContent glass={glass} className="w-80">
        <PopoverHeader>
          <PopoverTitle>New Task</PopoverTitle>
        </PopoverHeader>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor={`${uid}-assignee`}>Assignee</FieldLabel>
            <Combobox items={people} defaultValue="Chloe Park">
              <ComboboxInput id={`${uid}-assignee`} placeholder="Search people" />
              <ComboboxContent mobileTitle="Assignee">
                <ComboboxEmpty>No people found</ComboboxEmpty>
                <ComboboxList>
                  {(person: string) => (
                    <ComboboxItem key={person} value={person}>
                      {person}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </Field>
          <Field>
            <FieldLabel>Labels</FieldLabel>
            <Combobox items={labels} multiple defaultValue={['Design']}>
              <ComboboxChips>
                <ComboboxValue>
                  {(selected: string[]) =>
                    selected.map((label) => (
                      <ComboboxChip key={label}>{label}</ComboboxChip>
                    ))
                  }
                </ComboboxValue>
                <ComboboxChipsInput aria-label="Labels" placeholder="Add labels" />
              </ComboboxChips>
              <ComboboxContent mobileTitle="Labels">
                <ComboboxEmpty>No labels found</ComboboxEmpty>
                <ComboboxList>
                  {(label: string) => (
                    <ComboboxItem key={label} value={label}>
                      {label}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
