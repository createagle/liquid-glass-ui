'use client';

import * as React from 'react';
import { BellIcon, HandIcon, PaletteIcon, SettingsIcon, UserRoundIcon } from 'lucide-react';

import { SettingsSplit, type SettingsNavItem } from '@/components/blocks/settings-split';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

const SECTIONS = [
  { key: 'general', title: 'General', subtitle: 'Language, date, and time', icon: SettingsIcon, tile: 'bg-[#8e8e93]' },
  { key: 'account', title: 'Account', subtitle: 'Name, email, and password', icon: UserRoundIcon, tile: 'bg-(--liquid-blue)' },
  { key: 'appearance', title: 'Appearance', subtitle: 'Light, dark, and accent color', icon: PaletteIcon, tile: 'bg-[#6155f5]' },
  { key: 'notifications', title: 'Notifications', subtitle: 'Banners, sounds, and badges', icon: BellIcon, tile: 'bg-[#ff383c]' },
  { key: 'privacy', title: 'Privacy & Security', subtitle: 'Location, camera, and microphone', icon: HandIcon, tile: 'bg-[#0088ff]' },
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
          Unsaved
        </span>
      ) : undefined,
  }));
  const current = SECTIONS.find((section) => section.key === active)!;

  return (
    <SettingsSplit
      label="Settings"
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
                <FieldLabel htmlFor={`${uid}-name`}>Name</FieldLabel>
                <Input id={`${uid}-name`} value={name} onChange={(event) => setName(event.target.value)} />
                <FieldDescription>Changes mark Account as unsaved in the sidebar.</FieldDescription>
              </Field>
            </FieldGroup>
          ) : (
            <FieldGroup>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor={`${uid}-${active}-a`}>Sync {current.title}</FieldLabel>
                  <FieldDescription>Keep settings up to date across all devices.</FieldDescription>
                </FieldContent>
                <Switch id={`${uid}-${active}-a`} defaultChecked />
              </Field>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor={`${uid}-${active}-b`}>Show in Menu Bar</FieldLabel>
                  <FieldDescription>Quickly access controls from the top menu bar.</FieldDescription>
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
