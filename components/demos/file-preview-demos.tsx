'use client';

import * as React from 'react';
import {
  BookOpenIcon,
  BoxIcon,
  CompassIcon,
  CpuIcon,
  DatabaseIcon,
  FileArchiveIcon,
  FileAudioIcon,
  FileCodeIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FileVideoIcon,
  GitBranchIcon,
  LayersIcon,
  MailIcon,
  MapPinIcon,
  MusicIcon,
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
  // Documents & Office
  {
    name: 'quarterly-report.pdf',
    mimeType: 'application/pdf',
    kind: 'PDF Document',
    group: 'Documents & Office',
    size: '5 KB',
    icon: FileTextIcon,
    tile: 'bg-[#ff383c]',
  },
  {
    name: 'project-plan.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    kind: 'Word Document (DOCX)',
    group: 'Documents & Office',
    size: '37 KB',
    icon: FileTextIcon,
    tile: 'bg-(--liquid-blue)',
  },
  {
    name: 'release-brief.rtf',
    mimeType: 'application/rtf',
    kind: 'Rich Text (RTF)',
    group: 'Documents & Office',
    size: '1 KB',
    icon: FileTextIcon,
    tile: 'bg-[#2563eb]',
  },
  {
    name: 'design-spec.odt',
    mimeType: 'application/vnd.oasis.opendocument.text',
    kind: 'OpenDocument Text (ODT)',
    group: 'Documents & Office',
    size: '1 KB',
    icon: FileTextIcon,
    tile: 'bg-[#3b82f6]',
  },
  {
    name: 'revenue.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    kind: 'Excel Spreadsheet (XLSX)',
    group: 'Documents & Office',
    size: '6 KB',
    icon: FileSpreadsheetIcon,
    tile: 'bg-[#34c759]',
  },
  {
    name: 'budget.ods',
    mimeType: 'application/vnd.oasis.opendocument.spreadsheet',
    kind: 'OpenDocument Sheet (ODS)',
    group: 'Documents & Office',
    size: '1 KB',
    icon: FileSpreadsheetIcon,
    tile: 'bg-[#16a34a]',
  },
  {
    name: 'revenue.csv',
    mimeType: 'text/csv',
    kind: 'CSV Spreadsheet',
    group: 'Documents & Office',
    size: '1 KB',
    icon: FileSpreadsheetIcon,
    tile: 'bg-[#00c3d0]',
  },
  {
    name: 'metrics.tsv',
    mimeType: 'text/tab-separated-values',
    kind: 'TSV Spreadsheet',
    group: 'Documents & Office',
    size: '1 KB',
    icon: FileSpreadsheetIcon,
    tile: 'bg-[#06b6d4]',
  },
  {
    name: 'product-deck.pptx',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    kind: 'PowerPoint (PPTX)',
    group: 'Documents & Office',
    size: '6 KB',
    icon: PresentationIcon,
    tile: 'bg-[#ff6b35]',
  },
  {
    name: 'roadmap-slides.odp',
    mimeType: 'application/vnd.oasis.opendocument.presentation',
    kind: 'OpenDocument Deck (ODP)',
    group: 'Documents & Office',
    size: '1 KB',
    icon: PresentationIcon,
    tile: 'bg-[#ea580c]',
  },
  {
    name: 'notice.ofd',
    mimeType: 'application/ofd',
    kind: 'OFD Document',
    group: 'Documents & Office',
    size: '2 KB',
    icon: FileTextIcon,
    tile: 'bg-[#e11d48]',
  },
  {
    name: 'handbook.epub',
    mimeType: 'application/epub+zip',
    kind: 'EPUB eBook',
    group: 'Documents & Office',
    size: '2 KB',
    icon: BookOpenIcon,
    tile: 'bg-[#f59e0b]',
  },
  {
    name: 'spec-sheet.xps',
    mimeType: 'application/vnd.ms-xpsdocument',
    kind: 'XPS Document',
    group: 'Documents & Office',
    size: '2 KB',
    icon: FileTextIcon,
    tile: 'bg-[#0284c7]',
  },

  // Images & Media
  {
    name: 'wallpaper.png',
    mimeType: 'image/png',
    kind: 'PNG Image',
    group: 'Images & Media',
    size: '267 KB',
    icon: FileImageIcon,
    tile: 'bg-[#6155f5]',
  },
  {
    name: 'sunset-glass.jpg',
    mimeType: 'image/jpeg',
    kind: 'JPEG Image',
    group: 'Images & Media',
    size: '11 KB',
    icon: FileImageIcon,
    tile: 'bg-[#7c3aed]',
  },
  {
    name: 'badge-anim.gif',
    mimeType: 'image/gif',
    kind: 'GIF Image',
    group: 'Images & Media',
    size: '17 KB',
    icon: FileImageIcon,
    tile: 'bg-[#9333ea]',
  },
  {
    name: 'preview-thumb.bmp',
    mimeType: 'image/bmp',
    kind: 'BMP Bitmap',
    group: 'Images & Media',
    size: '48 KB',
    icon: FileImageIcon,
    tile: 'bg-[#6366f1]',
  },
  {
    name: 'scan-sample.tiff',
    mimeType: 'image/tiff',
    kind: 'TIFF Image',
    group: 'Images & Media',
    size: '51 KB',
    icon: FileImageIcon,
    tile: 'bg-[#4f46e5]',
  },
  {
    name: 'app-icon.ico',
    mimeType: 'image/x-icon',
    kind: 'ICO Icon',
    group: 'Images & Media',
    size: '5 KB',
    icon: FileImageIcon,
    tile: 'bg-[#8b5cf6]',
  },
  {
    name: 'liquid-badge.svg',
    mimeType: 'image/svg+xml',
    kind: 'SVG Vector',
    group: 'Images & Media',
    size: '2 KB',
    icon: FileImageIcon,
    tile: 'bg-[#a855f7]',
  },
  {
    name: 'demo-clip.webm',
    mimeType: 'video/webm',
    kind: 'WebM Video',
    group: 'Images & Media',
    size: '53 KB',
    icon: FileVideoIcon,
    tile: 'bg-[#ec4899]',
  },
  {
    name: 'chime.wav',
    mimeType: 'audio/wav',
    kind: 'WAV Audio',
    group: 'Images & Media',
    size: '64 KB',
    icon: FileAudioIcon,
    tile: 'bg-[#14b8a6]',
  },
  {
    name: 'chime.aiff',
    mimeType: 'audio/aiff',
    kind: 'AIFF Audio',
    group: 'Images & Media',
    size: '68 KB',
    icon: FileAudioIcon,
    tile: 'bg-[#0d9488]',
  },
  {
    name: 'melody.mid',
    mimeType: 'audio/midi',
    kind: 'MIDI Audio',
    group: 'Images & Media',
    size: '1 KB',
    icon: MusicIcon,
    tile: 'bg-[#0f766e]',
  },

  // Code & Text
  {
    name: 'README.md',
    mimeType: 'text/markdown',
    kind: 'Markdown',
    group: 'Code & Text',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#8e8e93]',
  },
  {
    name: 'notes.txt',
    mimeType: 'text/plain',
    kind: 'Plain Text',
    group: 'Code & Text',
    size: '1 KB',
    icon: FileTextIcon,
    tile: 'bg-[#64748b]',
  },
  {
    name: 'report.tsx',
    mimeType: 'text/plain',
    kind: 'TypeScript (TSX)',
    group: 'Code & Text',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#0088ff]',
  },
  {
    name: 'tokens.json',
    mimeType: 'application/json',
    kind: 'JSON Config',
    group: 'Code & Text',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#6366f1]',
  },
  {
    name: 'config.yaml',
    mimeType: 'text/yaml',
    kind: 'YAML Config',
    group: 'Code & Text',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#0284c7]',
  },
  {
    name: 'cargo.toml',
    mimeType: 'application/toml',
    kind: 'TOML Config',
    group: 'Code & Text',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#475569]',
  },
  {
    name: 'theme.css',
    mimeType: 'text/css',
    kind: 'CSS Stylesheet',
    group: 'Code & Text',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#2563eb]',
  },
  {
    name: 'snippet.html',
    mimeType: 'text/html',
    kind: 'HTML Document',
    group: 'Code & Text',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#f97316]',
  },
  {
    name: 'schema.sql',
    mimeType: 'application/sql',
    kind: 'SQL Query',
    group: 'Code & Text',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#0891b2]',
  },
  {
    name: 'analysis.ipynb',
    mimeType: 'application/x-ipynb+json',
    kind: 'Jupyter Notebook',
    group: 'Code & Text',
    size: '1 KB',
    icon: FileCodeIcon,
    tile: 'bg-[#f59e0b]',
  },
  {
    name: 'demo-song.lrc',
    mimeType: 'text/plain',
    kind: 'LRC Lyrics',
    group: 'Code & Text',
    size: '1 KB',
    icon: MusicIcon,
    tile: 'bg-[#ec4899]',
  },

  // Diagrams, CAD, 3D & GIS
  {
    name: 'architecture.drawio',
    mimeType: 'application/vnd.jgraph.mxfile',
    kind: 'draw.io Diagram',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '3 KB',
    icon: WorkflowIcon,
    tile: 'bg-[#f97316]',
  },
  {
    name: 'wireframe.excalidraw',
    mimeType: 'application/json',
    kind: 'Excalidraw Whiteboard',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '3 KB',
    icon: WorkflowIcon,
    tile: 'bg-[#6366f1]',
  },
  {
    name: 'canvas.tldraw',
    mimeType: 'application/json',
    kind: 'tldraw Whiteboard',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '1 KB',
    icon: WorkflowIcon,
    tile: 'bg-[#3b82f6]',
  },
  {
    name: 'roadmap.xmind',
    mimeType: 'application/vnd.xmind.workbook',
    kind: 'XMind Mind Map',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '1 KB',
    icon: GitBranchIcon,
    tile: 'bg-[#ef4444]',
  },
  {
    name: 'floorplan.dxf',
    mimeType: 'image/vnd.dxf',
    kind: 'CAD DXF Drawing',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '2 KB',
    icon: CompassIcon,
    tile: 'bg-[#0ea5e9]',
  },
  {
    name: 'bracket.step',
    mimeType: 'application/step',
    kind: 'CAD STEP Model',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '1 KB',
    icon: CompassIcon,
    tile: 'bg-[#0284c7]',
  },
  {
    name: 'pavilion.ifc',
    mimeType: 'application/x-step',
    kind: 'BIM IFC Model',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '1 KB',
    icon: CompassIcon,
    tile: 'bg-[#0369a1]',
  },
  {
    name: 'chip-cell.gds',
    mimeType: 'application/octet-stream',
    kind: 'GDSII Chip Layout',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '1 KB',
    icon: CpuIcon,
    tile: 'bg-[#0f766e]',
  },
  {
    name: 'prism.stl',
    mimeType: 'model/stl',
    kind: '3D STL Model',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '2 KB',
    icon: BoxIcon,
    tile: 'bg-[#8b5cf6]',
  },
  {
    name: 'cube.obj',
    mimeType: 'model/obj',
    kind: '3D OBJ Mesh',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '1 KB',
    icon: BoxIcon,
    tile: 'bg-[#7c3aed]',
  },
  {
    name: 'tetrahedron.ply',
    mimeType: 'application/octet-stream',
    kind: '3D PLY Mesh',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '1 KB',
    icon: BoxIcon,
    tile: 'bg-[#9333ea]',
  },
  {
    name: 'crystal.gltf',
    mimeType: 'model/gltf+json',
    kind: '3D glTF Model',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '2 KB',
    icon: BoxIcon,
    tile: 'bg-[#a855f7]',
  },
  {
    name: 'crystal.glb',
    mimeType: 'model/gltf-binary',
    kind: '3D GLB Binary',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '1 KB',
    icon: BoxIcon,
    tile: 'bg-[#6d28d9]',
  },
  {
    name: 'campus.geojson',
    mimeType: 'application/geo+json',
    kind: 'GIS GeoJSON Map',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '5 KB',
    icon: MapPinIcon,
    tile: 'bg-[#10b981]',
  },
  {
    name: 'landmarks.kml',
    mimeType: 'application/vnd.google-earth.kml+xml',
    kind: 'GIS KML Map',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '1 KB',
    icon: MapPinIcon,
    tile: 'bg-[#059669]',
  },
  {
    name: 'trail.gpx',
    mimeType: 'application/gpx+xml',
    kind: 'GIS GPX Track',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '1 KB',
    icon: MapPinIcon,
    tile: 'bg-[#047857]',
  },
  {
    name: 'regions.topojson',
    mimeType: 'application/json',
    kind: 'GIS TopoJSON',
    group: 'Diagrams, CAD, 3D & GIS',
    size: '1 KB',
    icon: MapPinIcon,
    tile: 'bg-[#14b8a6]',
  },

  // Archives & Email
  {
    name: 'assets.zip',
    mimeType: 'application/zip',
    kind: 'ZIP Archive',
    group: 'Archives & Email',
    size: '267 KB',
    icon: FileArchiveIcon,
    tile: 'bg-[#ff8d28]',
  },
  {
    name: 'bundle.tar',
    mimeType: 'application/x-tar',
    kind: 'TAR Archive',
    group: 'Archives & Email',
    size: '10 KB',
    icon: FileArchiveIcon,
    tile: 'bg-[#ea580c]',
  },
  {
    name: 'bundle.tgz',
    mimeType: 'application/gzip',
    kind: 'TGZ Archive',
    group: 'Archives & Email',
    size: '2 KB',
    icon: FileArchiveIcon,
    tile: 'bg-[#d97706]',
  },
  {
    name: 'readme.txt.gz',
    mimeType: 'application/gzip',
    kind: 'GZIP File',
    group: 'Archives & Email',
    size: '1 KB',
    icon: FileArchiveIcon,
    tile: 'bg-[#b45309]',
  },
  {
    name: 'release-note.eml',
    mimeType: 'message/rfc822',
    kind: 'EML Email',
    group: 'Archives & Email',
    size: '1 KB',
    icon: MailIcon,
    tile: 'bg-[#3b82f6]',
  },
  {
    name: 'inbox.mbox',
    mimeType: 'application/mbox',
    kind: 'MBOX Mailbox',
    group: 'Archives & Email',
    size: '1 KB',
    icon: MailIcon,
    tile: 'bg-[#2563eb]',
  },

  // Assets & Data
  {
    name: 'geist-sample.woff2',
    mimeType: 'font/woff2',
    kind: 'WOFF2 Font',
    group: 'Assets & Data',
    size: '28 KB',
    icon: TypeIcon,
    tile: 'bg-[#64748b]',
  },
  {
    name: 'metrics.sqlite',
    mimeType: 'application/vnd.sqlite3',
    kind: 'SQLite Database',
    group: 'Assets & Data',
    size: '16 KB',
    icon: DatabaseIcon,
    tile: 'bg-[#22c55e]',
  },
  {
    name: 'math-add.wasm',
    mimeType: 'application/wasm',
    kind: 'WebAssembly Binary',
    group: 'Assets & Data',
    size: '1 KB',
    icon: CpuIcon,
    tile: 'bg-[#654ff0]',
  },
  {
    name: 'layer-card.psd',
    mimeType: 'image/vnd.adobe.photoshop',
    kind: 'Photoshop PSD',
    group: 'Assets & Data',
    size: '12 KB',
    icon: LayersIcon,
    tile: 'bg-[#001e36]',
  },
  {
    name: 'vector-mark.eps',
    mimeType: 'application/postscript',
    kind: 'EPS PostScript',
    group: 'Assets & Data',
    size: '1 KB',
    icon: LayersIcon,
    tile: 'bg-[#f97316]',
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
            placeholder="Search file or format (PDF, DOCX, GLB, DXF, PSD…)"
            aria-label="Sample files"
            showClear
          />
          <ComboboxContent glass={glass} className="w-full md:w-96">
            <ComboboxEmpty>No matching sample files</ComboboxEmpty>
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
            className="w-full cursor-pointer text-start"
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
            <ItemActions className="text-[13px] text-(--liquid-blue)">Preview</ItemActions>
          </Item>
        ))}
      </ItemGroup>
      <PreviewDialog open={open} onOpenChange={setOpen} title={file?.name ?? ''} glass={glass}>
        {file ? <FilePreview bare source={sampleUrl(file)} name={file.name} mimeType={file.mimeType} /> : null}
      </PreviewDialog>
    </>
  );
}
