'use client';

import * as React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Label,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

/* -------------------------------------------------------------------------- */
/* Bar                                                                        */
/* -------------------------------------------------------------------------- */

const visitsData = [
  { month: '6月', desktop: 186, mobile: 80 },
  { month: '7月', desktop: 305, mobile: 200 },
  { month: '8月', desktop: 237, mobile: 120 },
  { month: '9月', desktop: 173, mobile: 190 },
  { month: '10月', desktop: 209, mobile: 130 },
  { month: '11月', desktop: 264, mobile: 240 },
];

const visitsConfig = {
  desktop: { label: '桌面端', color: 'var(--chart-1)' },
  mobile: { label: '移动端', color: 'var(--chart-2)' },
} satisfies ChartConfig;

export function ChartBarDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Card glass={glass} className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>文档站访问量</CardTitle>
        <CardDescription>2026 年 6 月 – 11 月</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={visitsConfig} className="aspect-auto h-56 w-full">
          <BarChart accessibilityLayer data={visitsData}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent glass={glass} />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="desktop" fill="var(--color-desktop)" radius={6} />
            <Bar dataKey="mobile" fill="var(--color-mobile)" radius={6} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Area                                                                       */
/* -------------------------------------------------------------------------- */

const activityData = [
  { day: '周一', steps: 6200 },
  { day: '周二', steps: 8400 },
  { day: '周三', steps: 7100 },
  { day: '周四', steps: 10200 },
  { day: '周五', steps: 9300 },
  { day: '周六', steps: 12800 },
  { day: '周日', steps: 8900 },
];

const activityConfig = {
  steps: { label: '步数', color: 'var(--chart-3)' },
} satisfies ChartConfig;

export function ChartAreaDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Card glass={glass} className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>本周步数</CardTitle>
        <CardDescription>日均 8,986 步</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={activityConfig} className="aspect-auto h-52 w-full">
          <AreaChart accessibilityLayer data={activityData} margin={{ left: 4, right: 4 }}>
            <defs>
              <linearGradient id="fill-steps" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-steps)" stopOpacity={0.45} />
                <stop offset="95%" stopColor="var(--color-steps)" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} interval={0} />
            <YAxis hide domain={[0, 'dataMax + 2000']} />
            <ChartTooltip content={<ChartTooltipContent glass={glass} indicator="line" />} />
            <Area
              dataKey="steps"
              type="monotone"
              stroke="var(--color-steps)"
              strokeWidth={2.5}
              fill="url(#fill-steps)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Donut                                                                      */
/* -------------------------------------------------------------------------- */

const usageData = [
  { category: 'social', minutes: 95, fill: 'var(--color-social)' },
  { category: 'productivity', minutes: 140, fill: 'var(--color-productivity)' },
  { category: 'entertainment', minutes: 72, fill: 'var(--color-entertainment)' },
  { category: 'reading', minutes: 38, fill: 'var(--color-reading)' },
];

const usageConfig = {
  minutes: { label: '分钟' },
  social: { label: '社交', color: 'var(--chart-1)' },
  productivity: { label: '效率', color: 'var(--chart-4)' },
  entertainment: { label: '娱乐', color: 'var(--chart-3)' },
  reading: { label: '阅读', color: 'var(--chart-5)' },
} satisfies ChartConfig;

export function ChartDonutDemo({ glass = true }: { glass?: boolean }) {
  const total = React.useMemo(
    () => usageData.reduce((sum, item) => sum + item.minutes, 0),
    []
  );

  return (
    <Card glass={glass} className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>今日屏幕使用时间</CardTitle>
        <CardDescription>按类别统计</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={usageConfig} className="mx-auto aspect-square h-56">
          <PieChart>
            <ChartTooltip cursor={false} content={<ChartTooltipContent glass={glass} hideLabel />} />
            <Pie
              data={usageData}
              dataKey="minutes"
              nameKey="category"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={3}
              cornerRadius={6}
              strokeWidth={0}
            >
              <Label
                content={({ viewBox }) => {
                  if (!viewBox || !('cx' in viewBox)) return null;
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className="fill-foreground text-[19px] font-semibold"
                      >
                        {Math.floor(total / 60)}小时{total % 60}分
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy ?? 0) + 20}
                        className="fill-muted-foreground text-[12px]"
                      >
                        共计
                      </tspan>
                    </text>
                  );
                }}
              />
            </Pie>
            <ChartLegend content={<ChartLegendContent nameKey="category" />} />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
