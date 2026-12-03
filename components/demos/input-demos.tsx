'use client';

import * as React from 'react';
import { SearchIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export function InputLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [query, setQuery] = React.useState('');

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 start-3.5 z-10 size-4 -translate-y-1/2 text-(--lq-text-dim) md:start-3 md:size-3.5" />
        <Input
          glass={glass}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search apps, docs, or settings…"
          className="ps-10 md:ps-8.5"
        />
      </div>

      <Card glass={glass} className="p-4 gap-0">
        <div className="grid gap-3">
          <label className="grid gap-1.5">
            <span className="text-xs font-medium text-foreground/80">
              Apple Account Email
            </span>
            <Input
              type="email"
              defaultValue="designer@liquid-glass-ui"
              placeholder="name@icloud.com"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-xs font-medium text-foreground/80">
              Device Name
            </span>
            <Input
              defaultValue="MacBook Pro (Liquid Glass)"
            />
          </label>
        </div>
      </Card>
    </div>
  );
}

export function InputSizesDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Input glass={glass} size="sm" placeholder="Small input" />
      <Input glass={glass} size="default" placeholder="Default input" />
      <Input glass={glass} size="lg" placeholder="Large input" />
    </div>
  );
}

export function InputStatesDemo({ glass = true }: { glass?: boolean }) {
  const [email, setEmail] = React.useState('invalid-email');
  const isInvalid = email.length > 0 && !email.includes('@');

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="grid gap-1.5">
        <Input
          glass={glass}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={isInvalid}
          placeholder="Enter a valid email"
        />
        {isInvalid ? (
          <span className="text-xs text-(--liquid-red)">
            Please enter a valid email address containing @
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">Valid email format</span>
        )}
      </div>

      <Input glass={glass} disabled defaultValue="Locked read-only setting" />

      <div className="flex items-center gap-2">
        <Input glass={glass} type="password" defaultValue="liquid-glass-27" />
        <Button glass={glass} variant="secondary" size="sm">
          Verify
        </Button>
      </div>
    </div>
  );
}
