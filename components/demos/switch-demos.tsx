'use client';

import * as React from 'react';
import {
  BluetoothIcon,
  MoonIcon,
  PlaneIcon,
  RadioIcon,
  SparklesIcon,
  WifiIcon,
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function SwitchLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const [enabled, setEnabled] = React.useState(true);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <Card glass={glass} className="w-full flex-row items-center justify-between gap-4 px-5 py-4">
        <div className="flex items-center gap-3 text-start">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-(--liquid-green)/15 text-(--liquid-green)">
            <SparklesIcon className="size-5" />
          </span>
          <div>
            <Label
              htmlFor={`${uid}-switch-liquid-hero`}
              className="cursor-pointer text-sm font-semibold text-foreground"
            >
              Liquid Glass Refraction
            </Label>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {enabled ? 'Enabled' : 'Disabled'}
            </p>
          </div>
        </div>

        <Switch
          glass={glass}
          id={`${uid}-switch-liquid-hero`}
          size="lg"
          checked={enabled}
          onCheckedChange={setEnabled}
        />
      </Card>
    </div>
  );
}

export function SwitchVariantsDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  return (
    <Card glass={glass} className="w-full max-w-md gap-3 p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="text-start">
          <Label htmlFor={`${uid}-switch-variant-default`} className="text-sm font-medium">
            Default (Adaptive)
          </Label>
          <p className="text-xs text-muted-foreground">Apple Blue on desktop, Apple Green on mobile</p>
        </div>
        <Switch glass={glass} id={`${uid}-switch-variant-default`} variant="default" defaultChecked />
      </div>

      <div className="h-px bg-black/[0.06] dark:bg-white/[0.08]" />

      <div className="flex items-center justify-between gap-4">
        <div className="text-start">
          <Label htmlFor={`${uid}-switch-variant-green`} className="text-sm font-medium">
            Green (Apple Green)
          </Label>
          <p className="text-xs text-muted-foreground">Classic iOS system green</p>
        </div>
        <Switch glass={glass} id={`${uid}-switch-variant-green`} variant="green" defaultChecked />
      </div>

      <div className="h-px bg-black/[0.06] dark:bg-white/[0.08]" />

      <div className="flex items-center justify-between gap-4">
        <div className="text-start">
          <Label htmlFor={`${uid}-switch-variant-blue`} className="text-sm font-medium">
            Blue (Apple Blue)
          </Label>
          <p className="text-xs text-muted-foreground">macOS accent style switch</p>
        </div>
        <Switch glass={glass} id={`${uid}-switch-variant-blue`} variant="blue" defaultChecked />
      </div>

      <div className="h-px bg-black/[0.06] dark:bg-white/[0.08]" />

      <div className="flex items-center justify-between gap-4">
        <div className="text-start">
          <Label htmlFor={`${uid}-switch-variant-labels`} className="text-sm font-medium">
            On/Off Labels (I / O)
          </Label>
          <p className="text-xs text-muted-foreground">Display I / O indicators inside the track</p>
        </div>
        <Switch glass={glass} id={`${uid}-switch-variant-labels`} showLabels defaultChecked />
      </div>
    </Card>
  );
}

export function SwitchSizesDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Card glass={glass} className="flex-row flex-wrap items-center justify-center gap-6 px-6 py-5">
      <div className="flex flex-col items-center gap-2">
        <Switch glass={glass} size="sm" defaultChecked aria-label="Small switch" />
        <span className="text-xs text-muted-foreground">sm</span>
      </div>

      <div className="flex flex-col items-center gap-2">
        <Switch glass={glass} size="default" defaultChecked aria-label="Default switch" />
        <span className="text-xs text-muted-foreground">default</span>
      </div>

      <div className="flex flex-col items-center gap-2">
        <Switch glass={glass} size="lg" defaultChecked aria-label="Large switch" />
        <span className="text-xs text-muted-foreground">lg</span>
      </div>

      <div className="h-8 w-px bg-black/[0.08] dark:bg-white/10" />

      <div className="flex flex-col items-center gap-2">
        <Switch glass={glass} disabled aria-label="Disabled off switch" />
        <span className="text-xs text-muted-foreground">disabled</span>
      </div>

      <div className="flex flex-col items-center gap-2">
        <Switch glass={glass} disabled defaultChecked aria-label="Disabled on switch" />
        <span className="text-xs text-muted-foreground">disabled on</span>
      </div>
    </Card>
  );
}

export function SwitchSettingsPanelDemo({ glass = true }: { glass?: boolean }) {
  const [settings, setSettings] = React.useState({
    airplane: false,
    wifi: true,
    bluetooth: true,
    airdrop: true,
    focus: false,
  });

  const activeCount = Object.values(settings).filter(Boolean).length;

  const toggle = (key: keyof typeof settings) => (checked: boolean) => {
    setSettings((prev) => ({
      ...prev,
      [key]: checked,
      ...(key === 'airplane' && checked
        ? { wifi: false, bluetooth: false, airdrop: false }
        : {}),
    }));
  };

  const rows: {
    key: keyof typeof settings;
    label: string;
    desc: string;
    icon: React.ReactNode;
    iconBg: string;
  }[] = [
    {
      key: 'airplane',
      label: 'Airplane Mode',
      desc: 'Disables wireless connections when enabled',
      icon: <PlaneIcon className="size-4 text-white" />,
      iconBg: 'bg-orange-500',
    },
    {
      key: 'wifi',
      label: 'Wi-Fi',
      desc: settings.wifi ? 'Apple Studio 6E' : 'Not Connected',
      icon: <WifiIcon className="size-4 text-white" />,
      iconBg: 'bg-(--liquid-blue)',
    },
    {
      key: 'bluetooth',
      label: 'Bluetooth',
      desc: settings.bluetooth ? 'AirPods Pro Connected' : 'Off',
      icon: <BluetoothIcon className="size-4 text-white" />,
      iconBg: 'bg-blue-600',
    },
    {
      key: 'airdrop',
      label: 'AirDrop',
      desc: settings.airdrop ? 'Contacts Only' : 'Receiving Off',
      icon: <RadioIcon className="size-4 text-white" />,
      iconBg: 'bg-sky-500',
    },
    {
      key: 'focus',
      label: 'Focus',
      desc: settings.focus ? 'Do Not Disturb' : 'Off',
      icon: <MoonIcon className="size-4 text-white" />,
      iconBg: 'bg-indigo-500',
    },
  ];

  return (
    <Card glass={glass} className="w-full max-w-md gap-0 p-0">
      <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-3.5 dark:border-white/[0.08]">
        <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Connectivity
        </span>
        <Badge variant="secondary" glass={false} size="sm">
          {activeCount} / {rows.length} Active
        </Badge>
      </div>

      <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
        {rows.map((row) => (
          <div
            key={row.key}
            className="flex items-center justify-between gap-3 px-5 py-3"
          >
            <div className="flex items-center gap-3 text-start">
              <span
                className={`inline-flex size-8 shrink-0 items-center justify-center rounded-xl shadow-xs ${row.iconBg}`}
              >
                {row.icon}
              </span>
              <div>
                <Label
                  htmlFor={`setting-${row.key}`}
                  className="cursor-pointer text-sm font-medium text-foreground"
                >
                  {row.label}
                </Label>
                <p className="text-xs text-muted-foreground">{row.desc}</p>
              </div>
            </div>

            <Switch
              glass={glass}
              id={`setting-${row.key}`}
              checked={settings[row.key]}
              onCheckedChange={toggle(row.key)}
            />
          </div>
        ))}
      </div>
    </Card>
  );
}
