'use client';

import * as React from 'react';
import type { Editor } from '@tiptap/core';
import {
  DownloadIcon,
  FileArchiveIcon,
  FileCodeIcon,
  FileJsonIcon,
  FileTextIcon,
  UploadIcon,
} from 'lucide-react';

import {
  downloadVellumDocument,
  downloadVellumHtml,
  downloadVellumMarkdown,
  EditorToolbarButton,
  loadVellumDocument,
  pickVellumFile,
  VellumEditor,
  VellumRenderer,
  type FileStorageAdapter,
} from '@/components/blocks/vellum';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import { toast, Toaster } from '@/components/ui/toast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { withBasePath } from '@/lib/shared';

import sampleDocument from './vellum-sample.json';

const SAMPLE = JSON.stringify(sampleDocument);

const DEMO_DB_NAME = 'liquid-glass-vellum-demo';
const DEMO_STORE_NAME = 'files';
const IDB_KEY_PREFIX = 'idb:';

let demoDbPromise: Promise<IDBDatabase> | null = null;
const fallbackBlobs = new Map<string, Blob>();
const objectUrlCache = new Map<string, string>();

function openDemoDb(): Promise<IDBDatabase> {
  if (!demoDbPromise) {
    demoDbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB is unavailable'));
        return;
      }
      const request = indexedDB.open(DEMO_DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(DEMO_STORE_NAME)) {
          db.createObjectStore(DEMO_STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        demoDbPromise = null;
        reject(request.error ?? new Error('Failed to open IndexedDB'));
      };
    });
  }
  return demoDbPromise;
}

async function saveDemoBlob(key: string, blob: Blob): Promise<void> {
  fallbackBlobs.set(key, blob);
  try {
    const db = await openDemoDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(DEMO_STORE_NAME, 'readwrite');
      tx.objectStore(DEMO_STORE_NAME).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to write to IndexedDB'));
    });
  } catch {
    // Private browsing or quota errors gracefully fall back to in-memory storage.
  }
}

async function loadDemoBlob(key: string): Promise<Blob | null> {
  const cached = fallbackBlobs.get(key);
  if (cached) return cached;
  try {
    const db = await openDemoDb();
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(DEMO_STORE_NAME, 'readonly');
      const request = tx.objectStore(DEMO_STORE_NAME).get(key);
      request.onsuccess = () => resolve(request.result as Blob | undefined);
      request.onerror = () => reject(request.error ?? new Error('Failed to read from IndexedDB'));
    });
    if (blob) {
      fallbackBlobs.set(key, blob);
      return blob;
    }
  } catch {
    // Ignore and return null below.
  }
  return null;
}

/**
 * IndexedDB-backed local storage for the static demo: uploads are persisted
 * in the browser's IndexedDB under an `idb:<nodeType>/…` key (falling back
 * to memory if IndexedDB is unavailable), while the sample document's relative
 * paths resolve against the site. In a real app, `upload` sends the file to
 * your server or object storage (every callback receives `nodeType`) and
 * `resolve` returns a (signed) URL for the saved key.
 */
function useDemoStorage(): FileStorageAdapter {
  return React.useMemo(
    () => ({
      async upload(file, options) {
        for (const percent of [25, 60, 100]) {
          if (options.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
          await new Promise((resolve) => setTimeout(resolve, 120));
          options.onProgress?.(percent);
        }
        const key = `${IDB_KEY_PREFIX}${options.nodeType}/${crypto.randomUUID()}`;
        await saveDemoBlob(key, file);
        const url = URL.createObjectURL(file);
        objectUrlCache.set(key, url);
        return { value: key, url };
      },
      async resolve(value) {
        if (value.startsWith(IDB_KEY_PREFIX)) {
          const cachedUrl = objectUrlCache.get(value);
          if (cachedUrl) return cachedUrl;
          const blob = await loadDemoBlob(value);
          if (!blob) throw new Error('File not found in local demo storage');
          const url = URL.createObjectURL(blob);
          objectUrlCache.set(value, url);
          return url;
        }
        return withBasePath(`/${value.replace(/^\/+/, '')}`);
      },
      validate(file) {
        return file.size > 10 * 1024 * 1024 ? 'This demo only accepts files up to 10 MB' : undefined;
      },
    }),
    [],
  );
}

export function VellumEditorDemo({ glass = true }: { glass?: boolean }) {
  const storage = useDemoStorage();
  const [value, setValue] = React.useState(SAMPLE);
  const [exporting, setExporting] = React.useState(false);

  const handleImport = React.useCallback(async (editor: Editor) => {
    const result = await pickVellumFile({ editor });
    if (result.status === 'cancelled') return;
    if (result.status === 'invalid') {
      toast.add({
        title: 'Import failed',
        description: 'Unsupported or corrupted document file.',
        type: 'error',
      });
      return;
    }
    loadVellumDocument(editor, result.document);
    toast.add({
      title: 'Document imported',
      description: result.document.fileName ?? result.document.format.toUpperCase(),
      type: 'success',
    });
  }, []);

  const runExport = React.useCallback(async (label: string, action: () => Promise<unknown>) => {
    setExporting(true);
    try {
      await action();
      toast.add({ title: `Exported ${label}`, type: 'success' });
    } catch (error) {
      toast.add({
        title: 'Export failed',
        description: error instanceof Error ? error.message : String(error),
        type: 'error',
      });
    } finally {
      setExporting(false);
    }
  }, []);

  return (
    <>
      <VellumEditor
        glass={glass}
        value={value}
        onChange={setValue}
        fileStorageAdapter={storage}
        className="w-full max-w-4xl"
        contentClassName="h-[560px]"
        toolbarExtra={(editor) => (
          <>
            <EditorToolbarButton
              label="Import (.json / .md / .html / .zip)"
              onClick={() => void handleImport(editor)}
            >
              <UploadIcon />
            </EditorToolbarButton>

            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <DropdownMenuTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Export"
                          disabled={exporting}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {exporting ? <Spinner className="size-3.5" /> : <DownloadIcon />}
                        </Button>
                      }
                    />
                  }
                />
                <TooltipContent side="bottom">Export</TooltipContent>
              </Tooltip>
              <DropdownMenuContent align="end" title="Export" className="w-60">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Vellum Document</DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={() =>
                      void runExport('JSON', () => downloadVellumDocument(editor, 'vellum-demo'))
                    }
                  >
                    <FileJsonIcon />
                    Export JSON (.json)
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Markdown</DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={() =>
                      void runExport('Markdown', () =>
                        downloadVellumMarkdown(editor, 'vellum-demo'),
                      )
                    }
                  >
                    <FileTextIcon />
                    Markdown (inline images)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      void runExport('Markdown ZIP', () =>
                        downloadVellumMarkdown(editor, 'vellum-demo', {
                          attachment: true,
                        }),
                      )
                    }
                  >
                    <FileArchiveIcon />
                    Markdown + attachments (.zip)
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>HTML</DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={() =>
                      void runExport('HTML', () => downloadVellumHtml(editor, 'vellum-demo'))
                    }
                  >
                    <FileCodeIcon />
                    HTML (inline images)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      void runExport('HTML ZIP', () =>
                        downloadVellumHtml(editor, 'vellum-demo', {
                          attachment: true,
                        }),
                      )
                    }
                  >
                    <FileArchiveIcon />
                    HTML + attachments (.zip)
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      />
      {/* The editor reports uploads and storage switches through the shared
          `toast` manager. The preview renders a glass and an opaque copy side
          by side, so only one of them mounts the Toaster to avoid duplicates. */}
      {glass && <Toaster />}
    </>
  );
}

/** A comment box: only everyday blocks and formats, in a compact toolbar. */
export function VellumEditorLimitedDemo({ glass = true }: { glass?: boolean }) {
  const storage = useDemoStorage();
  const [value, setValue] = React.useState('');

  return (
    <VellumEditor
      glass={glass}
      value={value}
      onChange={setValue}
      fileStorageAdapter={storage}
      blocks={['bulletList', 'orderedList', 'blockquote', 'codeBlock', 'image', 'file']}
      formats={['bold', 'italic', 'strike', 'code', 'link']}
      className="w-full max-w-2xl"
      contentClassName="min-h-28 max-h-72"
    />
  );
}

export function VellumRendererDemo({ glass = true }: { glass?: boolean }) {
  const storage = useDemoStorage();

  return (
    <Card glass={glass} className="w-full max-w-4xl py-0">
      <VellumRenderer content={SAMPLE} fileStorageAdapter={storage} />
    </Card>
  );
}

export function VellumRendererCollapsedDemo({ glass = true }: { glass?: boolean }) {
  const storage = useDemoStorage();

  return (
    <Card glass={glass} className="w-full max-w-4xl py-0">
      <VellumRenderer
        content={SAMPLE}
        fileStorageAdapter={storage}
        collapsedHeight={360}
      />
    </Card>
  );
}
