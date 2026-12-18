'use client';

import * as React from 'react';
import { FileTextIcon, FolderIcon, PlusIcon } from 'lucide-react';
import { Ellipsis } from '@/components/ui/ellipsis';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item';
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment';

const RELEASE_NOTE =
  'Liquid Glass now refracts the content behind every control and panel, follows the system tint from clear to tinted, and keeps text legible on any wallpaper. Menus, sheets and toolbars share one material, so the whole interface feels like a single sheet of glass that bends light at its edges.';

const FILE_PATH =
  '/Users/designer/Projects/Liquid Glass UI/Assets/Wallpapers/Sequoia Sunrise (Extended Dynamic Range).heic';

export function EllipsisDemo() {
  const [width, setWidth] = React.useState(320);

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
        <span className="shrink-0">Width</span>
        <Slider
          value={[width]}
          min={160}
          max={420}
          onValueChange={(value) => setWidth(Array.isArray(value) ? value[0] : value)}
          className="flex-1"
        />
        <span dir="ltr" className="w-12 shrink-0 text-end tabular-nums">
          {width}px
        </span>
      </div>

      <div className="flex flex-col gap-4" style={{ width }}>
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-muted-foreground">One line (default)</span>
          <Ellipsis className="text-[15px] md:text-[13px]">{FILE_PATH}</Ellipsis>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-muted-foreground">lines={'{2}'}</span>
          <Ellipsis lines={2} className="text-[15px] md:text-[13px]">
            {RELEASE_NOTE}
          </Ellipsis>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-muted-foreground">
            maxHeight=&quot;4.5rem&quot;
          </span>
          <Ellipsis maxHeight="4.5rem" className="text-[15px] leading-6 md:text-[13px]">
            {RELEASE_NOTE}
          </Ellipsis>
        </div>
      </div>
    </div>
  );
}

export function EllipsisExpandableDemo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          <Ellipsis>What’s new in Liquid Glass UI for macOS 27 and iOS 27</Ellipsis>
        </CardTitle>
      </CardHeader>
      <CardContent className="text-[15px] leading-relaxed text-foreground/80 md:text-[13px]">
        <Ellipsis lines={3} expandable>
          {RELEASE_NOTE}
        </Ellipsis>
      </CardContent>
    </Card>
  );
}

const PROJECTS = [
  { value: 'apac', label: 'Quarterly revenue reconciliation — Asia Pacific (deferred subscriptions)' },
  { value: 'emea', label: 'Quarterly revenue reconciliation — Europe, Middle East and Africa' },
  { value: 'amer', label: 'Quarterly revenue reconciliation — Americas' },
];

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[12px] font-medium text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

/**
 * Components don't cut their text on their own: wrap it in `Ellipsis` where a long label could
 * occur (`selectable={false}` inside controls), and let the boxes around it shrink with
 * `max-w-full` / `min-w-0`. Drag the width.
 */
export function EllipsisInComponentsDemo() {
  const [width, setWidth] = React.useState(300);

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
        <span className="shrink-0">Width</span>
        <Slider
          value={[width]}
          min={180}
          max={520}
          onValueChange={(value) => setWidth(Array.isArray(value) ? value[0] : value)}
          className="flex-1"
        />
        <span dir="ltr" className="w-12 shrink-0 text-end tabular-nums">
          {width}px
        </span>
      </div>

      <div className="flex max-w-full flex-col gap-4" style={{ width }}>
        <Labeled label="Button · Badge">
          <div className="flex min-w-0 flex-col items-start gap-2">
            <Button glass className="max-w-full">
              <PlusIcon />
              <Ellipsis selectable={false}>Create reconciliation report for the new fiscal year</Ellipsis>
            </Button>
            <Badge variant="secondary" className="max-w-full">
              <Ellipsis selectable={false}>Awaiting approval from the regional finance director</Ellipsis>
            </Badge>
          </div>
        </Labeled>

        <Labeled label="Tabs">
          <Tabs defaultValue="overview">
            <TabsList className="max-w-full">
              <TabsTrigger value="overview" className="min-w-0">
                <Ellipsis selectable={false}>Revenue overview</Ellipsis>
              </TabsTrigger>
              <TabsTrigger value="deferred" className="min-w-0">
                <Ellipsis selectable={false}>Deferred subscriptions</Ellipsis>
              </TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>
          </Tabs>
        </Labeled>

        <Labeled label="Breadcrumb">
          <Breadcrumb>
            {/* One line instead of wrapping: every level ends with "…" when the bar is short */}
            <BreadcrumbList className="flex-nowrap">
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbLink href="#" className="min-w-0">
                  <Ellipsis selectable={false}>Finance</Ellipsis>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="shrink-0" />
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbLink href="#" className="min-w-0">
                  <Ellipsis selectable={false}>Reconciliations 2026</Ellipsis>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="shrink-0" />
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="min-w-0">
                  <Ellipsis>Asia Pacific deferred subscriptions</Ellipsis>
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </Labeled>

        <Labeled label="Select">
          <Select defaultValue="apac">
            <SelectTrigger glass className="w-full">
              <SelectValue>
                {(value: string) => (
                  <Ellipsis selectable={false}>
                    {PROJECTS.find((project) => project.value === value)?.label}
                  </Ellipsis>
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {PROJECTS.map((project) => (
                <SelectItem key={project.value} value={project.value}>
                  {project.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Labeled>

        <Labeled label="Item · Attachment">
          <Item variant="outline">
            <ItemMedia variant="icon">
              <FolderIcon />
            </ItemMedia>
            <ItemContent className="min-w-0">
              <ItemTitle className="max-w-full min-w-0">
                <Ellipsis>Asia Pacific — deferred subscriptions workbook</Ellipsis>
              </ItemTitle>
              <ItemDescription>
                Shared with the regional finance team, last edited by the reconciliation
                bot after the nightly import of 1,284 invoices.
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button size="sm" variant="outline">
                Open
              </Button>
            </ItemActions>
          </Item>
          <Attachment>
            <AttachmentMedia>
              <FileTextIcon />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>
                <Ellipsis>Quarterly-Revenue-Reconciliation-APAC-FY2026-Q3-final-v12.xlsx</Ellipsis>
              </AttachmentTitle>
              <AttachmentDescription>
                <Ellipsis>Spreadsheet · 4.8 MB · Uploaded by the reconciliation bot</Ellipsis>
              </AttachmentDescription>
            </AttachmentContent>
          </Attachment>
        </Labeled>

        <Labeled label="Card">
          <Card size="sm">
            <CardHeader className="*:min-w-0">
              <CardTitle>
                <Ellipsis>Asia Pacific revenue reconciliation, third quarter</Ellipsis>
              </CardTitle>
              <CardDescription>
                <Ellipsis lines={2}>
                  Compares booked revenue with invoices and payouts for every subsidiary in the
                  region, and flags differences above the materiality threshold.
                </Ellipsis>
              </CardDescription>
              <CardAction>
                <Button size="sm" variant="ghost">
                  Edit
                </Button>
              </CardAction>
            </CardHeader>
          </Card>
        </Labeled>
      </div>
    </div>
  );
}
