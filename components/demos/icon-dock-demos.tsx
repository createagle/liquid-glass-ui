'use client';

import * as React from 'react';
import {
  BellIcon,
  CalendarDaysIcon,
  FolderIcon,
  HouseIcon,
  ImageIcon,
  MessageCircleIcon,
  MusicIcon,
  SettingsIcon,
} from 'lucide-react';

import { IconDock, IconDockItem } from '@/components/blocks/icon-dock';

interface DockEntry {
  value: string;
  icon: React.ReactNode;
  title?: string;
  description?: string;
}

// Title and description, title only, or description only
const APPS: DockEntry[] = [
  { value: 'home', icon: <HouseIcon />, title: 'Home', description: 'Your day at a glance' },
  { value: 'photos', icon: <ImageIcon />, title: 'Photos' },
  { value: 'music', icon: <MusicIcon />, description: 'Now playing: Night Drive' },
  { value: 'calendar', icon: <CalendarDaysIcon />, title: 'Calendar', description: 'Design review at 3:00 PM' },
  { value: 'settings', icon: <SettingsIcon />, title: 'Settings' },
];

export function IconDockDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex min-h-40 w-full items-center justify-center">
      <IconDock glass={glass}>
        {APPS.map((app) => (
          <IconDockItem
            key={app.value}
            value={app.value}
            icon={app.icon}
            title={app.title}
            description={app.description}
          />
        ))}
      </IconDock>
    </div>
  );
}

const PLACES: DockEntry[] = [
  { value: 'messages', icon: <MessageCircleIcon />, title: 'Messages', description: '3 new' },
  { value: 'files', icon: <FolderIcon />, title: 'Files' },
  { value: 'alerts', icon: <BellIcon />, description: 'All quiet' },
  { value: 'settings', icon: <SettingsIcon />, title: 'Settings', description: '2 devices' },
];

export function IconDockVerticalDemo({ glass = true }: { glass?: boolean }) {
  return (
    // Fixed-width track keeps the column's start edge still while an item opens sideways
    <div className="flex min-h-56 w-full items-center justify-center">
      <div className="w-44">
        <IconDock glass={glass} orientation="vertical">
          {PLACES.map((place) => (
            <IconDockItem
              key={place.value}
              value={place.value}
              icon={place.icon}
              title={place.title}
              description={place.description}
            />
          ))}
        </IconDock>
      </div>
    </div>
  );
}
