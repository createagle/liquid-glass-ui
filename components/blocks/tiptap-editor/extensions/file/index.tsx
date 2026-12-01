"use client"

import * as React from "react"
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react"
import { FileText, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { FileStorageAdapter } from "../../storage"
import type { TiptapEditorMessages } from "../../i18n"
import {
  BLOCK_NODE_EDIT_EVENT,
  useBlockNodeEvent,
} from "../../blocks/block-node-events"
import { FileNode, type Attachment } from "./schema"
import { FilePreviewDialog } from "./file-preview-dialog"
import { FileInputDialog } from "./file-input-dialog"

type Options = {
  getAdapter: () => FileStorageAdapter | null | undefined
  getMessages: () => TiptapEditorMessages
}
function FileView({
  node,
  extension,
  editor,
  updateAttributes,
}: NodeViewProps) {
  const options = extension.options as Options
  const m = options.getMessages()
  const [preview, setPreview] = React.useState(false)
  const [edit, setEdit] = React.useState(false)
  const file = node.attrs as Attachment
  const wrapperRef = React.useRef<HTMLDivElement>(null)
  useBlockNodeEvent(wrapperRef, BLOCK_NODE_EDIT_EVENT, () => setEdit(true))
  return (
    <NodeViewWrapper ref={wrapperRef} contentEditable={false}>
      <div className="flex items-center gap-2 rounded-xl bg-(--tiptap-well) p-3 text-foreground shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.1)]">
        <Button
          variant="ghost"
          className="h-auto min-w-0 flex-1 justify-start rounded-lg text-foreground"
          onClick={() => setPreview(true)}
        >
          <FileText />
          <span className="truncate">{file.name || m.file}</span>
        </Button>
        {editor.isEditable && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label={m.update}
            onClick={() => setEdit(true)}
          >
            <Pencil />
          </Button>
        )}
      </div>
      <FilePreviewDialog
        file={preview ? file : null}
        adapter={options.getAdapter()}
        messages={m}
        onClose={() => setPreview(false)}
      />
      <FileInputDialog
        isOpen={edit}
        onOpenChange={setEdit}
        initialValue={file}
        adapter={options.getAdapter()}
        messages={m}
        onSubmit={(value) => {
          updateAttributes(value)
          setEdit(false)
        }}
      />
    </NodeViewWrapper>
  )
}
export const StorageFile = FileNode.extend<Options>({
  addOptions() {
    return {
      getAdapter: () => null,
      getMessages: () => {
        throw new Error("File messages required")
      },
    }
  },
  addNodeView() {
    return ReactNodeViewRenderer(FileView)
  },
})
