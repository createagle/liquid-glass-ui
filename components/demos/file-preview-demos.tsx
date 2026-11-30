'use client';

import * as React from 'react';
import {
  BookOpenIcon,
  BoxIcon,
  CompassIcon,
  DatabaseIcon,
  FileArchiveIcon,
  FileAudioIcon,
  FileCodeIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FileVideoIcon,
  GitBranchIcon,
  MailIcon,
  MapPinIcon,
  PresentationIcon,
  TypeIcon,
  WorkflowIcon,
  type LucideIcon,
} from 'lucide-react';

import { FilePreview, PreviewDialog } from '@/components/blocks/file-preview';
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from '@/components/ui/combobox';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';
import { withBasePath } from '@/lib/shared';

interface SampleFile {
  name: string;
  mimeType: string;
  kind: string;
  group: string;
  size: string;
  icon: LucideIcon;
  tile: string;
}

interface SampleGroup {
  value: string;
  items: string[];
}

const SAMPLES: SampleFile[] = [
  // 文档与办公
  {
    name: 'quarterly-report.pdf',
    mimeType: 'application/pdf',
    kind: 'PDF 文稿',
    group: '文档与办公',
    size: '5 KB',
    icon: FileTextIcon,
    tile: 'bg-[#ff383c]',
  },
  {
    name: 'project-plan.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    kind: 'Word 文稿',
    group: '文档与办公',
    size: '37 KB',
    icon: FileTextIcon,
    tile: 'bg-(--apple-blue)',
  },
  {
    name: 'revenue.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    kind: 'Excel 表格',
    group: '文档与办公',
    size: '6 KB',
    icon: FileSpreadsheetIcon,
    tile: 'bg-[#34c759]',
  },
  {
    name: 'product-deck.pptx',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    kind: 'PowerPoint 幻灯片',
    group: '文档与办公',
    size: '6 KB',
    icon: PresentationIcon,
    tile: 'bg-[#ff6b35]',
  },
  {
    name: 'revenue.csv',
    mimeType: 'text/csv',
    kind: 'CSV 表格',
    group: '文档与办公',
    size: '1 KB',
    icon: FileSpreadsheetIcon,
    tile: 'bg-[#00c3d0]',
  },
  {
    name: 'notice.ofd',
    mimeType: 'application/ofd',
    kind: 'OFD 版式文档',
    group: '文档与办公',
    size: '2 KB',
    icon: FileTextIcon,
    tile: 'bg-[#e11d48]',
  },
  {
    name: 'handbook.epub',
    mimeType: 'application/epub+zip',
    kind: 'EPUB 电子书',
    group: '文档与办公',
    size: '2 KB',
    icon: BookOpenIcon,
    tile: 'bg-[#f59e0b]',
  },
  {
    name: 'spec-sheet.xps',
    mimeType: 'application/vnd.ms-xpsdocument',
    kind: 'XPS 版式文档',
    group: '文档与办公',
    size: '2 KB',
    icon: FileTextIcon,
    tile: 'bg-[#0284c7]',
  },

  // 图像与音视频
  {
    name: 'wallpaper.png',
    mimeType: 'image/png',
    kind: 'PNG 图像',
    group: '图像与音视频',
    size: '267 KB',
    icon: FileImageIcon,
    tile: 'bg-[#6155f5]',
  },
  {
    name: 'liquid-badge.svg',
    mimeType: 'image/svg+xml',
    kind: 'SVG 矢量图',
    group: '图像与音视频',
    size: '2 KB',
    icon: FileImageIcon,
    tile: 'bg-[#a855f7]',
  },
  {
    name: 'demo-clip.webm',
    mimeType: 'video/webm',
    kind: 'WebM 视频',
    group: '图像与音视频',
    size: '53 KB',
    icon: FileVideoIcon,
    tile: 'bg-[#ec4899]',
  },
  {
    name: 'chime.wav',
    mimeType: 'audio/wav',
    kind: 'WAV 音频',
    group: '图像与音视频',
    size: '64 KB',
    icon: FileAudioIcon,
    tile: 'bg-[#14b8a6]',
  },

  // 代码与文本
  {
    name: 'README.md',
    mimeType: 'text/markdown',
    kind: 'Markdown',
    group: '代码与文本',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#8e8e93]',
  },
  {
    name: 'report.tsx',
    mimeType: 'text/plain',
    kind: 'TypeScript 源码',
    group: '代码与文本',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#0088ff]',
  },
  {
    name: 'tokens.json',
    mimeType: 'application/json',
    kind: 'JSON 配置',
    group: '代码与文本',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#6366f1]',
  },

  // 工程、图表与数据
  {
    name: 'architecture.drawio',
    mimeType: 'application/vnd.jgraph.mxfile',
    kind: 'draw.io 流程图',
    group: '工程、图表与数据',
    size: '3 KB',
    icon: WorkflowIcon,
    tile: 'bg-[#f97316]',
  },
  {
    name: 'roadmap.xmind',
    mimeType: 'application/vnd.xmind.workbook',
    kind: 'XMind 思维导图',
    group: '工程、图表与数据',
    size: '1 KB',
    icon: GitBranchIcon,
    tile: 'bg-[#ef4444]',
  },
  {
    name: 'floorplan.dxf',
    mimeType: 'image/vnd.dxf',
    kind: 'CAD DXF 图纸',
    group: '工程、图表与数据',
    size: '2 KB',
    icon: CompassIcon,
    tile: 'bg-[#0ea5e9]',
  },
  {
    name: 'prism.stl',
    mimeType: 'model/stl',
    kind: '3D STL 模型',
    group: '工程、图表与数据',
    size: '2 KB',
    icon: BoxIcon,
    tile: 'bg-[#8b5cf6]',
  },
  {
    name: 'campus.geojson',
    mimeType: 'application/geo+json',
    kind: 'GIS GeoJSON 地图',
    group: '工程、图表与数据',
    size: '5 KB',
    icon: MapPinIcon,
    tile: 'bg-[#10b981]',
  },
  {
    name: 'metrics.sqlite',
    mimeType: 'application/vnd.sqlite3',
    kind: 'SQLite 数据库',
    group: '工程、图表与数据',
    size: '16 KB',
    icon: DatabaseIcon,
    tile: 'bg-[#22c55e]',
  },
  {
    name: 'geist-sample.woff2',
    mimeType: 'font/woff2',
    kind: 'WOFF2 字体',
    group: '工程、图表与数据',
    size: '28 KB',
    icon: TypeIcon,
    tile: 'bg-[#64748b]',
  },

  // 压缩包与邮件
  {
    name: 'assets.zip',
    mimeType: 'application/zip',
    kind: 'ZIP 压缩包',
    group: '压缩包与邮件',
    size: '267 KB',
    icon: FileArchiveIcon,
    tile: 'bg-[#ff8d28]',
  },
  {
    name: 'release-note.eml',
    mimeType: 'message/rfc822',
    kind: 'EML 邮件',
    group: '压缩包与邮件',
    size: '1 KB',
    icon: MailIcon,
    tile: 'bg-[#3b82f6]',
  },
];

const SAMPLE_BY_NAME = new Map(SAMPLES.map((sample) => [sample.name, sample]));

const SAMPLE_GROUPS: SampleGroup[] = Array.from(
  SAMPLES.reduce((map, sample) => {
    const list = map.get(sample.group) ?? [];
    list.push(sample.name);
    map.set(sample.group, list);
    return map;
  }, new Map<string, string[]>()),
  ([value, items]) => ({ value, items })
);

const sampleUrl = (file: SampleFile) => withBasePath(`/samples/file-preview/${file.name}`);

export function FilePreviewDemo({ glass = true }: { glass?: boolean }) {
  const [selectedName, setSelectedName] = React.useState<string | null>(SAMPLES[0].name);
  const [activeFile, setActiveFile] = React.useState<SampleFile>(SAMPLES[0]);

  const handleSelect = React.useCallback((next: string | null) => {
    setSelectedName(next);
    if (next) {
      const matched = SAMPLE_BY_NAME.get(next);
      if (matched) setActiveFile(matched);
    }
  }, []);

  const filterSample = React.useCallback((itemValue: string, query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const sample = SAMPLE_BY_NAME.get(itemValue);
    if (!sample) return itemValue.toLowerCase().includes(q);
    return (
      sample.name.toLowerCase().includes(q) ||
      sample.kind.toLowerCase().includes(q) ||
      sample.group.toLowerCase().includes(q)
    );
  }, []);

  return (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      <div className="w-full md:w-80">
        <Combobox
          items={SAMPLE_GROUPS}
          value={selectedName}
          onValueChange={handleSelect}
          filter={filterSample}
        >
          <ComboboxInput
            glass={glass}
            placeholder="搜索文件名或格式（如 PDF、XMind、3D、CAD…）"
            aria-label="示例文件"
            showClear
          />
          <ComboboxContent glass={glass} className="w-full md:w-96">
            <ComboboxEmpty>未找到匹配的示例文件</ComboboxEmpty>
            <ComboboxList>
              {(group: SampleGroup) => (
                <ComboboxGroup key={group.value} items={group.items}>
                  <ComboboxLabel>{group.value}</ComboboxLabel>
                  <ComboboxCollection>
                    {(item: string) => {
                      const ext = item.includes('.') ? item.split('.').pop()?.toUpperCase() : undefined;
                      return (
                        <ComboboxItem key={item} value={item}>
                          <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                            <span className="truncate">{item}</span>
                            {ext ? (
                              <span className="shrink-0 font-mono text-[11.5px] text-muted-foreground">
                                {ext}
                              </span>
                            ) : null}
                          </span>
                        </ComboboxItem>
                      );
                    }}
                  </ComboboxCollection>
                </ComboboxGroup>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
      <FilePreview
        glass={glass}
        source={sampleUrl(activeFile)}
        name={activeFile.name}
        mimeType={activeFile.mimeType}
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
