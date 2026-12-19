'use client';

import * as React from 'react';
import { StarIcon } from 'lucide-react';
import { cn } from 'cn';

import {
  FilterPanel,
  type FilterPanelRow,
  type FilterPanelValues,
} from '@/components/blocks/filter-panel';

const ROWS: FilterPanelRow[] = [
  {
    key: 'status',
    label: 'Order Status',
    options: [
      { value: 'pending', label: 'Pending' },
      { value: 'paid', label: 'Paid' },
      { value: 'shipped', label: 'Shipped' },
      { value: 'refunded', label: 'Refunded' },
    ],
  },
  {
    key: 'channel',
    label: 'Channel',
    multiple: true,
    options: [
      { value: 'store', label: 'Apple Store' },
      { value: 'online', label: 'Online' },
      { value: 'app', label: 'App' },
      { value: 'reseller', label: 'Authorized Reseller' },
    ],
  },
  {
    key: 'region',
    label: 'Region',
    multiple: true,
    options: [
      { value: 'north', label: 'North America' },
      { value: 'europe', label: 'Europe' },
      { value: 'apac', label: 'Asia-Pacific' },
      { value: 'latam', label: 'Latin America' },
      { value: 'emea', label: 'Middle East' },
    ],
  },
  { key: 'tag', label: 'Customer Tags', options: [], loading: true },
  { key: 'coupon', label: 'Coupons', options: [], emptyText: 'No active promotions' },
];

export function FilterPanelDemo({ glass = true }: { glass?: boolean }) {
  // In a real app, values come from URL search params and onApply writes them back.
  const [values, setValues] = React.useState<FilterPanelValues>({ channel: ['store', 'app'] });

  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <FilterPanel
        glass={glass}
        values={values}
        onApply={setValues}
        rows={ROWS}
        searchKey="q"
        searchPlaceholder="Order ID, customer name, or phone"
        alwaysVisible={2}
      />
      <pre className="overflow-x-auto rounded-2xl bg-black/[0.05] px-4 py-3 font-mono text-[12px] leading-relaxed text-foreground/80 dark:bg-white/[0.07]">
        {`Applied: ${JSON.stringify(values)}`}
      </pre>
    </div>
  );
}

/** Custom row: "at least N stars". Tapping the chosen star again clears it. */
function RatingFilter({
  value,
  onChange,
  labelId,
}: {
  value: unknown;
  onChange: (value: unknown) => void;
  labelId: string;
}) {
  const rating = typeof value === 'number' ? value : 0;
  return (
    <div role="radiogroup" aria-labelledby={labelId} className="flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={rating === star}
          aria-label={`${star}+`}
          onClick={() => onChange(rating === star ? undefined : star)}
          className="grid size-8 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45 md:size-6"
        >
          <StarIcon
            className={cn(
              'size-6 transition-colors md:size-[18px]',
              star <= rating
                ? 'fill-[#FFCC00] text-[#FFCC00] dark:fill-[#FFD60A] dark:text-[#FFD60A]'
                : 'text-muted-foreground/50'
            )}
          />
        </button>
      ))}
    </div>
  );
}

const TYPE_ROWS: FilterPanelRow[] = [
  {
    key: 'category',
    label: 'Category',
    multiple: true,
    options: [
      { value: 'mac', label: 'Mac' },
      { value: 'iphone', label: 'iPhone' },
      { value: 'ipad', label: 'iPad' },
      { value: 'audio', label: 'Audio' },
    ],
  },
  {
    type: 'select',
    key: 'store',
    label: 'Store',
    options: [
      { value: 'fifth-avenue', label: 'Fifth Avenue' },
      { value: 'regent-street', label: 'Regent Street' },
      { value: 'ginza', label: 'Ginza' },
      { value: 'marina-bay', label: 'Marina Bay Sands' },
      { value: 'champs-elysees', label: 'Champs-Élysées' },
    ],
  },
  {
    type: 'sliderRange',
    key: 'price',
    label: 'Price',
    min: 0,
    max: 5000,
    step: 100,
    formatValue: (value) => `$${value.toLocaleString('en-US')}`,
  },
  {
    type: 'slider',
    key: 'battery',
    label: 'Min. Battery',
    min: 0,
    max: 100,
    step: 5,
    formatValue: (value) => `${value}%`,
  },
  { type: 'numberRange', key: 'weight', label: 'Weight', min: 0, step: 0.1, suffix: 'kg' },
  { type: 'switch', key: 'inStock', label: 'Stock', text: 'Only in-stock items' },
  {
    type: 'custom',
    key: 'rating',
    label: 'Rating',
    render: ({ value, onChange, labelId }) => (
      <RatingFilter value={value} onChange={onChange} labelId={labelId} />
    ),
  },
];

/** Every built-in row type, plus a custom one. */
export function FilterPanelTypesDemo({ glass = true }: { glass?: boolean }) {
  const [values, setValues] = React.useState<FilterPanelValues>({ price: [500, 3000], inStock: true });

  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <FilterPanel
        glass={glass}
        values={values}
        onApply={setValues}
        rows={TYPE_ROWS}
        alwaysVisible={TYPE_ROWS.length}
      />
      <pre className="overflow-x-auto rounded-2xl bg-black/[0.05] px-4 py-3 font-mono text-[12px] leading-relaxed text-foreground/80 dark:bg-white/[0.07]">
        {`Applied: ${JSON.stringify(values)}`}
      </pre>
    </div>
  );
}
