'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

export function TextareaLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [note, setNote] = React.useState(
    'Apple 27 Liquid Glass notes: compact 13px typography with a crisp focus ring on desktop, scaling to 16px on mobile for comfortable touch input.'
  );

  return (
    <Card glass={glass} className="w-full max-w-md p-4 gap-0">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-[14px] font-semibold text-foreground md:text-[13px]">
          Quick Note
        </span>
        <span className="text-xs tabular-nums text-muted-foreground">
          {note.length} chars
        </span>
      </div>
      <Textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Jot down design review notes or quick ideas…"
      />
      <div className="mt-3 flex justify-end gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setNote('')}
        >
          Clear
        </Button>
        <Button size="sm" variant="default">
          Save to Notes
        </Button>
      </div>
    </Card>
  );
}

export function TextareaStatesDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="grid w-full max-w-md gap-3">
      <Textarea
        glass={glass}
        size="sm"
        placeholder="Small auto-sizing textarea"
      />
      <Textarea
        glass={glass}
        aria-invalid
        defaultValue="Message exceeds the 200-character limit. Please shorten before submitting."
      />
      <Textarea
        glass={glass}
        disabled
        defaultValue="This review comment has been archived and can no longer be edited."
      />
    </div>
  );
}
