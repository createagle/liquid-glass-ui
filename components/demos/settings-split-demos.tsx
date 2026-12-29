'use client';

import * as React from 'react';
import { BellIcon, HandIcon, PaletteIcon, SettingsIcon, UserRoundIcon } from 'lucide-react';
import { cn } from 'cn';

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

interface DemoSettingsItem extends SettingsNavItem {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  tile: string;
  unsaved?: boolean;
}

export function SettingsSplitDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const [active, setActive] = React.useState<SectionKey>('account');
  const [name, setName] = React.useState('Tim Apple');
  const dirty = name !== 'Tim Apple';

  const items: DemoSettingsItem[] = SECTIONS.map((section) => ({
    ...section,
    label: section.title,
    active: section.key === active,
    onClick: () => setActive(section.key),
    unsaved: section.key === 'account' && dirty,
  }));
  const current = SECTIONS.find((section) => section.key === active)!;

  return (
    <SettingsSplit
      label="Settings"
      items={items}
      glass={glass}
      className="w-full max-w-4xl md:h-[420px]"
      renderItem={(item, { layout, collapsed }) => {
        const Icon = item.icon;
        if (layout === 'tabs') {
          return (
            <>
              <span
                className={cn(
                  'grid size-5 shrink-0 place-items-center rounded-[6px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_1px_2px_rgba(0,0,0,0.12)]',
                  item.tile
                )}
              >
                <Icon className="size-3" />
              </span>
              <span>{item.title}</span>
              {item.unsaved ? (
                <span aria-hidden className="size-2 shrink-0 rounded-full bg-[#ff8d28]" />
              ) : null}
            </>
          );
        }
        return (
          <>
            <span
              className={cn(
                'relative grid size-8 shrink-0 place-items-center rounded-[9px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_1px_2px_rgba(0,0,0,0.12)]',
                item.tile
              )}
            >
              <Icon className="size-[17px]" />
              {collapsed && item.unsaved ? (
                <span aria-hidden className="absolute -top-0.5 -end-0.5 size-2 rounded-full bg-[#ff8d28] ring-2 ring-background" />
              ) : null}
            </span>
            <span className={cn('flex min-w-0 flex-1 flex-col', collapsed && 'hidden')}>
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className={cn(
                    'min-w-0 flex-1 truncate text-[14px] leading-5 font-medium text-neutral-700 transition-colors dark:text-white/80',
                    item.active && 'font-semibold text-(--liquid-blue) dark:text-(--liquid-blue)'
                  )}
                >
                  {item.title}
                </span>
                {item.unsaved ? (
                  <span className="rounded-full bg-[#ff8d28]/15 px-1.5 text-[11px] font-semibold text-[#c96a12] dark:text-[#ffb05c]">
                    Unsaved
                  </span>
                ) : null}
              </span>
              <span
                className={cn(
                  'truncate text-[12px] leading-4 transition-colors',
                  item.active ? 'text-(--liquid-blue)' : 'text-muted-foreground'
                )}
              >
                {item.subtitle}
              </span>
            </span>
          </>
        );
      }}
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
