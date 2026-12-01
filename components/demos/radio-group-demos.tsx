'use client';

import * as React from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card } from '@/components/ui/card';

const AIRDROP_OPTIONS = [
  {
    value: 'off',
    title: 'Receiving Off',
    desc: 'You will not receive any AirDrop requests.',
  },
  {
    value: 'contacts',
    title: 'Contacts Only',
    desc: 'Only people in your contacts can see your device.',
  },
  {
    value: 'everyone',
    title: 'Everyone for 10 Minutes',
    desc: 'All nearby Apple devices can send files to you for 10 minutes.',
  },
] as const;

export function RadioGroupLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [mode, setMode] = React.useState('contacts');

  return (
    <Card glass={glass} className="w-full max-w-sm p-4 gap-0">
      <div className="pb-2.5">
        <p className="text-[15px] font-semibold text-foreground md:text-[13.5px]">
          AirDrop Receiving
        </p>
        <p className="text-xs text-muted-foreground">
          Choose who can send items to this device via AirDrop.
        </p>
      </div>

      <RadioGroup
        glass={glass}
        value={mode}
        onValueChange={(value) => setMode(String(value))}
        className="gap-0 divide-y divide-black/[0.06] overflow-hidden rounded-2xl bg-black/[0.04] dark:divide-white/[0.08] dark:bg-white/[0.06]"
      >
        {AIRDROP_OPTIONS.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.04]"
          >
            <RadioGroupItem value={option.value} />
            <span className="flex flex-col">
              <span className="text-[14px] font-medium text-foreground md:text-[13px]">
                {option.title}
              </span>
              <span className="text-xs text-muted-foreground">
                {option.desc}
              </span>
            </span>
          </label>
        ))}
      </RadioGroup>
    </Card>
  );
}

export function RadioGroupSizesDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">Small</span>
        <RadioGroup glass={glass} size="sm" defaultValue="s1">
          <label className="flex cursor-pointer items-center gap-2">
            <RadioGroupItem value="s1" />
            <span className="text-xs text-foreground">Compact</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <RadioGroupItem value="s2" />
            <span className="text-xs text-foreground">Default</span>
          </label>
        </RadioGroup>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">Default</span>
        <RadioGroup glass={glass} size="default" defaultValue="d1">
          <label className="flex cursor-pointer items-center gap-2.5">
            <RadioGroupItem value="d1" />
            <span className="text-sm text-foreground">Standard</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5">
            <RadioGroupItem value="d2" />
            <span className="text-sm text-foreground">Low Power</span>
          </label>
        </RadioGroup>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">Large</span>
        <RadioGroup glass={glass} size="lg" defaultValue="l1">
          <label className="flex cursor-pointer items-center gap-2.5">
            <RadioGroupItem value="l1" />
            <span className="text-sm text-foreground">ProMotion 120Hz</span>
          </label>
          <label className="flex cursor-not-allowed items-center gap-2.5 opacity-55">
            <RadioGroupItem value="l2" disabled />
            <span className="text-sm text-foreground">Locked 60Hz (Disabled)</span>
          </label>
        </RadioGroup>
      </div>
    </div>
  );
}
