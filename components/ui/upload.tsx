"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import {
  AlertCircleIcon,
  CloudUploadIcon,
  FileArchiveIcon,
  FileAudioIcon,
  FileCodeIcon,
  FileIcon,
  FileImageIcon,
  FileTextIcon,
  FileVideoIcon,
  RotateCwIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { motion } from "motion/react"

import { useIsMobile } from "@/hooks/use-mobile"
import { LIQUID_PRESS_SCALE, LIQUID_SPRINGS } from "@/lib/liquid-motion"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment"
import { Button } from "@/components/ui/button"
import {
  LiquidGlassConfig,
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  type LiquidGlassTextProps,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useGlassPanel,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"

/* -------------------------------------------------------------------------- */
/*                                    i18n                                    */
/* -------------------------------------------------------------------------- */

export interface UploadMessages {
  title: string
  draggingTitle: string
  description: string
  browse: string
  uploading: string
  processing: string
  failed: string
  remove: string
  retry: string
  clearAll: string
  maxSizeHint: string
  maxFilesHint: string
  fileTooLarge: string
  invalidType: string
  tooManyFiles: string
}

const UPLOAD_MESSAGES: Record<LiquidGlassLocale, UploadMessages> = {
  en: {
    title: "Drop files here or click to upload",
    draggingTitle: "Release to upload files",
    description: "Select files from your device or drag them into this area",
    browse: "Browse Files",
    uploading: "Uploading",
    processing: "Processing",
    failed: "Upload failed",
    remove: "Remove",
    retry: "Retry",
    clearAll: "Clear all",
    maxSizeHint: "Up to {size}",
    maxFilesHint: "Max {count} files",
    fileTooLarge: "{name} exceeds the {size} limit",
    invalidType: "{name} is not a supported file type",
    tooManyFiles: "You can upload up to {count} files",
  },
  "zh-CN": {
    title: "拖拽文件到此处，或点击上传",
    draggingTitle: "松开即可上传文件",
    description: "从设备中选择文件，或直接拖入此区域",
    browse: "选择文件",
    uploading: "上传中",
    processing: "处理中",
    failed: "上传失败",
    remove: "移除",
    retry: "重试",
    clearAll: "清空全部",
    maxSizeHint: "单个不超过 {size}",
    maxFilesHint: "最多 {count} 个文件",
    fileTooLarge: "{name} 超过 {size} 大小限制",
    invalidType: "{name} 的文件格式不受支持",
    tooManyFiles: "最多只能上传 {count} 个文件",
  },
  "zh-TW": {
    title: "拖曳檔案到此處，或點擊上傳",
    draggingTitle: "放開即可上傳檔案",
    description: "從裝置中選擇檔案，或直接拖入此區域",
    browse: "選擇檔案",
    uploading: "上傳中",
    processing: "處理中",
    failed: "上傳失敗",
    remove: "移除",
    retry: "重試",
    clearAll: "清除全部",
    maxSizeHint: "單檔不超過 {size}",
    maxFilesHint: "最多 {count} 個檔案",
    fileTooLarge: "{name} 超過 {size} 大小限制",
    invalidType: "{name} 的檔案格式不支援",
    tooManyFiles: "最多只能上傳 {count} 個檔案",
  },
  ja: {
    title: "ファイルをドロップ、またはクリックしてアップロード",
    draggingTitle: "離してアップロード",
    description: "デバイスからファイルを選択するか、ここにドラッグしてください",
    browse: "ファイルを選択",
    uploading: "アップロード中",
    processing: "処理中",
    failed: "アップロードに失敗しました",
    remove: "削除",
    retry: "再試行",
    clearAll: "すべてクリア",
    maxSizeHint: "最大 {size}",
    maxFilesHint: "最大 {count} 件",
    fileTooLarge: "{name} は上限の {size} を超えています",
    invalidType: "{name} は対応していないファイル形式です",
    tooManyFiles: "アップロードできるのは最大 {count} 件までです",
  },
  ko: {
    title: "파일을 끌어다 놓거나 클릭하여 업로드",
    draggingTitle: "놓아서 파일 업로드",
    description: "기기에서 파일을 선택하거나 이 영역으로 드래그하세요",
    browse: "파일 선택",
    uploading: "업로드 중",
    processing: "처리 중",
    failed: "업로드 실패",
    remove: "제거",
    retry: "다시 시도",
    clearAll: "모두 지우기",
    maxSizeHint: "최대 {size}",
    maxFilesHint: "최대 {count}개 파일",
    fileTooLarge: "{name} 파일이 {size} 제한을 초과했습니다",
    invalidType: "{name}은(는) 지원하지 않는 파일 형식입니다",
    tooManyFiles: "최대 {count}개의 파일만 업로드할 수 있습니다",
  },
  es: {
    title: "Arrastra archivos aquí o haz clic para subir",
    draggingTitle: "Suelta para subir los archivos",
    description: "Selecciona archivos de tu dispositivo o arrástralos a esta zona",
    browse: "Elegir archivos",
    uploading: "Subiendo",
    processing: "Procesando",
    failed: "Error al subir",
    remove: "Eliminar",
    retry: "Reintentar",
    clearAll: "Borrar todo",
    maxSizeHint: "Hasta {size}",
    maxFilesHint: "Máx. {count} archivos",
    fileTooLarge: "{name} supera el límite de {size}",
    invalidType: "{name} no es un tipo de archivo compatible",
    tooManyFiles: "Puedes subir un máximo de {count} archivos",
  },
  fr: {
    title: "Déposez des fichiers ici ou cliquez pour importer",
    draggingTitle: "Relâchez pour importer",
    description: "Sélectionnez des fichiers sur votre appareil ou glissez-les ici",
    browse: "Parcourir",
    uploading: "Importation",
    processing: "Traitement",
    failed: "Échec de l’importation",
    remove: "Supprimer",
    retry: "Réessayer",
    clearAll: "Tout effacer",
    maxSizeHint: "Jusqu’à {size}",
    maxFilesHint: "Max {count} fichiers",
    fileTooLarge: "{name} dépasse la limite de {size}",
    invalidType: "{name} n’est pas un format pris en charge",
    tooManyFiles: "Vous pouvez importer jusqu’à {count} fichiers",
  },
  de: {
    title: "Dateien hier ablegen oder zum Hochladen klicken",
    draggingTitle: "Zum Hochladen loslassen",
    description: "Dateien vom Gerät auswählen oder in diesen Bereich ziehen",
    browse: "Dateien wählen",
    uploading: "Wird hochgeladen",
    processing: "Wird verarbeitet",
    failed: "Upload fehlgeschlagen",
    remove: "Entfernen",
    retry: "Erneut versuchen",
    clearAll: "Alle löschen",
    maxSizeHint: "Bis zu {size}",
    maxFilesHint: "Max. {count} Dateien",
    fileTooLarge: "{name} überschreitet das Limit von {size}",
    invalidType: "{name} ist kein unterstützter Dateityp",
    tooManyFiles: "Maximal {count} Dateien zulässig",
  },
  pt: {
    title: "Arraste arquivos aqui ou clique para enviar",
    draggingTitle: "Solte para enviar os arquivos",
    description: "Selecione arquivos do dispositivo ou arraste-os para esta área",
    browse: "Escolher arquivos",
    uploading: "Enviando",
    processing: "Processando",
    failed: "Falha no envio",
    remove: "Remover",
    retry: "Tentar novamente",
    clearAll: "Limpar tudo",
    maxSizeHint: "Até {size}",
    maxFilesHint: "Máx. {count} arquivos",
    fileTooLarge: "{name} excede o limite de {size}",
    invalidType: "{name} não é um tipo de arquivo suportado",
    tooManyFiles: "Você pode enviar no máximo {count} arquivos",
  },
  ru: {
    title: "Перетащите файлы сюда или нажмите для загрузки",
    draggingTitle: "Отпустите, чтобы загрузить",
    description: "Выберите файлы на устройстве или перетащите их в эту область",
    browse: "Выбрать файлы",
    uploading: "Загрузка",
    processing: "Обработка",
    failed: "Ошибка загрузки",
    remove: "Удалить",
    retry: "Повторить",
    clearAll: "Очистить все",
    maxSizeHint: "До {size}",
    maxFilesHint: "Макс. {count} файлов",
    fileTooLarge: "{name} превышает лимит {size}",
    invalidType: "{name} — неподдерживаемый формат файла",
    tooManyFiles: "Можно загрузить не более {count} файлов",
  },
  it: {
    title: "Trascina i file qui o fai clic per caricare",
    draggingTitle: "Rilascia per caricare i file",
    description: "Seleziona file dal dispositivo o trascinali in quest’area",
    browse: "Sfoglia file",
    uploading: "Caricamento",
    processing: "Elaborazione",
    failed: "Caricamento non riuscito",
    remove: "Rimuovi",
    retry: "Riprova",
    clearAll: "Cancella tutto",
    maxSizeHint: "Fino a {size}",
    maxFilesHint: "Max {count} file",
    fileTooLarge: "{name} supera il limite di {size}",
    invalidType: "{name} non è un tipo di file supportato",
    tooManyFiles: "Puoi caricare al massimo {count} file",
  },
  ar: {
    title: "اسحب الملفات هنا أو انقر للرفع",
    draggingTitle: "أفلت لرفع الملفات",
    description: "اختر ملفات من جهازك أو اسحبها مباشرة إلى هذه المنطقة",
    browse: "اختيار الملفات",
    uploading: "جارٍ الرفع",
    processing: "جارٍ المعالجة",
    failed: "فشل الرفع",
    remove: "إزالة",
    retry: "إعادة المحاولة",
    clearAll: "مسح الكل",
    maxSizeHint: "حتى {size}",
    maxFilesHint: "بحد أقصى {count} ملفات",
    fileTooLarge: "يتجاوز {name} الحد الأقصى {size}",
    invalidType: "نوع الملف {name} غير مدعوم",
    tooManyFiles: "يمكنك رفع {count} ملفات كحد أقصى",
  },
}

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type UploadItemStatus = "idle" | "uploading" | "processing" | "error" | "done"

export interface UploadFileItem {
  id: string
  file?: File
  name: string
  size?: number
  type?: string
  /** Image preview URL (auto-generated for image `File`s, or provided for remote files). */
  url?: string
  status?: UploadItemStatus
  /** Upload progress percentage from 0 to 100. */
  progress?: number
  error?: string
}

export type UploadRejectionReason =
  | "file-too-large"
  | "file-invalid-type"
  | "too-many-files"

export interface UploadRejection {
  file: File
  reason: UploadRejectionReason
  message: string
}

export interface UploadHandlerHelpers {
  setProgress: (percent: number) => void
  setStatus: (status: UploadItemStatus, error?: string) => void
  signal: AbortSignal
}

export type UploadHandler = (
  item: UploadFileItem,
  helpers: UploadHandlerHelpers
) => Promise<void> | void

export interface UploadTriggerRenderState {
  isDragging: boolean
  disabled: boolean
  fileCount: number
}

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

function formatTemplate(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : ""
  )
}

export function formatUploadFileSize(bytes?: number): string {
  if (bytes === undefined || !Number.isFinite(bytes) || bytes < 0) return ""
  if (bytes < 1024) return `${bytes} B`
  const units = ["KB", "MB", "GB", "TB"]
  let value = bytes / 1024
  let unitIndex = 0
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex += 1
  }
  const formatted = value >= 100 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value.toFixed(2)
  return `${formatted.replace(/\.0+$/, "")} ${units[unitIndex]}`
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept?.trim()) return true
  const tokens = accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
  if (tokens.length === 0) return true

  const fileName = file.name.toLowerCase()
  const mimeType = (file.type || "").toLowerCase()

  return tokens.some((token) => {
    if (token === "*" || token === "*/*") return true
    if (token.startsWith(".")) return fileName.endsWith(token)
    if (token.endsWith("/*")) {
      const prefix = token.slice(0, -1)
      return mimeType.startsWith(prefix)
    }
    return mimeType === token
  })
}

function formatAcceptHint(accept?: string): string {
  if (!accept?.trim()) return ""
  const labels = accept
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith(".")) return part.slice(1).toUpperCase()
      if (part === "image/*") return "Images"
      if (part === "video/*") return "Videos"
      if (part === "audio/*") return "Audio"
      const slashIndex = part.indexOf("/")
      if (slashIndex !== -1) {
        const sub = part.slice(slashIndex + 1)
        if (sub && sub !== "*") return sub.toUpperCase()
      }
      return part.toUpperCase()
    })
  return [...new Set(labels)].slice(0, 5).join(", ")
}

function isImageItem(item: UploadFileItem): boolean {
  if (item.type?.startsWith("image/")) return true
  return /\.(png|jpe?g|gif|webp|avif|svg|heic|heif|bmp)$/i.test(item.name)
}

function getFileTypeIcon(item: UploadFileItem) {
  const mime = item.type?.toLowerCase() ?? ""
  const name = item.name.toLowerCase()

  if (mime.startsWith("image/") || /\.(png|jpe?g|gif|webp|avif|svg|heic|heif)$/.test(name)) {
    return FileImageIcon
  }
  if (mime.startsWith("video/") || /\.(mp4|mov|webm|mkv|avi)$/.test(name)) {
    return FileVideoIcon
  }
  if (mime.startsWith("audio/") || /\.(mp3|wav|m4a|aac|flac|ogg)$/.test(name)) {
    return FileAudioIcon
  }
  if (
    mime.includes("zip") ||
    mime.includes("tar") ||
    mime.includes("compressed") ||
    /\.(zip|tar|gz|rar|7z)$/.test(name)
  ) {
    return FileArchiveIcon
  }
  if (
    /\.(ts|tsx|js|jsx|json|html|css|py|rs|go|java|swift|md|mdx|yaml|yml|toml|sql)$/.test(name)
  ) {
    return FileCodeIcon
  }
  if (
    mime.startsWith("text/") ||
    mime.includes("pdf") ||
    mime.includes("document") ||
    /\.(pdf|doc|docx|txt|rtf|csv|xls|xlsx|ppt|pptx|pages|key|numbers)$/.test(name)
  ) {
    return FileTextIcon
  }
  return FileIcon
}

let uploadIdCounter = 0
function createUploadId() {
  uploadIdCounter += 1
  return `upload-${Date.now()}-${uploadIdCounter}`
}

/* -------------------------------------------------------------------------- */
/*                                  Context                                   */
/* -------------------------------------------------------------------------- */

interface UploadContextValue {
  files: UploadFileItem[]
  isDragging: boolean
  disabled: boolean
  multiple: boolean
  accept?: string
  maxSize?: number
  maxFiles?: number
  glass: boolean
  surface?: "default" | "over-glass"
  disableMotion: boolean
  rejections: UploadRejection[]
  messages: UploadMessages
  hasUploadHandler: boolean
  open: () => void
  addFiles: (incoming: FileList | File[]) => void
  removeFile: (id: string) => void
  retryFile: (id: string) => void
  clearFiles: () => void
  clearRejections: () => void
  setIsDragging: (dragging: boolean) => void
}

const UploadContext = React.createContext<UploadContextValue | null>(null)

function useUpload(): UploadContextValue {
  const ctx = React.useContext(UploadContext)
  if (!ctx) {
    throw new Error("useUpload must be used within an <Upload> component.")
  }
  return ctx
}

/* -------------------------------------------------------------------------- */
/*                                   Upload                                   */
/* -------------------------------------------------------------------------- */

export interface UploadProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Controlled list of files. */
  value?: UploadFileItem[]
  /** Initial list of files for uncontrolled usage. */
  defaultValue?: UploadFileItem[]
  /** Called whenever the file list changes (add, progress, status, remove, clear). */
  onValueChange?: (files: UploadFileItem[]) => void
  /** Called with newly accepted files right after validation. */
  onFilesAdded?: (items: UploadFileItem[], rawFiles: File[]) => void
  /**
   * Optional async upload handler run automatically for each accepted file
   * (and again when the user retries a failed item).
   */
  onUpload?: UploadHandler
  /** Called when an item is removed. */
  onRemove?: (item: UploadFileItem) => void
  /** Called when one or more files fail `accept`, `maxSize`, or `maxFiles` validation. */
  onReject?: (rejections: UploadRejection[]) => void
  /** Standard HTML file accept attribute (e.g. `"image/*,.pdf"`). */
  accept?: string
  /** Allow selecting or dropping multiple files. @default true */
  multiple?: boolean
  /** Maximum number of files allowed in the list. */
  maxFiles?: number
  /** Maximum size per file in bytes. */
  maxSize?: number
  /** Disables file picking, drag-and-drop, and removal. */
  disabled?: boolean
  /** Form field name forwarded to the hidden file input. */
  name?: string
  /** Marks the hidden file input as required. */
  required?: boolean
  /** Mobile camera / media capture attribute forwarded to the hidden input. */
  capture?: React.ComponentProps<"input">["capture"]
  /**
   * Renders the default dropzone and attachment cards with Apple Liquid Glass.
   * Pass `glass={false}` for 100% opaque surfaces. Inherited from parent surface when unset.
   * @default true
   */
  glass?: boolean
  /** Placement context override (`default` or `over-glass`). */
  surface?: "default" | "over-glass"
  /** Disable spring tap/hover motion. */
  disableMotion?: boolean
  /** UI language of this upload; overrides the global `locale`. */
  locale?: LiquidGlassTextProps<UploadMessages>["locale"]
  /**
   * Override built-in localized labels and validation messages; merged over the
   * global `messages.upload`.
   */
  messages?: Partial<UploadMessages>
}

function Upload(props: React.ComponentProps<typeof UploadImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
      disableMotion={props.disableMotion}
    >
      <UploadImpl {...props} />
    </LiquidGlassConfig>
  )
}

function UploadImpl({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  onFilesAdded,
  onUpload,
  onRemove,
  onReject,
  accept,
  multiple = true,
  maxFiles,
  maxSize,
  disabled = false,
  name,
  required,
  capture,
  glass: glassProp,
  surface,
  disableMotion: disableMotionProp,
  locale,
  messages: messagesProp,
  className,
  children,
  ...props
}: UploadProps) {
  // Own prop → global setting → OS "reduce motion"; items read the result
  const disableMotion = useLiquidReducedMotion(disableMotionProp)
  const messages = useLiquidGlassTranslation("upload", UPLOAD_MESSAGES, {
    locale,
    messages: messagesProp,
  })
  const glass = useInheritedGlass(glassProp)

  const [internalFiles, setInternalFiles] = React.useState<UploadFileItem[]>(defaultValue)
  const files = valueProp ?? internalFiles
  const filesRef = React.useRef(files)
  filesRef.current = files

  const [isDragging, setIsDragging] = React.useState(false)
  const [rejections, setRejections] = React.useState<UploadRejection[]>([])

  const inputRef = React.useRef<HTMLInputElement>(null)
  const objectUrlsRef = React.useRef<Map<string, string>>(new Map())
  const controllersRef = React.useRef<Map<string, AbortController>>(new Map())
  const onValueChangeRef = React.useRef(onValueChange)
  onValueChangeRef.current = onValueChange
  const onUploadRef = React.useRef(onUpload)
  onUploadRef.current = onUpload

  const commitFiles = React.useCallback(
    (updater: (prev: UploadFileItem[]) => UploadFileItem[]) => {
      const next = updater(filesRef.current)
      filesRef.current = next
      if (valueProp === undefined) {
        setInternalFiles(next)
      }
      onValueChangeRef.current?.(next)
    },
    [valueProp]
  )

  // Clean up object URLs and in-flight uploads on unmount
  React.useEffect(() => {
    const urls = objectUrlsRef.current
    const controllers = controllersRef.current
    return () => {
      for (const controller of controllers.values()) {
        controller.abort()
      }
      controllers.clear()
      for (const url of urls.values()) {
        URL.revokeObjectURL(url)
      }
      urls.clear()
    }
  }, [])

  const updateItem = React.useCallback(
    (id: string, patch: Partial<UploadFileItem>) => {
      commitFiles((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      )
    },
    [commitFiles]
  )

  const runUpload = React.useCallback(
    (item: UploadFileItem) => {
      const handler = onUploadRef.current
      if (!handler) return

      controllersRef.current.get(item.id)?.abort()
      const controller = new AbortController()
      controllersRef.current.set(item.id, controller)

      updateItem(item.id, { status: "uploading", progress: 0, error: undefined })

      const helpers: UploadHandlerHelpers = {
        signal: controller.signal,
        setProgress: (percent) => {
          if (controller.signal.aborted) return
          const clamped = Math.max(0, Math.min(100, Math.round(percent)))
          updateItem(item.id, { status: "uploading", progress: clamped })
        },
        setStatus: (status, error) => {
          if (controller.signal.aborted) return
          updateItem(item.id, {
            status,
            error,
            progress: status === "done" ? 100 : undefined,
          })
        },
      }

      Promise.resolve(handler(item, helpers))
        .then(() => {
          if (controller.signal.aborted) return
          const latest = filesRef.current.find((entry) => entry.id === item.id)
          if (latest && latest.status !== "error") {
            updateItem(item.id, { status: "done", progress: 100, error: undefined })
          }
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return
          const errorMessage =
            err instanceof Error && err.message ? err.message : messages.failed
          updateItem(item.id, { status: "error", error: errorMessage })
        })
        .finally(() => {
          if (controllersRef.current.get(item.id) === controller) {
            controllersRef.current.delete(item.id)
          }
        })
    },
    [messages.failed, updateItem]
  )

  const addFiles = React.useCallback(
    (incoming: FileList | File[]) => {
      if (disabled) return
      const list = Array.from(incoming)
      if (list.length === 0) return

      const nextRejections: UploadRejection[] = []
      const acceptedRaw: File[] = []
      const effectiveMaxFiles = multiple ? maxFiles : 1
      const currentCount = multiple ? filesRef.current.length : 0

      for (const file of list) {
        if (!matchesAccept(file, accept)) {
          nextRejections.push({
            file,
            reason: "file-invalid-type",
            message: formatTemplate(messages.invalidType, { name: file.name }),
          })
          continue
        }

        if (maxSize !== undefined && file.size > maxSize) {
          nextRejections.push({
            file,
            reason: "file-too-large",
            message: formatTemplate(messages.fileTooLarge, {
              name: file.name,
              size: formatUploadFileSize(maxSize),
            }),
          })
          continue
        }

        if (
          effectiveMaxFiles !== undefined &&
          currentCount + acceptedRaw.length >= effectiveMaxFiles
        ) {
          nextRejections.push({
            file,
            reason: "too-many-files",
            message: formatTemplate(messages.tooManyFiles, {
              count: effectiveMaxFiles,
            }),
          })
          continue
        }

        acceptedRaw.push(file)
      }

      if (nextRejections.length > 0) {
        setRejections(nextRejections)
        onReject?.(nextRejections)
      } else {
        setRejections([])
      }

      if (acceptedRaw.length === 0) return

      // When single-file mode replaces existing items, clean up old URLs/uploads
      if (!multiple) {
        for (const existing of filesRef.current) {
          controllersRef.current.get(existing.id)?.abort()
          controllersRef.current.delete(existing.id)
          const oldUrl = objectUrlsRef.current.get(existing.id)
          if (oldUrl) {
            URL.revokeObjectURL(oldUrl)
            objectUrlsRef.current.delete(existing.id)
          }
        }
      }

      const newItems: UploadFileItem[] = acceptedRaw.map((file) => {
        const id = createUploadId()
        let previewUrl: string | undefined
        if (file.type.startsWith("image/") && typeof URL !== "undefined") {
          previewUrl = URL.createObjectURL(file)
          objectUrlsRef.current.set(id, previewUrl)
        }
        return {
          id,
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          url: previewUrl,
          status: onUploadRef.current ? "uploading" : "done",
          progress: onUploadRef.current ? 0 : undefined,
        }
      })

      commitFiles((prev) => (multiple ? [...prev, ...newItems] : newItems))
      onFilesAdded?.(newItems, acceptedRaw)

      if (onUploadRef.current) {
        for (const item of newItems) {
          runUpload(item)
        }
      }
    },
    [
      accept,
      commitFiles,
      disabled,
      maxFiles,
      maxSize,
      messages.fileTooLarge,
      messages.invalidType,
      messages.tooManyFiles,
      multiple,
      onFilesAdded,
      onReject,
      runUpload,
    ]
  )

  const removeFile = React.useCallback(
    (id: string) => {
      if (disabled) return
      const target = filesRef.current.find((item) => item.id === id)
      controllersRef.current.get(id)?.abort()
      controllersRef.current.delete(id)
      const url = objectUrlsRef.current.get(id)
      if (url) {
        URL.revokeObjectURL(url)
        objectUrlsRef.current.delete(id)
      }
      commitFiles((prev) => prev.filter((item) => item.id !== id))
      if (target) onRemove?.(target)
    },
    [commitFiles, disabled, onRemove]
  )

  const retryFile = React.useCallback(
    (id: string) => {
      if (disabled) return
      const target = filesRef.current.find((item) => item.id === id)
      if (target) runUpload(target)
    },
    [disabled, runUpload]
  )

  const clearFiles = React.useCallback(() => {
    if (disabled) return
    for (const controller of controllersRef.current.values()) {
      controller.abort()
    }
    controllersRef.current.clear()
    for (const url of objectUrlsRef.current.values()) {
      URL.revokeObjectURL(url)
    }
    objectUrlsRef.current.clear()
    setRejections([])
    commitFiles(() => [])
  }, [commitFiles, disabled])

  const clearRejections = React.useCallback(() => setRejections([]), [])

  const open = React.useCallback(() => {
    if (disabled) return
    inputRef.current?.click()
  }, [disabled])

  const contextValue = React.useMemo<UploadContextValue>(
    () => ({
      files,
      isDragging,
      disabled,
      multiple,
      accept,
      maxSize,
      maxFiles,
      glass,
      surface,
      disableMotion,
      rejections,
      messages,
      hasUploadHandler: Boolean(onUpload),
      open,
      addFiles,
      removeFile,
      retryFile,
      clearFiles,
      clearRejections,
      setIsDragging,
    }),
    [
      accept,
      addFiles,
      clearFiles,
      clearRejections,
      disableMotion,
      disabled,
      files,
      glass,
      isDragging,
      maxFiles,
      maxSize,
      messages,
      multiple,
      onUpload,
      open,
      rejections,
      removeFile,
      retryFile,
      surface,
    ]
  )

  return (
    <UploadContext.Provider value={contextValue}>
      <div
        data-slot="upload"
        data-dragging={isDragging ? "true" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn("flex w-full min-w-0 flex-col gap-3", className)}
        {...props}
      >
        <input
          ref={inputRef}
          type="file"
          tabIndex={-1}
          aria-hidden="true"
          name={name}
          required={required}
          accept={accept}
          multiple={multiple}
          capture={capture}
          disabled={disabled}
          className="sr-only"
          onChange={(event) => {
            if (event.target.files?.length) {
              addFiles(event.target.files)
            }
            // Reset so re-selecting the exact same file still fires onChange
            event.target.value = ""
          }}
        />
        {children ?? (
          <>
            <UploadTrigger />
            <UploadError />
            <UploadList />
          </>
        )}
      </div>
    </UploadContext.Provider>
  )
}

/* -------------------------------------------------------------------------- */
/*                               UploadTrigger                                */
/* -------------------------------------------------------------------------- */

const uploadDropzoneInnerVariants = cva(
  [
    "relative z-10 flex w-full min-w-0 items-center transition-[border-color,background-color] duration-200",
    "rounded-[18px] border-[1.5px] border-dashed md:rounded-[14px]",
    "border-black/[0.11] group-hover/upload-trigger:border-black/[0.2] dark:border-white/[0.15] dark:group-hover/upload-trigger:border-white/[0.26]",
    "group-data-[dragging=true]/upload-trigger:border-(--liquid-blue)/75 group-data-[dragging=true]/upload-trigger:bg-(--liquid-blue)/[0.07] dark:group-data-[dragging=true]/upload-trigger:bg-(--liquid-blue)/[0.13]",
  ].join(" "),
  {
    variants: {
      size: {
        default: "flex-col justify-center gap-3 px-6 py-7 text-center md:gap-2.5 md:px-5 md:py-6",
        sm: "flex-col justify-center gap-2 px-4 py-5 text-center md:px-4 md:py-4",
        compact: "flex-row justify-between gap-3.5 px-3.5 py-3 text-start md:gap-3 md:px-3 md:py-2.5",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

export interface UploadTriggerProps
  extends Omit<React.ComponentProps<"div">, "children" | "title">,
    VariantProps<typeof uploadDropzoneInnerVariants> {
  /**
   * Polymorphic custom trigger element (`@base-ui/react/use-render`).
   * Pass any element — e.g. `render={<Button glass>Upload</Button>}` or a
   * custom card/avatar — to replace the default Liquid Glass dropzone chrome
   * completely while keeping click-to-browse and drag-and-drop behavior.
   */
  render?: useRender.ComponentProps<"button">["render"]
  /**
   * Custom content rendered inside the dropzone (or inside `render`).
   * Accepts a ReactNode or a render function receiving `{ isDragging, disabled, fileCount }`.
   */
  children?:
    | React.ReactNode
    | ((state: UploadTriggerRenderState) => React.ReactNode)
  /**
   * Remove the default dropzone glass panel & dashed frame styling so you can
   * style the trigger container from scratch via `className`.
   */
  unstyled?: boolean
  /** Custom primary heading in the default dropzone. */
  title?: React.ReactNode
  /** Custom heading shown while dragging files over the dropzone. */
  draggingTitle?: React.ReactNode
  /** Custom helper text below the heading (auto-generated from `accept`/`maxSize`/`maxFiles` when omitted). */
  description?: React.ReactNode
  /** Custom icon in the hero squircle badge. */
  icon?: React.ReactNode
  /** Custom label for the visual browse pill inside the default dropzone. Pass `null` to hide it. */
  browseLabel?: React.ReactNode | null
  /** Override glass material from parent `<Upload>`. */
  glass?: boolean
  /** Override surface context from parent `<Upload>`. */
  surface?: "default" | "over-glass"
  /** Disable drag-and-drop on this trigger (click-to-browse still works). */
  disableDrop?: boolean
}

function UploadTrigger(props: React.ComponentProps<typeof UploadTriggerImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <UploadTriggerImpl {...props} />
    </LiquidGlassConfig>
  )
}

function UploadTriggerImpl({
  render,
  children,
  unstyled = false,
  size = "default",
  title,
  draggingTitle,
  description,
  icon,
  browseLabel,
  glass: glassProp,
  surface: surfaceProp,
  disableDrop = false,
  className,
  onClick,
  onKeyDown,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  ...props
}: UploadTriggerProps) {
  const ctx = useUpload()
  const isMobile = useIsMobile()
    const dragDepthRef = React.useRef(0)

  const effectiveGlass = glassProp ?? ctx.glass
  const effectiveSurface = surfaceProp ?? ctx.surface
  const { surface, isGlass, opaque } = useGlassPanel(effectiveGlass, effectiveSurface)

  const renderState: UploadTriggerRenderState = {
    isDragging: ctx.isDragging,
    disabled: ctx.disabled,
    fileCount: ctx.files.length,
  }

  const resolvedChildren =
    typeof children === "function" ? children(renderState) : children

  const handleClick: React.MouseEventHandler<HTMLElement> = (event) => {
    onClick?.(event as React.MouseEvent<HTMLDivElement>)
    if (!event.defaultPrevented && !ctx.disabled) {
      ctx.open()
    }
  }

  const handleKeyDown: React.KeyboardEventHandler<HTMLElement> = (event) => {
    onKeyDown?.(event as React.KeyboardEvent<HTMLDivElement>)
    if (event.defaultPrevented || ctx.disabled) return
    if (
      event.target === event.currentTarget &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault()
      ctx.open()
    }
  }

  const handleDragEnter: React.DragEventHandler<HTMLElement> = (event) => {
    onDragEnter?.(event as React.DragEvent<HTMLDivElement>)
    if (disableDrop || ctx.disabled) return
    if (!event.dataTransfer?.types?.includes("Files")) return
    event.preventDefault()
    event.stopPropagation()
    dragDepthRef.current += 1
    ctx.setIsDragging(true)
  }

  const handleDragOver: React.DragEventHandler<HTMLElement> = (event) => {
    onDragOver?.(event as React.DragEvent<HTMLDivElement>)
    if (disableDrop || ctx.disabled) return
    if (!event.dataTransfer?.types?.includes("Files")) return
    event.preventDefault()
    event.stopPropagation()
    event.dataTransfer.dropEffect = "copy"
    if (!ctx.isDragging) ctx.setIsDragging(true)
  }

  const handleDragLeave: React.DragEventHandler<HTMLElement> = (event) => {
    onDragLeave?.(event as React.DragEvent<HTMLDivElement>)
    if (disableDrop || ctx.disabled) return
    event.preventDefault()
    event.stopPropagation()
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
    if (dragDepthRef.current === 0) {
      ctx.setIsDragging(false)
    }
  }

  const handleDrop: React.DragEventHandler<HTMLElement> = (event) => {
    onDrop?.(event as React.DragEvent<HTMLDivElement>)
    if (disableDrop || ctx.disabled) return
    event.preventDefault()
    event.stopPropagation()
    dragDepthRef.current = 0
    ctx.setIsDragging(false)
    if (event.dataTransfer?.files?.length) {
      ctx.addFiles(event.dataTransfer.files)
    }
  }

  // Mode 1: Custom trigger element via polymorphic `render` prop
  if (render) {
    return (
      <UploadCustomTrigger
        render={render}
        renderState={renderState}
        disabled={ctx.disabled}
        isDragging={ctx.isDragging}
        className={className}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        restProps={props}
      >
        {resolvedChildren}
      </UploadCustomTrigger>
    )
  }

  // Mode 2: Unstyled interactive dropzone wrapper
  if (unstyled) {
    return (
      <div
        role="button"
        tabIndex={ctx.disabled ? -1 : 0}
        aria-disabled={ctx.disabled || undefined}
        data-slot="upload-trigger"
        data-dragging={ctx.isDragging ? "true" : undefined}
        data-disabled={ctx.disabled ? "" : undefined}
        className={cn(
          "cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45",
          ctx.disabled && "pointer-events-none cursor-not-allowed opacity-50",
          className
        )}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        {...props}
      >
        {resolvedChildren}
      </div>
    )
  }

  // Auto-generate a clean constraint hint when no custom description is provided
  const autoHintParts: string[] = []
  const acceptHint = formatAcceptHint(ctx.accept)
  if (acceptHint) autoHintParts.push(acceptHint)
  if (ctx.maxSize !== undefined) {
    autoHintParts.push(
      formatTemplate(ctx.messages.maxSizeHint, {
        size: formatUploadFileSize(ctx.maxSize),
      })
    )
  }
  if (ctx.multiple && ctx.maxFiles !== undefined) {
    autoHintParts.push(
      formatTemplate(ctx.messages.maxFilesHint, { count: ctx.maxFiles })
    )
  }
  const resolvedDescription =
    description !== undefined
      ? description
      : autoHintParts.length > 0
        ? autoHintParts.join(" · ")
        : ctx.messages.description

  const resolvedTitle = ctx.isDragging
    ? (draggingTitle ?? ctx.messages.draggingTitle)
    : (title ?? ctx.messages.title)

  const shouldAnimate = !ctx.disableMotion && !ctx.disabled
  const showBrowsePill =
    browseLabel !== null && (size === "default" || size === "compact")

  // Mode 3: Default gorgeous Apple 27 Liquid Glass Dropzone (also supports custom children inside)
  return (
    <motion.div
      role="button"
      tabIndex={ctx.disabled ? -1 : 0}
      aria-disabled={ctx.disabled || undefined}
      data-slot="upload-trigger"
      data-size={size}
      data-glass={isGlass ? "true" : undefined}
      data-surface={surface}
      data-dragging={ctx.isDragging ? "true" : undefined}
      data-disabled={ctx.disabled ? "" : undefined}
      whileTap={
        shouldAnimate
          ? {
              scale: isMobile
                ? LIQUID_PRESS_SCALE.ios
                : LIQUID_PRESS_SCALE.macos,
            }
          : undefined
      }
      transition={isMobile ? LIQUID_SPRINGS.iosPress : LIQUID_SPRINGS.macosPress}
      className={cn(
        "group/upload-trigger relative isolate min-h-0 w-full min-w-0 cursor-pointer overflow-clip outline-none select-none",
        "rounded-[24px] p-2.5 transition-[box-shadow,transform,opacity] duration-200 md:rounded-[20px] md:p-2",
        "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45",
        "data-[dragging=true]:ring-3 data-[dragging=true]:ring-(--liquid-blue)/35",
        isGlass
          ? [
              "bg-transparent",
              "shadow-[0_14px_36px_-10px_var(--liquid-panel-shadow),0_2px_10px_-2px_var(--liquid-panel-shadow-contact),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.88)]",
              "hover:shadow-[0_18px_42px_-10px_var(--liquid-panel-shadow),0_4px_14px_-2px_var(--liquid-panel-shadow-contact),0_0_0_0.5px_rgba(0,0,0,0.11),inset_0_1px_0_rgba(255,255,255,0.95)]",
              "dark:shadow-[0_18px_42px_-10px_rgba(0,0,0,0.56),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]",
              "dark:hover:shadow-[0_22px_48px_-10px_rgba(0,0,0,0.68),0_0_0_0.5px_rgba(255,255,255,0.24),inset_0_1px_0_rgba(255,255,255,0.28)]",
            ]
          : "bg-black/[0.035] shadow-[0_0_0_0.5px_rgba(0,0,0,0.06)] hover:bg-black/[0.05] dark:bg-white/[0.055] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.1)] dark:hover:bg-white/[0.08]",
        ctx.disabled && "pointer-events-none cursor-not-allowed opacity-50",
        className
      )}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      {...liquidOpaqueSurfaceProps(opaque)}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        {isGlass ? (
          <LiquidSurfaceBackdrop
            radius="auto"
            bezel={22}
            size="medium"
          />
        ) : null}
        <OverGlass enabled={isGlass} opaque={opaque}>
          {resolvedChildren !== undefined ? (
            <div className="relative z-10 w-full min-w-0">{resolvedChildren}</div>
          ) : (
            <div className={uploadDropzoneInnerVariants({ size })}>
              {/* Icon squircle */}
              <motion.div
                data-slot="upload-trigger-icon"
                animate={
                  shouldAnimate && ctx.isDragging
                    ? { y: -3, scale: 1.07 }
                    : { y: 0, scale: 1 }
                }
                transition={LIQUID_SPRINGS.morph}
                className={cn(
                  "flex shrink-0 items-center justify-center transition-[background-color,color,box-shadow,transform] duration-200",
                  !ctx.disableMotion && "group-hover/upload-trigger:scale-[1.04]",
                  size === "compact"
                    ? "size-10 rounded-[12px] md:size-9 md:rounded-[10px] [&_svg]:size-5 md:[&_svg]:size-[18px]"
                    : size === "sm"
                      ? "size-11 rounded-[14px] md:size-10 md:rounded-[12px] [&_svg]:size-5"
                      : "size-13 rounded-[16px] md:size-12 md:rounded-[14px] [&_svg]:size-6 md:[&_svg]:size-[22px]",
                  ctx.isDragging
                    ? "bg-(--liquid-blue) text-white shadow-[0_10px_24px_-6px_color-mix(in_srgb,var(--liquid-blue)_65%,transparent),inset_0_1px_0_rgba(255,255,255,0.4)]"
                    : [
                        "bg-(--liquid-blue)/[0.11] text-(--liquid-blue)",
                        "shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_1px_2px_rgba(0,0,0,0.05)]",
                        "group-hover/upload-trigger:bg-(--liquid-blue)/[0.16]",
                        "dark:bg-(--liquid-blue)/[0.2] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_3px_rgba(0,0,0,0.3)]",
                        "dark:group-hover/upload-trigger:bg-(--liquid-blue)/[0.26]",
                      ]
                )}
              >
                {icon ?? <CloudUploadIcon />}
              </motion.div>

              {/* Heading + Description */}
              <div
                className={cn(
                  "flex min-w-0 flex-col gap-1",
                  size === "compact" ? "flex-1 text-start" : "max-w-sm items-center"
                )}
              >
                <span
                  data-slot="upload-trigger-title"
                  className={cn(
                    "font-heading font-semibold tracking-[-0.015em] text-foreground transition-colors",
                    size === "compact"
                      ? "truncate text-[14.5px] leading-snug md:text-[13.5px]"
                      : "text-[16px] leading-snug md:text-[14.5px]",
                    ctx.isDragging && "text-(--liquid-blue)"
                  )}
                >
                  {resolvedTitle}
                </span>
                {resolvedDescription ? (
                  <span
                    data-slot="upload-trigger-description"
                    className={cn(
                      "text-muted-foreground",
                      size === "compact"
                        ? "truncate text-[12.5px] leading-snug md:text-[12px]"
                        : "text-[13.5px] leading-relaxed text-balance md:text-[12.5px]"
                    )}
                  >
                    {resolvedDescription}
                  </span>
                ) : null}
              </div>

              {/* Visual browse pill */}
              {showBrowsePill ? (
                <span
                  data-slot="upload-trigger-pill"
                  className={cn(
                    "inline-flex shrink-0 items-center justify-center rounded-full font-medium transition-[background-color,color,box-shadow] duration-150",
                    size === "compact"
                      ? "h-8 px-3.5 text-[13px] md:h-7 md:px-3 md:text-[12px]"
                      : "mt-0.5 h-9 px-4 text-[14px] md:h-7.5 md:px-3.5 md:text-[12.5px]",
                    ctx.isDragging
                      ? "bg-(--liquid-blue) text-white shadow-[0_4px_12px_-2px_color-mix(in_srgb,var(--liquid-blue)_50%,transparent)]"
                      : [
                          "bg-(--liquid-fill-over-glass) text-foreground",
                          "shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.06)]",
                          "group-hover/upload-trigger:bg-(--liquid-fill-over-glass-pressed)",
                          "dark:shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.12)]",
                        ]
                  )}
                >
                  {browseLabel ?? ctx.messages.browse}
                </span>
              ) : null}
            </div>
          )}
        </OverGlass>
      </LiquidOpaqueSurface>
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 UploadItem                                 */
/* -------------------------------------------------------------------------- */

export interface UploadItemProps {
  item: UploadFileItem
  orientation?: "horizontal" | "vertical"
  size?: "default" | "sm" | "xs"
  className?: string
}

function UploadItem({
  item,
  orientation = "horizontal",
  size = "default",
  className,
}: UploadItemProps) {
  const ctx = useUpload()
  const status: UploadItemStatus = item.status ?? "done"
  const isImage = isImageItem(item) && Boolean(item.url)
  const Icon = getFileTypeIcon(item)

  const sizeText = formatUploadFileSize(item.size)
  const statusText =
    status === "uploading"
      ? item.progress !== undefined
        ? `${ctx.messages.uploading} · ${item.progress}%`
        : ctx.messages.uploading
      : status === "processing"
        ? ctx.messages.processing
        : status === "error"
          ? (item.error ?? ctx.messages.failed)
          : sizeText

  const metaLine =
    status === "uploading" && sizeText
      ? `${sizeText} · ${statusText}`
      : statusText

  return (
    <Attachment
      data-slot="upload-item"
      glass={ctx.glass}
      surface={ctx.surface}
      state={status}
      size={size}
      orientation={orientation}
      className={cn(
        orientation === "horizontal" && "w-full",
        className
      )}
    >
      <AttachmentMedia variant={isImage ? "image" : "icon"}>
        {status === "uploading" || status === "processing" ? (
          isImage ? (
            <>
              <img
                src={item.url}
                alt={item.name}
                className="size-full object-cover"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white">
                <Spinner className="size-4" />
              </span>
            </>
          ) : (
            <Spinner />
          )
        ) : isImage ? (
          <img
            src={item.url}
            alt={item.name}
            className="size-full object-cover"
          />
        ) : (
          <Icon />
        )}
      </AttachmentMedia>

      <AttachmentContent>
        <AttachmentTitle title={item.name}>{item.name}</AttachmentTitle>
        {metaLine ? (
          <AttachmentDescription>{metaLine}</AttachmentDescription>
        ) : null}
        {status === "uploading" && orientation === "horizontal" ? (
          <Progress
            size="sm"
            value={item.progress ?? null}
            className="mt-1.5"
          />
        ) : null}
      </AttachmentContent>

      {!ctx.disabled ? (
        <AttachmentActions>
          {status === "error" && ctx.hasUploadHandler ? (
            <AttachmentAction
              aria-label={`${ctx.messages.retry} ${item.name}`}
              onClick={() => ctx.retryFile(item.id)}
            >
              <RotateCwIcon />
            </AttachmentAction>
          ) : null}
          <AttachmentAction
            aria-label={`${ctx.messages.remove} ${item.name}`}
            onClick={() => ctx.removeFile(item.id)}
          >
            <XIcon />
          </AttachmentAction>
        </AttachmentActions>
      ) : null}
    </Attachment>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 UploadList                                 */
/* -------------------------------------------------------------------------- */

export interface UploadListProps
  extends Omit<React.ComponentProps<"div">, "children"> {
  /**
   * `"list"` renders a vertical stack of full-width attachment rows;
   * `"grid"` renders a horizontal snap-scrollable gallery of vertical thumbnail cards.
   * @default "list"
   */
  layout?: "list" | "grid"
  /** Density forwarded to each `UploadItem`. */
  size?: "default" | "sm" | "xs"
  /** Optional custom item renderer or custom children. */
  children?: React.ReactNode | ((item: UploadFileItem) => React.ReactNode)
}

function UploadList({
  layout = "list",
  size = "default",
  children,
  className,
  ...props
}: UploadListProps) {
  const ctx = useUpload()

  if (ctx.files.length === 0) return null

  const renderItem =
    typeof children === "function"
      ? children
      : (item: UploadFileItem) => (
          <UploadItem
            key={item.id}
            item={item}
            size={size}
            orientation={layout === "grid" ? "vertical" : "horizontal"}
          />
        )

  if (layout === "grid") {
    return (
      <AttachmentGroup
        data-slot="upload-list"
        data-layout="grid"
        className={cn("w-full", className)}
        {...props}
      >
        {typeof children === "function" || children === undefined
          ? ctx.files.map(renderItem)
          : children}
      </AttachmentGroup>
    )
  }

  return (
    <div
      data-slot="upload-list"
      data-layout="list"
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {typeof children === "function" || children === undefined
        ? ctx.files.map(renderItem)
        : children}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                UploadError                                 */
/* -------------------------------------------------------------------------- */

function UploadError({ className, ...props }: React.ComponentProps<"div">) {
  const ctx = useUpload()
  if (ctx.rejections.length === 0) return null

  return (
    <div
      role="alert"
      data-slot="upload-error"
      className={cn(
        "flex items-start gap-2 rounded-[14px] border border-(--liquid-red)/25 bg-(--liquid-red)/[0.08] px-3 py-2 text-[13px] text-(--liquid-red) md:rounded-[11px] md:text-[12px]",
        className
      )}
      {...props}
    >
      <AlertCircleIcon className="mt-0.5 size-4 shrink-0 md:size-3.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {ctx.rejections.map((rejection, index) => (
          <span key={`${rejection.file.name}-${index}`} className="leading-snug">
            {rejection.message}
          </span>
        ))}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        glass={false}
        aria-label={ctx.messages.remove}
        className="shrink-0 rounded-full text-(--liquid-red) hover:bg-(--liquid-red)/12 hover:text-(--liquid-red)"
        onClick={ctx.clearRejections}
      >
        <XIcon />
      </Button>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                UploadClear                                 */
/* -------------------------------------------------------------------------- */

function UploadCustomTrigger({
  render,
  renderState,
  disabled,
  isDragging,
  className,
  onClick,
  onKeyDown,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  restProps,
  children,
}: {
  render: NonNullable<useRender.ComponentProps<"button">["render"]>
  renderState: UploadTriggerRenderState
  disabled: boolean
  isDragging: boolean
  className?: string
  onClick: React.MouseEventHandler<HTMLElement>
  onKeyDown: React.KeyboardEventHandler<HTMLElement>
  onDragEnter: React.DragEventHandler<HTMLElement>
  onDragOver: React.DragEventHandler<HTMLElement>
  onDragLeave: React.DragEventHandler<HTMLElement>
  onDrop: React.DragEventHandler<HTMLElement>
  restProps: Record<string, unknown>
  children?: React.ReactNode
}) {
  return useRender({
    defaultTagName: "button",
    render,
    state: renderState,
    props: mergeProps<"button">(
      {
        "data-slot": "upload-trigger",
        "data-dragging": isDragging ? "true" : undefined,
        "data-disabled": disabled ? "" : undefined,
        disabled,
        "aria-disabled": disabled || undefined,
        className,
        onClick,
        onKeyDown,
        onDragEnter,
        onDragOver,
        onDragLeave,
        onDrop,
        children,
      } as React.ComponentProps<"button">,
      restProps as React.ComponentProps<"button">
    ),
  })
}

function UploadCustomClear({
  render,
  disabled,
  className,
  onClick,
  restProps,
  children,
}: {
  render: NonNullable<useRender.ComponentProps<"button">["render"]>
  disabled: boolean
  className?: string
  onClick: React.MouseEventHandler<HTMLButtonElement>
  restProps: Record<string, unknown>
  children?: React.ReactNode
}) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        type: "button",
        "data-slot": "upload-clear",
        disabled,
        className,
        onClick,
        children,
      } as React.ComponentProps<"button">,
      restProps as React.ComponentProps<"button">
    ),
  })
}

export interface UploadClearProps extends React.ComponentProps<typeof Button> {
  render?: useRender.ComponentProps<"button">["render"]
}

function UploadClear({
  render,
  children,
  className,
  onClick,
  ...props
}: UploadClearProps) {
  const ctx = useUpload()
  if (ctx.files.length === 0) return null

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    // Base UI's Button passes a `BaseUIEvent`; the custom `render` path a plain one
    onClick?.(event as Parameters<NonNullable<typeof onClick>>[0])
    if (!event.defaultPrevented) {
      ctx.clearFiles()
    }
  }

  if (render) {
    return (
      <UploadCustomClear
        render={render}
        disabled={ctx.disabled}
        // A state-function `className` only applies to the built-in Button
        className={typeof className === "string" ? className : undefined}
        onClick={handleClick}
        restProps={props}
      >
        {children ?? ctx.messages.clearAll}
      </UploadCustomClear>
    )
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      data-slot="upload-clear"
      disabled={ctx.disabled}
      className={cn("self-end text-muted-foreground hover:text-(--liquid-red)", className)}
      onClick={handleClick}
      {...props}
    >
      {children ?? (
        <>
          <Trash2Icon />
          {ctx.messages.clearAll}
        </>
      )}
    </Button>
  )
}

export {
  Upload,
  UploadTrigger,
  UploadList,
  UploadItem,
  UploadError,
  UploadClear,
  useUpload,
}
