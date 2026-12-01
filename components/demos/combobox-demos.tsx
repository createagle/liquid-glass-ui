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
