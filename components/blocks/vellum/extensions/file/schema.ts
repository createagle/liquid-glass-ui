import { Node } from "@tiptap/core"

export type Attachment = {
  src: string
  name: string
  mimeType: string
  size: number
}

export function safeFileUrl(value: string) {
  return /^(https?:\/\/|blob:|\/(?!\/))/i.test(value) ? value : undefined
}

/** Shared by the editor and server renderer; only durable references are saved. */
export const FileNode = Node.create({
  name: "file",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return Object.fromEntries(
      Object.entries({ src: "", name: "", mimeType: "", size: 0 }).map(
        ([key, value]) => [
          key,
          {
            default: value,
            parseHTML: (element: HTMLElement) =>
              key === "size"
                ? Number(element.getAttribute(`data-file-${key}`)) || 0
                : (element.getAttribute(`data-file-${key}`) ?? value),
            rendered: false,
          },
        ],
      ),
    )
  },
  renderMarkdown: (node) => {
    const name = String(node.attrs?.name || node.attrs?.src || "").replace(
      /[\\[\]]/g,
      (value) => `\\${value}`,
    )
    const src = String(node.attrs?.src ?? "").replace(
      /[\s()<>]/g,
      (value) => `%${value.charCodeAt(0).toString(16)}`,
    )
    return "[" + name + "](" + src + ")"
  },
  parseHTML: () => [{ tag: 'div[data-content-type="file"]' }],
  renderHTML({ node }) {
    const { src, name, mimeType, size } = node.attrs
    return [
      "div",
      {
        "data-content-type": "file",
        "data-file-src": src,
        "data-file-name": name,
        "data-file-mimetype": mimeType,
        "data-file-size": size,
        class: "rounded-xl bg-(--vellum-well) p-3 shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.1)]",
      },
      [
        "a",
        {
          href: safeFileUrl(String(src)) ?? "#",
          target: "_blank",
          rel: "noopener noreferrer",
        },
        [
          "svg",
          {
            xmlns: "http://www.w3.org/2000/svg",
            viewBox: "0 0 24 24",
            width: 18,
            height: 18,
            fill: "none",
            stroke: "currentColor",
            "stroke-width": 2,
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            "aria-hidden": "true",
          },
          [
            "path",
            { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" },
          ],
          ["path", { d: "M14 2v6h6M8 13h8M8 17h6" }],
        ],
        ["span", {}, String(name || src)],
      ],
    ]
  },
})
