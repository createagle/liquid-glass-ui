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
    title: '什么是 Liquid Glass？',
    body: 'Liquid Glass 是 Apple 27 系统的全新材质，会实时折射并反射背后的内容，让控件与导航层浮在内容之上。',
  },
  {
    value: 'tint',
    title: '可以调整玻璃的通透度吗？',
    body: '可以。在左侧边栏拖动「玻璃通透度」滑块，即可在透明（Clear）与色调（Tinted）之间连续切换全站玻璃材质。',
  },
  {
    value: 'install',
    title: '如何在自己的项目中安装？',
    body: '使用 shadcn CLI 运行 npx shadcn@latest add @apple-liquid/accordion，即可连同依赖一起安装到你的项目。',
  },
];

export function AccordionLiquidHeroDemo() {
  return (
    <Accordion defaultValue={['glass']} className="max-w-md">
      {FAQ.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.title}</AccordionTrigger>
          <AccordionContent>{item.body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function AccordionMultipleDemo() {
  return (
    <Accordion multiple defaultValue={['tint', 'install']} className="max-w-md">
      {FAQ.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.title}</AccordionTrigger>
          <AccordionContent>{item.body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function AccordionPlainDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Accordion glass={false}>
        {FAQ.map((item) => (
          <AccordionItem key={item.value} value={item.value}>
            <AccordionTrigger>{item.title}</AccordionTrigger>
            <AccordionContent>{item.body}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Card className="w-full">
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
          <CollapsibleTrigger className="group/folder flex w-full cursor-pointer items-center gap-1.5 rounded-[8px] px-1.5 py-1.5 text-left text-[15px] outline-none select-none hover:bg-black/[0.05] focus-visible:ring-3 focus-visible:ring-(--apple-blue)/40 md:rounded-[6px] md:py-1 md:text-[13px] dark:hover:bg-white/[0.08]">
            <ChevronRightIcon className="size-3.5 text-muted-foreground transition-transform duration-300 group-aria-expanded/folder:rotate-90 motion-reduce:transition-none" />
            <FolderIcon className="size-4 text-(--apple-blue)" />
            {folder.name}
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="flex flex-col gap-0.5 py-0.5 pl-8">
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
