'use client';

import * as React from 'react';

import {
  VellumRenderer,
  VellumEditor,
  type FileStorageAdapter,
} from '@/components/blocks/vellum';
import { Card } from '@/components/ui/card';
import { Toaster } from '@/components/ui/toast';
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

  return (
    <>
      <VellumEditor
        glass={glass}
        value={value}
        onChange={setValue}
        fileStorageAdapter={storage}
        className="w-full max-w-4xl"
        contentClassName="h-[560px]"
      />
      {/* The editor reports uploads and storage switches through the shared
          `toast` manager. The preview renders a glass and an opaque copy side
          by side, so only one of them mounts the Toaster to avoid duplicates. */}
      {glass && <Toaster />}
    </>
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
