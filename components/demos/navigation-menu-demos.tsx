'use client';

import * as React from 'react';
import {
  CompassIcon,
  LayersIcon,
  PaletteIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';

export function NavigationMenuLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [selectedDoc, setSelectedDoc] = React.useState<string | null>(null);

  const componentLinks = [
    {
      title: 'Liquid Glass Core',
      description: 'Dynamic opacity provider, Apple accents, and spring presets.',
      icon: SparklesIcon,
    },
    {
      title: 'Overlays & Menus',
      description: 'Dialog, Popover, DropdownMenu, and mobile bottom Drawer.',
      icon: LayersIcon,
    },
    {
      title: 'Forms & Sliders',
      description: 'Optical refraction Switch, Slider, and high-contrast inputs.',
      icon: SlidersHorizontalIcon,
    },
    {
      title: 'Color & Material',
      description: 'Continuous Clear to Tinted translucency system.',
      icon: PaletteIcon,
    },
  ];

  return (
    <div className="flex min-h-[340px] flex-col items-center justify-between gap-4 pt-2">
      <NavigationMenu glass={glass} align="center">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Guidelines</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-full gap-2 md:w-[460px] md:grid-cols-[0.85fr_1fr]">
                <li className="row-span-3">
                  <NavigationMenuLink
                    href="#overview"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedDoc('Selected: Apple Liquid Glass Overview');
                    }}
                    className="flex h-full w-full flex-col justify-end rounded-[16px]! bg-linear-to-br from-(--liquid-blue)/18 via-(--liquid-blue)/8 to-transparent p-4! shadow-[inset_0_0_0_0.5px_rgba(0,136,255,0.2)]"
                  >
                    <CompassIcon className="size-5 text-(--liquid-blue)" />
                    <div className="mt-2 text-[14px] font-semibold text-foreground">
                      Apple 27 Spec
                    </div>
                    <p className="text-[12px] leading-relaxed text-muted-foreground">
                      macOS 27 desktop precision paired with iOS 27 touch ergonomics.
                    </p>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink
                    href="#refraction"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedDoc('Selected: Optical Edge Refraction');
                    }}
                  >
                    <div className="text-[13px] font-semibold">Optical Refraction</div>
                    <p className="text-[12px] leading-snug text-muted-foreground">
                      Real SDF displacement refraction along glass edges.
                    </p>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink
                    href="#responsive"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedDoc('Selected: Viewport Responsive');
                    }}
                  >
                    <div className="text-[13px] font-semibold">Viewport Responsive</div>
                    <p className="text-[12px] leading-snug text-muted-foreground">
                      Adapts seamlessly between desktop and mobile layouts.
                    </p>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink
                    href="#a11y"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedDoc('Selected: Accessibility');
                    }}
                  >
                    <div className="text-[13px] font-semibold">Accessibility</div>
                    <p className="text-[12px] leading-snug text-muted-foreground">
                      Full keyboard navigation and reduced-motion support.
                    </p>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuTrigger>Components</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-full gap-1.5 md:w-[480px] md:grid-cols-2">
                {componentLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title}>
                      <NavigationMenuLink
                        href={`#${item.title}`}
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedDoc(`Selected group: ${item.title}`);
                        }}
                      >
                        <div className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
                          <Icon className="size-3.5 text-(--liquid-blue)" />
                          <span>{item.title}</span>
                        </div>
                        <p className="text-[12px] leading-snug text-muted-foreground">
                          {item.description}
                        </p>
                      </NavigationMenuLink>
                    </li>
                  );
                })}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuLink
              href="#security"
              className={navigationMenuTriggerStyle()}
              onClick={(e) => {
                e.preventDefault();
                setSelectedDoc('Opened: Registry');
              }}
            >
              <ShieldCheckIcon className="me-1 size-3.5 text-(--liquid-blue)" />
              Registry
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>

      {selectedDoc ? (
        <Badge glass={glass} variant="secondary" className="h-auto max-w-full py-1 text-center font-normal whitespace-normal text-muted-foreground">
          {selectedDoc}
        </Badge>
      ) : null}
    </div>
  );
}

export function NavigationMenuCompactDemo({ glass = true }: { glass?: boolean }) {
  const [activeKey, setActiveKey] = React.useState('overview');

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-1.5">
        <NavigationMenu glass={glass}>
          <NavigationMenuList>
            {[
              { key: 'overview', label: 'Overview' },
              { key: 'tokens', label: 'Design Tokens' },
              { key: 'changelog', label: 'Changelog' },
            ].map((item) => (
              <NavigationMenuItem key={item.key}>
                <NavigationMenuLink
                  href={`#${item.key}`}
                  active={activeKey === item.key}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveKey(item.key);
                  }}
                >
                  {item.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </div>
  );
}
