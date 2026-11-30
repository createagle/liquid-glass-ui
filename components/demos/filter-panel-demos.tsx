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
    label: '订单状态',
    options: [
      { value: 'pending', label: '待付款' },
      { value: 'paid', label: '已付款' },
      { value: 'shipped', label: '已发货' },
      { value: 'refunded', label: '已退款' },
    ],
  },
  {
    key: 'channel',
    label: '销售渠道',
    multiple: true,
    options: [
      { value: 'store', label: 'Apple Store' },
      { value: 'online', label: '官网' },
      { value: 'app', label: 'App' },
      { value: 'reseller', label: '授权经销商' },
    ],
  },
  {
    key: 'region',
    label: '地区',
    multiple: true,
    options: [
      { value: 'north', label: '华北' },
      { value: 'east', label: '华东' },
      { value: 'south', label: '华南' },
      { value: 'west', label: '西部' },
      { value: 'overseas', label: '海外' },
    ],
  },
  { key: 'tag', label: '客户标签', options: [], loading: true },
  { key: 'coupon', label: '优惠券', options: [], emptyText: '当前没有进行中的优惠活动' },
];

export function FilterPanelDemo({ glass = true }: { glass?: boolean }) {
  // 真实页面里 values 来自地址栏，onApply 再写回地址栏。
  const [values, setValues] = React.useState<FilterPanelValues>({ channel: ['store', 'app'] });

  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <FilterPanel
        glass={glass}
        values={values}
        onApply={setValues}
        rows={ROWS}
        searchKey="q"
        searchPlaceholder="订单号、客户姓名或手机号"
        alwaysVisible={2}
      />
      <pre className="overflow-x-auto rounded-2xl bg-black/[0.05] px-4 py-3 font-mono text-[12px] leading-relaxed text-foreground/80 dark:bg-white/[0.07]">
        {`已生效：${JSON.stringify(values)}`}
      </pre>
    </div>
  );
}
