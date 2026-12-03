'use client';

import * as React from 'react';
import {
  BellRingIcon,
  CheckCircle2Icon,
  InfoIcon,
  Loader2Icon,
  OctagonAlertIcon,
  TriangleAlertIcon,
  Undo2Icon,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Toaster, createToastManager } from '@/components/ui/toast';

export function ToastLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const manager = React.useMemo(() => createToastManager(), []);

  return (
    <Toaster glass={glass} toastManager={manager} position="top-right">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button
          glass={glass}
          variant="default"
          onClick={() =>
            manager.add({
              title: 'AirDrop Received',
              description: 'Saved “Apple_UI_Kit.fig” to your Downloads folder.',
              type: 'success',
            })
          }
        >
          <BellRingIcon className="size-4" />
          Send Notification
        </Button>
        <Button
          glass={glass}
          variant="secondary"
          onClick={() =>
            manager.add({
              title: 'iCloud Drive Synced',
              description: '3 updated design files are backed up with end-to-end encryption.',
              type: 'info',
            })
          }
        >
          Stack Notifications
        </Button>
      </div>
    </Toaster>
  );
}

export function ToastTypesDemo({ glass = true }: { glass?: boolean }) {
  const manager = React.useMemo(() => createToastManager(), []);

  return (
    <Toaster glass={glass} toastManager={manager} position="top-right">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          glass={glass}
          variant="secondary"
          size="sm"
          onClick={() =>
            manager.add({
              title: 'Export Complete',
              description: 'Generated 2x Retina preview images.',
              type: 'success',
            })
          }
        >
          <CheckCircle2Icon className="size-3.5 text-[#248A3D] dark:text-[#30D158]" />
          Success
        </Button>
        <Button
          glass={glass}
          variant="secondary"
          size="sm"
          onClick={() =>
            manager.add({
              title: 'Software Update Available',
              description: 'macOS 27.2 is ready to install.',
              type: 'info',
            })
          }
        >
          <InfoIcon className="size-3.5 text-(--liquid-blue)" />
          Info
        </Button>
        <Button
          glass={glass}
          variant="secondary"
          size="sm"
          onClick={() =>
            manager.add({
              title: 'Low Battery',
              description: '15% remaining. Consider enabling Low Power Mode.',
              type: 'warning',
            })
          }
        >
          <TriangleAlertIcon className="size-3.5 text-[#C96B00] dark:text-[#FF9F0A]" />
          Warning
        </Button>
        <Button
          glass={glass}
          variant="secondary"
          size="sm"
          onClick={() =>
            manager.add({
              title: 'Sync Failed',
              description: 'Unable to reach the server. Check your network settings.',
              type: 'error',
            })
          }
        >
          <OctagonAlertIcon className="size-3.5 text-[#D70015] dark:text-[#FF453A]" />
          Error
        </Button>
        <Button
          glass={glass}
          variant="secondary"
          size="sm"
          onClick={() =>
            manager.add({
              title: 'Building Registry…',
              description: 'Please wait, about 2 seconds remaining.',
              type: 'loading',
            })
          }
        >
          <Loader2Icon className="size-3.5" />
          Loading
        </Button>
      </div>
    </Toaster>
  );
}

export function ToastActionDemo({ glass = true }: { glass?: boolean }) {
  const manager = React.useMemo(() => createToastManager(), []);
  const [restored, setRestored] = React.useState(false);

  return (
    <Toaster glass={glass} toastManager={manager} position="top-right">
      <div className="flex flex-col items-center gap-3">
        <Button
          glass={glass}
          variant="secondary"
          onClick={() => {
            setRestored(false);
            manager.add({
              title: 'Moved to Trash',
              description: '“2026 Product Roadmap.key” was removed from this folder.',
              type: 'info',
              actionProps: {
                children: 'Undo',
                onClick: () => {
                  setRestored(true);
                  manager.add({
                    title: 'File Restored',
                    description: 'The file has been restored to its original folder.',
                    type: 'success',
                  });
                },
              },
            });
          }}
        >
          <Undo2Icon className="size-4" />
          Notification with Action
        </Button>
        {restored && (
          <span className="text-xs text-muted-foreground">
            Undo triggered from notification
          </span>
        )}
      </div>
    </Toaster>
  );
}
