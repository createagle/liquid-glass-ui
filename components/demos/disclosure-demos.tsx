'use client';

import * as React from 'react';
import { ChevronRightIcon, FolderIcon, FileTextIcon } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Card, CardContent } from '@/components/ui/card';

const FAQ = [
  {
    value: 'glass',
    title: 'What is Liquid Glass?',
    body: 'Liquid Glass is Apple 27’s translucent material that refracts and reflects surrounding content so controls float naturally above the canvas.',
  },
  {
    value: 'tint',
    title: 'Can I adjust glass opacity?',
    body: 'Yes. Use the Glass Opacity slider in Appearance settings to smoothly transition between Clear and Tinted.',
  },
  {
    value: 'install',
    title: 'How do I install it in my project?',
    body: 'Run npx shadcn@latest add @liquid-glass/accordion with the shadcn CLI to install the component and its dependencies.',
  },
];

export function AccordionLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Accordion glass={glass} defaultValue={['glass']} className="max-w-md">
      {FAQ.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.title}</AccordionTrigger>
          <AccordionContent>{item.body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function AccordionMultipleDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Accordion glass={glass} multiple defaultValue={['tint', 'install']} className="max-w-md">
      {FAQ.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.title}</AccordionTrigger>
          <AccordionContent>{item.body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function AccordionPlainDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Card glass={glass} className="w-full">
        <CardContent>
          <Accordion defaultValue={['tint']}>
            {FAQ.map((item) => (
              <AccordionItem key={item.value} value={item.value}>
                <AccordionTrigger>{item.title}</AccordionTrigger>
                <AccordionContent>{item.body}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}

const TREE = [
  { name: 'Design', files: ['Liquid Glass.sketch', 'Icons.svg'] },
  { name: 'Source', files: ['button.tsx', 'toggle.tsx', 'accordion.tsx'] },
];

export function CollapsibleDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-1">
      {TREE.map((folder, index) => (
        <Collapsible key={folder.name} defaultOpen={index === 0}>
          <CollapsibleTrigger className="group/folder flex w-full cursor-pointer items-center gap-1.5 rounded-[8px] px-1.5 py-1.5 text-start text-[15px] outline-none select-none hover:bg-black/[0.05] focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 md:rounded-[6px] md:py-1 md:text-[13px] dark:hover:bg-white/[0.08]">
            <ChevronRightIcon className="size-3.5 text-muted-foreground transition-transform duration-300 group-aria-expanded/folder:rotate-90 rtl:rotate-180 rtl:group-aria-expanded/folder:rotate-90 motion-reduce:transition-none" />
            <FolderIcon className="size-4 text-(--liquid-blue)" />
            {folder.name}
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="flex flex-col gap-0.5 py-0.5 ps-8">
              {folder.files.map((file) => (
                <li
                  key={file}
                  className="flex items-center gap-1.5 py-1 text-[15px] text-foreground/85 md:text-[13px]"
                >
                  <FileTextIcon className="size-4 text-muted-foreground" />
                  {file}
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  );
}
