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
import { RefreshCwIcon, RotateCwIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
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
  { month: 'Jun', desktop: 186, mobile: 80 },
  { month: 'Jul', desktop: 305, mobile: 200 },
  { month: 'Aug', desktop: 237, mobile: 120 },
  { month: 'Sep', desktop: 173, mobile: 190 },
  { month: 'Oct', desktop: 209, mobile: 130 },
  { month: 'Nov', desktop: 264, mobile: 240 },
];

const visitsConfig = {
  desktop: { label: 'Desktop', color: 'var(--chart-1)' },
  mobile: { label: 'Mobile', color: 'var(--chart-2)' },
} satisfies ChartConfig;

export function ChartBarDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Card glass={glass} className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Docs Traffic</CardTitle>
        <CardDescription>June – November 2026</CardDescription>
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

export function ChartLoadingDemo({ glass = true }: { glass?: boolean }) {
  const [data, setData] = React.useState<typeof visitsData | null>(null);
  const [loading, setLoading] = React.useState(true);

  // Stand-in for a request (1.5 s). `clear` starts over with nothing to show;
  // otherwise the current chart stays up until the new data arrives.
  const load = React.useCallback((clear: boolean) => {
    if (clear) setData(null);
    setLoading(true);
    const timer = window.setTimeout(() => {
      setData(
        visitsData.map((row) => ({
          ...row,
          desktop: Math.round(row.desktop * (0.8 + Math.random() * 0.4)),
          mobile: Math.round(row.mobile * (0.8 + Math.random() * 0.4)),
        }))
      );
      setLoading(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);
  React.useEffect(() => load(true), [load]);

  return (
    <div className="flex w-full max-w-lg flex-col items-start gap-4">
      <Button glass={glass} size="sm" variant="outline" onClick={() => load(true)}>
        <RotateCwIcon />
        Reload
      </Button>
      <Card glass={glass} className="w-full">
        <CardHeader>
          <CardTitle>Docs Traffic</CardTitle>
          <CardDescription>June – November 2026</CardDescription>
          <CardAction>
            <Button size="sm" variant="secondary" loading={loading} onClick={() => load(false)}>
              <RefreshCwIcon />
              Refresh
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          {/* Placeholder bars only until the first data arrives; a refresh keeps the chart */}
          <ChartContainer config={visitsConfig} loading={!data} className="aspect-auto h-56 w-full">
            <BarChart accessibilityLayer data={data ?? []}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent glass={glass} />} />
              <Bar dataKey="desktop" fill="var(--color-desktop)" radius={6} />
              <Bar dataKey="mobile" fill="var(--color-mobile)" radius={6} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Area                                                                       */
/* -------------------------------------------------------------------------- */

const activityData = [
  { day: 'Mon', steps: 6200 },
  { day: 'Tue', steps: 8400 },
  { day: 'Wed', steps: 7100 },
  { day: 'Thu', steps: 10200 },
  { day: 'Fri', steps: 9300 },
  { day: 'Sat', steps: 12800 },
  { day: 'Sun', steps: 8900 },
];

const activityConfig = {
  steps: { label: 'Steps', color: 'var(--chart-3)' },
} satisfies ChartConfig;

export function ChartAreaDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Card glass={glass} className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Weekly Steps</CardTitle>
        <CardDescription>Daily avg 8,986 steps</CardDescription>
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
  minutes: { label: 'Minutes' },
  social: { label: 'Social', color: 'var(--chart-1)' },
  productivity: { label: 'Productivity', color: 'var(--chart-4)' },
  entertainment: { label: 'Entertainment', color: 'var(--chart-3)' },
  reading: { label: 'Reading', color: 'var(--chart-5)' },
} satisfies ChartConfig;

export function ChartDonutDemo({ glass = true }: { glass?: boolean }) {
  const total = React.useMemo(
    () => usageData.reduce((sum, item) => sum + item.minutes, 0),
    []
  );

  return (
    <Card glass={glass} className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Screen Time Today</CardTitle>
        <CardDescription>By category</CardDescription>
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
                        {Math.floor(total / 60)}h {total % 60}m
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy ?? 0) + 20}
                        className="fill-muted-foreground text-[12px]"
                      >
                        Total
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
