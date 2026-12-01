'use client';

import * as React from 'react';
import { CheckIcon, CopyIcon, FileTextIcon, ShareIcon, UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

export function DialogLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const [name, setName] = React.useState('Alex Lin');
  const [role, setRole] = React.useState('Design Engineer · Apple Liquid UI');
  const [savedTip, setSavedTip] = React.useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSavedTip(true);
    window.setTimeout(() => setSavedTip(false), 2000);
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Dialog>
        <DialogTrigger
          render={
            <Button glass={glass} variant="secondary">
              <UserIcon />
              Edit Profile
            </Button>
          }
        />
        <DialogContent glass={glass}>
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Updates sync across your iCloud account and all signed-in devices.
            </DialogDescription>
          </DialogHeader>

          <form id={`${uid}-profile-edit-form`} onSubmit={handleSave} className="grid gap-3.5 py-1">
            <label className="grid gap-1.5">
              <span className="text-xs font-medium text-foreground/80">Display Name</span>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-xs font-medium text-foreground/80">Title &amp; Bio</span>
              <Input
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </label>
          </form>

          <DialogFooter>
            <DialogClose
              render={<Button variant="secondary" />}
            >
              Cancel
            </DialogClose>
            <DialogClose
              render={
                <Button type="submit" form={`${uid}-profile-edit-form`} variant="default" />
              }
            >
              Save Changes
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {savedTip ? (
        <p className="text-xs text-muted-foreground">
          Saved: {name} ({role})
        </p>
      ) : null}
    </div>
  );
}

export function DialogShareSheetDemo({ glass = true }: { glass?: boolean }) {
  const [allowEdit, setAllowEdit] = React.useState(true);
  const [copied, setCopied] = React.useState(false);

  function handleCopy() {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button glass={glass} variant="default">
            <ShareIcon />
            Share Design
          </Button>
        }
      />
      <DialogContent glass={glass}>
        <DialogHeader>
          <DialogTitle>Share “Liquid Glass 27 Spec”</DialogTitle>
          <DialogDescription>
            Anyone on your team with the link can view or collaborate on this document.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 py-1">
          <div className="flex items-center gap-2 rounded-2xl bg-black/[0.045] p-2 pl-3.5 dark:bg-white/[0.07]">
            <span className="flex-1 truncate text-[13px] text-foreground/80">
              https://liquid.ui/design/macos-27-kit
            </span>
            <Button size="sm" variant="secondary" onClick={handleCopy}>
              {copied ? <CheckIcon /> : <CopyIcon />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-black/[0.045] px-3.5 py-2.5 dark:bg-white/[0.07]">
            <div className="flex flex-col">
              <span className="text-[14px] font-medium text-foreground md:text-[13px]">
                Allow link visitors to edit
              </span>
              <span className="text-xs text-muted-foreground">
                Turn off to switch to comment and read-only access
              </span>
            </div>
            <Switch glass={glass} checked={allowEdit} onCheckedChange={setAllowEdit} />
          </div>
        </div>

        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}

export function DialogScrollableDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button glass={glass} variant="outline">
            <FileTextIcon />
            Release Notes
          </Button>
        }
      />
      <DialogContent glass={glass} className="md:max-w-lg">
        <DialogHeader>
          <DialogTitle>macOS 27 &amp; iOS 27 Release Notes</DialogTitle>
          <DialogDescription>
            Highlights of the new Liquid Glass optical material, opacity controls, and adaptive interactions.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 rounded-2xl bg-black/[0.04] p-4 text-[13px] leading-relaxed text-foreground/85 dark:bg-white/[0.06]">
          <p>
            <strong className="font-semibold text-foreground">1. Liquid Glass Material</strong>
            : Floating surfaces respond to the global opacity slider (Clear to Tinted), preserving crisp edges and contrast over light and dark wallpapers.
          </p>
          <p>
            <strong className="font-semibold text-foreground">2. Unified Dialog Layout</strong>
            : The same JSX renders a centered macOS 27 Liquid Glass dialog across desktop and mobile viewports.
          </p>
          <p>
            <strong className="font-semibold text-foreground">3. One-Click Fullscreen Toggle</strong>
            : A built-in maximize control next to the close button expands the dialog to fill the viewport and restores it on a second click.
          </p>
          <p>
            <strong className="font-semibold text-foreground">4. Sticky Header &amp; Footer</strong>
            : DialogHeader and DialogFooter remain pinned while the body fills the remaining height and scrolls independently.
          </p>
          <p>
            <strong className="font-semibold text-foreground">5. Accessibility &amp; Keyboard Navigation</strong>
            : Built on Base UI primitives with focus trapping, Escape to close, accessible labels, and Reduced Motion support.
          </p>
          <p>
            <strong className="font-semibold text-foreground">6. Optical Refraction &amp; Safe Areas</strong>
            : Preserves 26px corners and optical edge refraction when centered, and adapts cleanly to safe-area insets in fullscreen mode.
          </p>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="default" />}>Got It</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
