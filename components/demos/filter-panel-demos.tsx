'use client';

import * as React from 'react';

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
