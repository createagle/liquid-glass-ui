import { Extension } from "@tiptap/core"

export const BLOCK_VERTICAL_ALIGN_VALUES = ["top", "center", "bottom"] as const

export type BlockVerticalAlign = (typeof BLOCK_VERTICAL_ALIGN_VALUES)[number]

export function normalizeBlockVerticalAlign(
  value: unknown,
): BlockVerticalAlign {
  return BLOCK_VERTICAL_ALIGN_VALUES.includes(value as BlockVerticalAlign)
    ? (value as BlockVerticalAlign)
    : "center"
}

/** Adds a persisted vertical alignment attribute to text blocks. */
export const BlockVerticalAlignExtension = Extension.create({
  name: "blockVerticalAlign",

  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          verticalAlign: {
            default: "center",
            parseHTML: (element: HTMLElement) =>
              normalizeBlockVerticalAlign(
                element.getAttribute("data-block-vertical-align"),
              ),
            renderHTML: (attributes) => {
              const value = normalizeBlockVerticalAlign(
                attributes.verticalAlign,
              )
              return value === "center"
                ? {}
                : { "data-block-vertical-align": value }
            },
          },
        },
      },
    ]
  },
})
