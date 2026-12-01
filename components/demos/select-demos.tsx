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
