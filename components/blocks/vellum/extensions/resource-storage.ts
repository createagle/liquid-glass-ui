import { Extension } from "@tiptap/core"

import type { ResourceMode } from "../resources"
import type { FileStorageAdapter } from "../storage"

export interface ResourceStorageOptions {
  getAdapter: () => FileStorageAdapter | null | undefined
  /** 新建图片 / 图表节点的默认存储方式（有适配器时生效）。 */
  getMode: () => ResourceMode | undefined
}

/** 不改 schema，只把存储设置挂在编辑器上，供节点视图、工具栏与块菜单通过 getResourceSettings 读取。 */
export const ResourceStorage = Extension.create<ResourceStorageOptions>({
  name: "resourceStorage",
  addOptions() {
    return { getAdapter: () => null, getMode: () => undefined }
  },
})
