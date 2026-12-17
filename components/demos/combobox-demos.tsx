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

interface RemoteMember {
  id: string;
  key: string;
  name: string;
  role: string;
}

const REMOTE_MEMBERS: RemoteMember[] = [
  { id: 'u-101', key: 'maya.lin', name: 'Maya Lin', role: 'Staff Designer' },
  { id: 'u-102', key: 'ethan.chen', name: 'Ethan Chen', role: 'Frontend Lead' },
  { id: 'u-103', key: 'chloe.zhao', name: 'Chloe Zhao', role: 'Design Engineer' },
  { id: 'u-104', key: 'liam.wang', name: 'Liam Wang', role: 'Systems Architect' },
  { id: 'u-105', key: 'ava.wu', name: 'Ava Wu', role: 'Product Manager' },
  { id: 'u-106', key: 'noah.zhou', name: 'Noah Zhou', role: 'iOS Engineer' },
];

async function searchRemoteMembers(query: string): Promise<RemoteMember[]> {
  await new Promise((resolve) => window.setTimeout(resolve, 350));
  const q = query.trim().toLowerCase();
  return q
    ? REMOTE_MEMBERS.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.role.toLowerCase().includes(q) ||
          m.key.toLowerCase().includes(q)
      )
    : REMOTE_MEMBERS;
}

export function ComboboxAsyncDemo({ glass = true }: { glass?: boolean }) {
  // Simulates an edit form initialized with only an ID/key before any list is fetched.
  const [memberId, setMemberId] = React.useState<string | null>('u-101');
  const [memberKey, setMemberKey] = React.useState<string | null>('ethan.chen');

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Combobox<string, false, RemoteMember>
          value={memberId}
          onValueChange={(next) => setMemberId(next)}
          onSearch={searchRemoteMembers}
          debounceMs={300}
          valueKey="id"
          labelKey="name"
          fallbackLabel="Maya Lin"
        >
          <ComboboxInput glass={glass} placeholder="Search remote members…" showClear />
          <ComboboxContent glass={glass} mobileTitle="Assignee">
            <ComboboxEmpty>No members found</ComboboxEmpty>
            <ComboboxList>
              {(member: RemoteMember) => (
                <ComboboxItem key={member.id} value={member.id}>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{member.name}</span>
                    <span className="truncate text-[11px] text-muted-foreground">{member.role}</span>
                  </div>
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <p className="px-1 text-xs text-muted-foreground">
          Default <code className="font-mono">valueKey=&quot;id&quot;</code>:{' '}
          <span className="font-mono">{memberId ?? 'null'}</span>
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Combobox<string, false, RemoteMember>
          value={memberKey}
          onValueChange={(next) => setMemberKey(next)}
          onSearch={searchRemoteMembers}
          debounceMs={300}
          valueKey="key"
          labelKey="name"
          fallbackLabel={{ 'ethan.chen': 'Ethan Chen' }}
        >
          <ComboboxInput glass={glass} placeholder="Search by key…" showClear />
          <ComboboxContent glass={glass} mobileTitle="Reviewer">
            <ComboboxEmpty>No members found</ComboboxEmpty>
            <ComboboxList>
              {(member: RemoteMember) => (
                <ComboboxItem key={member.key} value={member.key}>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{member.name}</span>
                    <span className="truncate text-[11px] text-muted-foreground">{member.role}</span>
                  </div>
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <p className="px-1 text-xs text-muted-foreground">
          Custom <code className="font-mono">valueKey=&quot;key&quot;</code>:{' '}
          <span className="font-mono">{memberKey ?? 'null'}</span>
        </p>
      </div>
    </div>
  );
}
