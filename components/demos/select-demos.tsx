'use client';

import * as React from 'react';
import {
  CpuIcon,
  GlobeIcon,
  LaptopIcon,
  MoonIcon,
  SmartphoneIcon,
  SparklesIcon,
  SunIcon,
  TabletIcon,
  WatchIcon,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';

export function SelectLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <Select defaultValue="macbook">
        <SelectTrigger glass={glass} className="w-72 md:w-60">
          <SelectValue placeholder="Choose a device..." />
        </SelectTrigger>
        <SelectContent glass={glass} title="Select Apple Device">
          <SelectGroup>
            <SelectLabel>Desktop &amp; Mobile</SelectLabel>
            <SelectItem value="macbook">
              <LaptopIcon />
              MacBook Pro (macOS 27)
            </SelectItem>
            <SelectItem value="iphone">
              <SmartphoneIcon />
              iPhone 18 Pro (iOS 27)
            </SelectItem>
            <SelectItem value="ipad">
              <TabletIcon />
              iPad Pro (iPadOS 27)
            </SelectItem>
            <SelectItem value="watch">
              <WatchIcon />
              Apple Watch Ultra
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

export function SelectVariantsDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Select defaultValue="auto">
        <SelectTrigger glass={glass} className="w-44">
          <SelectValue placeholder="Appearance" />
        </SelectTrigger>
        <SelectContent glass={glass} title="Appearance">
          <SelectGroup>
            <SelectItem value="auto">
              <SparklesIcon />
              System
            </SelectItem>
            <SelectItem value="light">
              <SunIcon />
              Light
            </SelectItem>
            <SelectItem value="dark">
              <MoonIcon />
              Dark
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>

      <Select defaultValue="auto">
        <SelectTrigger glass={glass} className="w-44">
          <SelectValue placeholder="Appearance" />
        </SelectTrigger>
        <SelectContent glass={glass} title="Appearance">
          <SelectGroup>
            <SelectItem value="auto">System</SelectItem>
            <SelectItem value="light">Light</SelectItem>
            <SelectItem value="dark">Dark</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>

      <Select defaultValue="sm">
        <SelectTrigger glass={glass} size="sm" className="w-36">
          <SelectValue placeholder="Size" />
        </SelectTrigger>
        <SelectContent glass={glass} title="Size">
          <SelectGroup>
            <SelectItem value="sm">Small</SelectItem>
            <SelectItem value="md">Regular</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>

      <Select disabled defaultValue="locked">
        <SelectTrigger glass={glass} className="w-36">
          <SelectValue placeholder="Disabled" />
        </SelectTrigger>
        <SelectContent glass={glass} title="Disabled">
          <SelectGroup>
            <SelectItem value="locked">Disabled</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

export function SelectGroupedDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Select defaultValue="tokyo">
      <SelectTrigger glass={glass} className="w-72 md:w-60">
        <SelectValue placeholder="Select edge region..." />
      </SelectTrigger>
      <SelectContent glass={glass} title="Select Deployment Region">
        <SelectGroup>
          <SelectLabel>Asia-Pacific</SelectLabel>
          <SelectItem value="tokyo">
            <GlobeIcon />
            Tokyo · ap-northeast-1
          </SelectItem>
          <SelectItem value="singapore">
            <GlobeIcon />
            Singapore · ap-southeast-1
          </SelectItem>
          <SelectItem value="hongkong">
            <GlobeIcon />
            Hong Kong · ap-east-1
          </SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>North America</SelectLabel>
          <SelectItem value="cupertino">
            <CpuIcon />
            Cupertino · us-west-1
          </SelectItem>
          <SelectItem value="virginia">
            <CpuIcon />
            Virginia · us-east-1
          </SelectItem>
          <SelectItem value="disabled-node" disabled>
            Maintenance (Unavailable)
          </SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

export function SelectControlledDemo({ glass = true }: { glass?: boolean }) {
  const [value, setValue] = React.useState<string | null>('swift');

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger glass={glass} className="w-48">
          <SelectValue placeholder="Select language..." />
        </SelectTrigger>
        <SelectContent glass={glass} title="Select Language">
          <SelectGroup>
            <SelectItem value="swift">Swift / SwiftUI</SelectItem>
            <SelectItem value="typescript">TypeScript / React</SelectItem>
            <SelectItem value="rust">Rust</SelectItem>
            <SelectItem value="go">Go</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button glass={glass} variant="secondary" size="sm" onClick={() => setValue(null)}>
        Clear (Current: {value ?? 'None'})
      </Button>
    </div>
  );
}

const TIME_ZONES = [
  { value: 'america/los_angeles', label: 'Cupertino (GMT−8)' },
  { value: 'america/new_york', label: 'New York (GMT−5)' },
  { value: 'europe/london', label: 'London (GMT+0)' },
  { value: 'asia/shanghai', label: 'Shanghai (GMT+8)' },
  { value: 'asia/tokyo', label: 'Tokyo (GMT+9)' },
];

/** Options are fetched the first time the list opens; `loading` covers the wait. */
export function SelectLoadingDemo({ glass = true }: { glass?: boolean }) {
  const [options, setOptions] = React.useState<typeof TIME_ZONES>([]);
  const [loading, setLoading] = React.useState(false);

  const load = (open: boolean) => {
    if (!open || loading || options.length > 0) return;
    setLoading(true);
    window.setTimeout(() => {
      setOptions(TIME_ZONES);
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Select loading={loading} onOpenChange={load}>
        <SelectTrigger glass={glass} className="w-56">
          <SelectValue placeholder="Time Zone" />
        </SelectTrigger>
        <SelectContent glass={glass} title="Time Zone">
          {options.map((zone) => (
            <SelectItem key={zone.value} value={zone.value}>
              {zone.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button glass={glass} variant="secondary" size="sm" onClick={() => setOptions([])}>
        Clear Cache
      </Button>
    </div>
  );
}

/** The panel is a popover on desktop and a bottom drawer on phones, where everything opened in it is its next page. */
export function SelectInDrawerDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button glass={glass} variant="secondary">
            Export Settings
          </Button>
        }
      />
      <PopoverContent glass={glass} className="w-80">
        <PopoverHeader>
          <PopoverTitle>Export Settings</PopoverTitle>
        </PopoverHeader>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor={`${uid}-format`}>Format</FieldLabel>
            <Select defaultValue="HEIF">
              <SelectTrigger id={`${uid}-format`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent title="Format">
                {['HEIF', 'JPEG', 'PNG', 'TIFF', 'RAW'].map((format) => (
                  <SelectItem key={format} value={format}>
                    {format}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${uid}-width`}>Width</FieldLabel>
            <Select defaultValue="2400 px">
              <SelectTrigger id={`${uid}-width`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent title="Width">
                {Array.from({ length: 40 }, (_, i) => `${(i + 1) * 100} px`).map(
                  (width) => (
                    <SelectItem key={width} value={width}>
                      {width}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
