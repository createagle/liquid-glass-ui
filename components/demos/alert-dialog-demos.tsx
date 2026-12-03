'use client';

import * as React from 'react';
import { CloudOffIcon, MailIcon, Trash2Icon } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

export function AlertDialogLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [status, setStatus] = React.useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-3">
      <AlertDialog>
        <AlertDialogTrigger
          render={
            <Button glass={glass} variant="secondary">
              <MailIcon />
              Close Unsent Message
            </Button>
          }
        />
        <AlertDialogContent glass={glass}>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-(--liquid-blue)/12 text-(--liquid-blue)">
              <MailIcon />
            </AlertDialogMedia>
            <AlertDialogTitle>Save this message as a draft?</AlertDialogTitle>
            <AlertDialogDescription>
              This message has not been sent. You can save it to Drafts and continue editing later on any device.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setStatus('Canceled')}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={() => setStatus('Saved as draft')}>
              Save
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {status ? <p className="text-xs text-muted-foreground">{status}</p> : null}
    </div>
  );
}

export function AlertDialogDestructiveDemo({ glass = true }: { glass?: boolean }) {
  const [deleted, setDeleted] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-3">
      <AlertDialog>
        <AlertDialogTrigger
          render={
            <Button glass={glass} variant="destructive">
              <Trash2Icon />
              Delete iCloud Backup
            </Button>
          }
        />
        <AlertDialogContent glass={glass} size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-(--liquid-red)/14 text-(--liquid-red)">
              <CloudOffIcon />
            </AlertDialogMedia>
            <AlertDialogTitle>Permanently delete this backup?</AlertDialogTitle>
            <AlertDialogDescription>
              Deleting removes 18.4 GB of device snapshots and photo indexes. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => setDeleted(true)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {deleted ? (
        <p className="text-xs text-(--liquid-red)">Backup removed from iCloud</p>
      ) : null}
    </div>
  );
}

export function AlertDialogStackedDemo({ glass = true }: { glass?: boolean }) {
  const [choice, setChoice] = React.useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-3">
      <AlertDialog>
        <AlertDialogTrigger
          render={
            <Button glass={glass} variant="outline">
              Save Document Changes
            </Button>
          }
        />
        <AlertDialogContent glass={glass}>
          <AlertDialogHeader>
            <AlertDialogTitle>Do you want to save changes?</AlertDialogTitle>
            <AlertDialogDescription>
              Your changes to “macOS 27 Design Kit.sketch” have not been saved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setChoice('Selected: Save & Close')}>
              Save &amp; Close
            </AlertDialogAction>
            <AlertDialogAction
              variant="destructive"
              onClick={() => setChoice("Selected: Don't Save")}
            >
              Don&apos;t Save
            </AlertDialogAction>
            <AlertDialogCancel onClick={() => setChoice('Selected: Cancel')}>
              Cancel
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {choice ? <p className="text-xs text-muted-foreground">{choice}</p> : null}
    </div>
  );
}
