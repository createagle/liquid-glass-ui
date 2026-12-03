'use client';

import * as React from 'react';
import {
  CameraIcon,
  FolderUpIcon,
  ImagePlusIcon,
  SparklesIcon,
  UploadIcon,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Upload,
  UploadClear,
  UploadError,
  UploadList,
  UploadTrigger,
  type UploadFileItem,
  type UploadHandler,
} from '@/components/ui/upload';

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const INITIAL_FILES: UploadFileItem[] = [
  {
    id: 'demo-spec',
    name: 'Liquid Glass Spec v27.pdf',
    size: 2_480_000,
    type: 'application/pdf',
    status: 'done',
  },
];

function createSimulatedUpload(): UploadHandler {
  return (_item, { setProgress, signal }) =>
    new Promise<void>((resolve, reject) => {
      let progress = 0;
      const timer = setInterval(() => {
        if (signal.aborted) {
          clearInterval(timer);
          return;
        }
        progress = Math.min(100, progress + Math.floor(Math.random() * 24) + 14);
        setProgress(progress);
        if (progress >= 100) {
          clearInterval(timer);
          resolve();
        }
      }, 220);

      signal.addEventListener(
        'abort',
        () => {
          clearInterval(timer);
          reject(new DOMException('Aborted', 'AbortError'));
        },
        { once: true }
      );
    });
}

/* -------------------------------------------------------------------------- */
/* Hero Dropzone Demo                                                         */
/* -------------------------------------------------------------------------- */

export function UploadLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const handleUpload = React.useMemo(() => createSimulatedUpload(), []);

  return (
    <Upload
      glass={glass}
      defaultValue={INITIAL_FILES}
      accept="image/*,.pdf,.zip"
      maxSize={10 * 1024 * 1024}
      maxFiles={5}
      onUpload={handleUpload}
      className="w-full max-w-md"
    >
      <UploadTrigger />
      <UploadError />
      <UploadList />
      <UploadClear />
    </Upload>
  );
}

/* -------------------------------------------------------------------------- */
/* Custom Trigger Styles Demo                                                 */
/* -------------------------------------------------------------------------- */

export function UploadCustomTriggerDemo({ glass = true }: { glass?: boolean }) {
  const [avatarFiles, setAvatarFiles] = React.useState<UploadFileItem[]>([]);
  const avatarUrl = avatarFiles[0]?.url;

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      {/* 1. Button trigger via `render` */}
      <Upload glass={glass} accept=".pdf,.doc,.docx,.md">
        <div className="flex items-center gap-2.5">
          <UploadTrigger
            render={
              <Button glass={glass}>
                <UploadIcon />
                Upload Documents
              </Button>
            }
          />
          <UploadClear />
        </div>
        <UploadError />
        <UploadList size="sm" />
      </Upload>

      {/* 2. Avatar picker trigger via `render` */}
      <Upload
        glass={glass}
        multiple={false}
        accept="image/*"
        value={avatarFiles}
        onValueChange={setAvatarFiles}
      >
        <div className="flex items-center gap-3.5">
          <UploadTrigger
            render={
              <button
                type="button"
                aria-label="Change avatar"
                className="group relative rounded-full outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45 data-[dragging=true]:ring-3 data-[dragging=true]:ring-(--liquid-blue)"
              >
                <Avatar className="size-16 ring-1 ring-black/[0.08] dark:ring-white/[0.14]">
                  {avatarUrl ? (
                    <AvatarImage src={avatarUrl} alt="Profile avatar" />
                  ) : null}
                  <AvatarFallback className="bg-[linear-gradient(135deg,#5ac8fa,#0088ff)] text-base font-semibold text-white">
                    AL
                  </AvatarFallback>
                </Avatar>
                <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100 group-data-[dragging=true]:opacity-100">
                  <CameraIcon className="size-5" />
                </span>
              </button>
            }
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[14px] font-medium text-foreground">
              Profile Photo
            </span>
            <span className="text-[12.5px] text-muted-foreground">
              Click or drop an image onto the avatar
            </span>
          </div>
        </div>
        <UploadError />
      </Upload>

      {/* 3. Custom dropzone content via render-prop children */}
      <Upload glass={glass} accept="image/*">
        <UploadTrigger className="rounded-[20px]">
          {({ isDragging, fileCount }) => (
            <div className="flex items-center justify-between gap-3 rounded-[14px] border border-dashed border-(--liquid-blue)/35 bg-(--liquid-blue)/[0.05] px-4 py-3.5 transition-colors group-data-[dragging=true]/upload-trigger:border-(--liquid-blue) group-data-[dragging=true]/upload-trigger:bg-(--liquid-blue)/[0.12]">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--liquid-blue)/15 text-(--liquid-blue)">
                  <SparklesIcon className="size-4" />
                </span>
                <div className="flex flex-col text-start">
                  <span className="text-[13.5px] font-semibold text-foreground">
                    {isDragging ? 'Drop assets to import' : 'Custom Glass Dropzone'}
                  </span>
                  <span className="text-[12px] text-muted-foreground">
                    Render-prop children react to drag state
                  </span>
                </div>
              </div>
              <Badge variant="secondary">
                {fileCount > 0 ? `${fileCount} added` : 'PNG / SVG'}
              </Badge>
            </div>
          )}
        </UploadTrigger>
        <UploadList size="sm" />
      </Upload>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Compact & Over-Glass Card Demo                                             */
/* -------------------------------------------------------------------------- */

export function UploadCompactDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Card glass={glass} className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Release Assets</CardTitle>
        <CardDescription>
          Adapts to Over-Glass automatically when placed inside a glass Card.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Upload accept=".dmg,.zip,.pkg" maxSize={50 * 1024 * 1024}>
          <UploadTrigger
            size="compact"
            icon={<FolderUpIcon />}
            title="Attach build archive"
          />
          <UploadError />
          <UploadList size="sm" />
        </Upload>
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Image Gallery Grid Demo                                                    */
/* -------------------------------------------------------------------------- */

const SAMPLE_GALLERY: UploadFileItem[] = [
  {
    id: 'img-1',
    name: 'Wallpaper-Day.png',
    size: 1_840_000,
    type: 'image/png',
    status: 'done',
  },
  {
    id: 'img-2',
    name: 'Wallpaper-Night.png',
    size: 2_120_000,
    type: 'image/png',
    status: 'done',
  },
];

export function UploadGalleryDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Upload
      glass={glass}
      defaultValue={SAMPLE_GALLERY}
      accept="image/*"
      maxFiles={8}
      className="w-full max-w-md"
    >
      <UploadTrigger
        size="sm"
        icon={<ImagePlusIcon />}
        title="Add photos to gallery"
        description="PNG, JPG, HEIC · Up to 8 images"
      />
      <UploadError />
      <UploadList layout="grid" />
    </Upload>
  );
}
