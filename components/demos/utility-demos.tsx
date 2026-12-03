'use client';

import * as React from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Button } from '@/components/ui/button';
import { DirectionProvider } from '@/components/ui/direction';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

export function AspectRatioDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-[2fr_1fr] gap-3">
      <AspectRatio
        ratio={16 / 9}
        className="overflow-hidden rounded-[18px] bg-gradient-to-br from-sky-400 via-indigo-400 to-fuchsia-400 md:rounded-[12px]"
      >
        <span dir="ltr" className="absolute bottom-2.5 start-3 text-[13px] font-semibold text-white/90 md:text-[11px]">
          16 : 9
        </span>
      </AspectRatio>
      <AspectRatio
        ratio={1}
        className="overflow-hidden rounded-[18px] bg-gradient-to-br from-amber-300 via-orange-400 to-rose-400 md:rounded-[12px]"
      >
        <span dir="ltr" className="absolute bottom-2.5 start-3 text-[13px] font-semibold text-white/90 md:text-[11px]">
          1 : 1
        </span>
      </AspectRatio>
    </div>
  );
}

function DirectionSample({ dir }: { dir: 'ltr' | 'rtl' }) {
  const [value, setValue] = React.useState(60);
  const rtl = dir === 'rtl';

  return (
    <DirectionProvider direction={dir}>
      <div dir={dir} className="flex flex-col gap-3">
        <p className="text-[13px] font-semibold text-muted-foreground md:text-[11px]">
          {rtl ? 'RTL · من اليمين إلى اليسار' : 'LTR · Left to Right'}
        </p>
        <div className="flex items-center gap-3">
          <Switch defaultChecked aria-label={rtl ? 'تشغيل' : 'Toggle'} />
          <Slider
            value={value}
            onValueChange={(val) => setValue(Array.isArray(val) ? (val[0] ?? 0) : val)}
            min={0}
            max={100}
            aria-label={rtl ? 'المستوى' : 'Volume'}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm">
            {rtl ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            {rtl ? 'السابق' : 'Previous'}
          </Button>
          <Button size="sm" className="ms-auto">
            {rtl ? 'التالي' : 'Next'}
            {rtl ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          </Button>
        </div>
      </div>
    </DirectionProvider>
  );
}

export function DirectionDemo() {
  return (
    <div className="grid w-full max-w-md gap-6">
      <DirectionSample dir="ltr" />
      <DirectionSample dir="rtl" />
    </div>
  );
}
