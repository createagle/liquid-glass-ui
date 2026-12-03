'use client';

import * as React from 'react';
import { CalendarIcon } from 'lucide-react';
import type { DateRange } from 'react-day-picker';

import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export function CalendarLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [date, setDate] = React.useState<Date | undefined>(
    () => new Date(2026, 10, 18)
  );

  const formattedDate = date
    ? date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        weekday: 'short',
      })
    : 'No date selected';

  return (
    <div className="flex flex-col items-center gap-3.5">
      <Calendar
        glass={glass}
        mode="single"
        defaultMonth={new Date(2026, 10, 1)}
        selected={date}
        onSelect={setDate}
      />
      <p className="rounded-full bg-background/75 px-3.5 py-1.5 text-[12px] font-medium text-muted-foreground shadow-xs backdrop-blur-md">
        Selected: {formattedDate}
      </p>
    </div>
  );
}

export function CalendarRangeDemo({ glass = true }: { glass?: boolean }) {
  const isMobile = useIsMobile();
  const [range, setRange] = React.useState<DateRange | undefined>(() => ({
    from: new Date(2026, 10, 10),
    to: new Date(2026, 10, 16),
  }));

  const summary =
    range?.from && range?.to
      ? `${range.from.toLocaleDateString('en-US')} — ${range.to.toLocaleDateString('en-US')}`
      : range?.from
        ? `From ${range.from.toLocaleDateString('en-US')} (select end date)`
        : 'No date range selected';

  return (
    <div className="flex flex-col items-center gap-3.5">
      <Calendar
        glass={glass}
        mode="range"
        defaultMonth={new Date(2026, 10, 1)}
        selected={range}
        onSelect={setRange}
        numberOfMonths={isMobile ? 1 : 2}
      />
      <p className="rounded-full bg-background/75 px-3.5 py-1.5 text-[12px] font-medium text-muted-foreground shadow-xs backdrop-blur-md">
        {summary}
      </p>
    </div>
  );
}

export function CalendarDropdownDemo({ glass = true }: { glass?: boolean }) {
  const [date, setDate] = React.useState<Date | undefined>(
    () => new Date(2026, 5, 12)
  );

  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar
        glass={glass}
        mode="single"
        captionLayout="dropdown"
        defaultMonth={date}
        selected={date}
        onSelect={setDate}
        startMonth={new Date(2020, 0)}
        endMonth={new Date(2030, 11)}
      />
    </div>
  );
}

export function CalendarDatePickerDemo({ glass = true }: { glass?: boolean }) {
  const [date, setDate] = React.useState<Date | undefined>(
    () => new Date(2026, 10, 28)
  );
  const [open, setOpen] = React.useState(false);

  const label = date
    ? date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Pick a date';

  return (
    <div className="flex flex-col items-center gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button variant="secondary" glass={glass} className="min-w-56 justify-start">
              <CalendarIcon className="size-4 text-(--liquid-blue)" />
              <span>{label}</span>
            </Button>
          }
        />
        <PopoverContent
          glass={glass}
          align="center"
          mobileTitle="Select Date"
          className="w-auto p-3.5"
        >
          <Calendar
            mode="single"
            selected={date}
            defaultMonth={date}
            onSelect={(next) => {
              setDate(next);
              if (next) setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
