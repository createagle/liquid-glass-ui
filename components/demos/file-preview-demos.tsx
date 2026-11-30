'use client';

import * as React from 'react';
import {
  FileArchiveIcon,
  FileCodeIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  type LucideIcon,
} from 'lucide-react';

import { FilePreview, PreviewDialog } from '@/components/blocks/file-preview';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { withBasePath } from '@/lib/shared';

interface SampleFile {
  name: string;
  mimeType: string;
  kind: string;
  size: string;
  icon: LucideIcon;
  tile: string;
}

const SAMPLES: SampleFile[] = [
  { name: 'quarterly-report.pdf', mimeType: 'application/pdf', kind: 'PDF 文稿', size: '5 KB', icon: FileTextIcon, tile: 'bg-[#ff383c]' },
  {
    name: 'project-plan.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    kind: 'Word 文稿',
    size: '37 KB',
    icon: FileTextIcon,
    tile: 'bg-(--apple-blue)',
  },
  {
    name: 'revenue.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    kind: 'Excel 表格',
    size: '6 KB',
    icon: FileSpreadsheetIcon,
    tile: 'bg-[#34c759]',
  },
  { name: 'wallpaper.png', mimeType: 'image/png', kind: 'PNG 图像', size: '267 KB', icon: FileImageIcon, tile: 'bg-[#6155f5]' },
  { name: 'README.md', mimeType: 'text/markdown', kind: 'Markdown', size: '1 KB', icon: FileCodeIcon, tile: 'bg-[#8e8e93]' },
  { name: 'report.tsx', mimeType: 'text/plain', kind: 'TypeScript 源码', size: '1 KB', icon: FileCodeIcon, tile: 'bg-[#0088ff]' },
  { name: 'revenue.csv', mimeType: 'text/csv', kind: 'CSV 表格', size: '1 KB', icon: FileSpreadsheetIcon, tile: 'bg-[#00c3d0]' },
  { name: 'assets.zip', mimeType: 'application/zip', kind: 'ZIP 压缩包', size: '267 KB', icon: FileArchiveIcon, tile: 'bg-[#ff8d28]' },
];

const sampleUrl = (file: SampleFile) => withBasePath(`/samples/file-preview/${file.name}`);

export function FilePreviewDemo({ glass = true }: { glass?: boolean }) {
  const [name, setName] = React.useState(SAMPLES[0].name);
  const file = SAMPLES.find((sample) => sample.name === name) ?? SAMPLES[0];

  return (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      <Select value={name} onValueChange={(value) => value && setName(value)}>
        <SelectTrigger glass={glass} className="w-full md:w-64" aria-label="示例文件">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SAMPLES.map((sample) => (
            <SelectItem key={sample.name} value={sample.name}>
              {sample.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FilePreview
        glass={glass}
        source={sampleUrl(file)}
        name={file.name}
        mimeType={file.mimeType}
        className="h-[460px] md:h-[500px]"
      />
    </div>
  );
}

export function PreviewDialogDemo({ glass = true }: { glass?: boolean }) {
  const [file, setFile] = React.useState<SampleFile | null>(null);
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <ItemGroup className="w-full max-w-md gap-2">
        {SAMPLES.slice(0, 5).map((sample) => (
          <Item
            key={sample.name}
            variant="outline"
            size="sm"
            glass={glass}
            render={
              <button
                type="button"
                onClick={() => {
                  setFile(sample);
                  setOpen(true);
                }}
              />
            }
            className="w-full cursor-pointer text-left"
          >
            <ItemMedia>
              <span className={`flex size-8 items-center justify-center rounded-[8px] text-white ${sample.tile}`}>
                <sample.icon className="size-4.5" />
              </span>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{sample.name}</ItemTitle>
              <ItemDescription>
                {sample.kind} · {sample.size}
              </ItemDescription>
            </ItemContent>
            <ItemActions className="text-[13px] text-(--apple-blue)">预览</ItemActions>
          </Item>
        ))}
      </ItemGroup>
      <PreviewDialog open={open} onOpenChange={setOpen} title={file?.name ?? ''} glass={glass}>
        {file ? <FilePreview bare source={sampleUrl(file)} name={file.name} mimeType={file.mimeType} /> : null}
      </PreviewDialog>
    </>
  );
}
