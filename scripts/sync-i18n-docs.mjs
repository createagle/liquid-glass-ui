/**
 * Regenerates the "Language & Text" section at the end of each component doc
 * (`content/docs/components/<name>{,.zh,.ja,.ko}.mdx`, after the
 * `i18n:auto` marker comment) from the component's built-in messages table.
 * Run after changing a component's text: `node scripts/sync-i18n-docs.mjs`.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
// file, key, table const, Messages type, roots
const items = [
  ["breadcrumb", "breadcrumb", "BREADCRUMB_MESSAGES", "BreadcrumbMessages", ["Breadcrumb"]],
  ["carousel", "carousel", "CAROUSEL_MESSAGES", "CarouselMessages", ["Carousel"]],
  ["code-block", "codeBlock", "CODE_BLOCK_MESSAGES", "CodeBlockMessages", ["CodeBlock"]],
  ["color-picker", "colorPicker", "COLOR_PICKER_MESSAGES", "ColorPickerMessages", ["ColorPicker", "ColorPickerPanel"]],
  ["combobox", "combobox", "COMBOBOX_MESSAGES", "ComboboxMessages", ["Combobox"]],
  ["command", "command", "COMMAND_MESSAGES", "CommandMessages", ["Command", "CommandDialog"]],
  ["context-menu", "contextMenu", "CONTEXT_MENU_MESSAGES", "ContextMenuMessages", ["ContextMenu"]],
  ["dialog", "dialog", "DIALOG_MESSAGES", "DialogMessages", ["Dialog"]],
  ["dropdown-menu", "dropdownMenu", "DROPDOWN_MENU_MESSAGES", "DropdownMenuMessages", ["DropdownMenu"]],
  ["icon-picker", "iconPicker", "ICON_PICKER_MESSAGES", "IconPickerMessages", ["IconPicker", "IconPickerPanel"]],
  ["message-scroller", "messageScroller", "MESSAGE_SCROLLER_MESSAGES", "MessageScrollerMessages", ["MessageScroller"]],
  ["navigation-menu", "navigationMenu", "NAVIGATION_MENU_MESSAGES", "NavigationMenuMessages", ["NavigationMenu"]],
  ["pagination", "pagination", "PAGINATION_MESSAGES", "PaginationMessages", ["Pagination"]],
  ["questionnaire", "questionnaire", "QUESTIONNAIRE_MESSAGES", "QuestionnaireMessages", ["Questionnaire"]],
  ["select", "select", "SELECT_MESSAGES", "SelectMessages", ["Select"]],
  ["sheet", "sheet", "SHEET_MESSAGES", "SheetMessages", ["Sheet"]],
  ["sidebar", "sidebar", "SIDEBAR_MESSAGES", "SidebarMessages", ["SidebarProvider"]],
  ["spinner", "spinner", "SPINNER_MESSAGES", "SpinnerMessages", ["Spinner"]],
  ["toast", "toast", "TOAST_MESSAGES", "ToastMessages", ["Toaster"]],
  ["tree", "tree", "TREE_MESSAGES", "TreeMessages", ["Tree", "TreeSelect"]],
  ["upload", "upload", "UPLOAD_MESSAGES", "UploadMessages", ["Upload"]],
]
function readTable(file, name) {
  const src = fs.readFileSync(path.join(ROOT, "components/ui", file + ".tsx"), "utf8")
  const at = src.indexOf("const " + name)
  if (at < 0) throw new Error(file + " " + name)
  const eq = src.indexOf("= {", at)
  let depth = 0, i = eq + 2, inStr = null
  for (; i < src.length; i++) {
    const c = src[i]
    if (inStr) { if (c === "\\") { i++; continue } if (c === inStr) inStr = null; continue }
    if (c === '"' || c === "'" || c === "`") { inStr = c; continue }
    if (c === "{") depth++
    else if (c === "}") { depth--; if (depth === 0) break }
  }
  const literal = src.slice(eq + 2, i + 1)
  const obj = new Function("return (" + literal + ")")()
  const out = {}
  for (const [lk, msgs] of Object.entries(obj)) {
    out[lk] = {}
    for (const [k, v] of Object.entries(msgs))
      out[lk][k] = typeof v === "string" ? JSON.stringify(v) : String(v).replace(/\s+/g, " ")
  }
  return out
}
const LANGS = {
  "": { loc: "en", h: "Language & Text", intro: (roots, key, M) =>
    `${roots} accept${roots.includes(",") ? "" : "s"} \`locale\` and \`messages\`, which apply to all of its parts and the overlays it opens and win over the global \`<LiquidGlassProvider locale messages>\`. To override the text globally, put it under \`messages.${key}\` on the provider. See [Liquid Glass → Global settings](/docs/liquid-glass#global-settings--per-component-overrides).`,
    cols: ["Key", "Built-in text (English)"], extra: ["| Prop | Type | Description |", "| `locale` | `LiquidGlassLocaleInput` | UI language of this component (any BCP 47 tag; unsupported ones fall back to English) |", "| `messages` | `Partial<M>` | Text overrides, merged over the built-in text and the global `messages.KEY` |"] },
  ".zh": { loc: "zh-CN", h: "语言与文案", intro: (roots, key) =>
    `${roots} 支持 \`locale\` 与 \`messages\`，作用于其全部子部件及打开的浮层，优先级高于全局 \`<LiquidGlassProvider locale messages>\`。全局覆盖文案时写在 Provider 的 \`messages.${key}\` 下。详见 [Liquid Glass → 全局设置与组件覆盖](/zh/docs/liquid-glass#全局设置与组件覆盖)。`,
    cols: ["键", "内置文案（简体中文）"], extra: ["| 属性 | 类型 | 说明 |", "| `locale` | `LiquidGlassLocaleInput` | 该组件的界面语言（任意 BCP 47 标签，未内置的语言回退英文） |", "| `messages` | `Partial<M>` | 覆盖文案，深合并在内置文案与全局 `messages.KEY` 之上 |"] },
  ".ja": { loc: "ja", h: "言語とテキスト", intro: (roots, key) =>
    `${roots} は \`locale\` と \`messages\` を受け取り、すべてのパーツと開いたオーバーレイに適用されます。グローバルの \`<LiquidGlassProvider locale messages>\` より優先されます。全体でテキストを上書きする場合は Provider の \`messages.${key}\` に指定します。詳しくは [Liquid Glass → グローバル設定とコンポーネント単位の上書き](/ja/docs/liquid-glass#グローバル設定とコンポーネント単位の上書き) を参照してください。`,
    cols: ["キー", "組み込みテキスト（日本語）"], extra: ["| プロパティ | 型 | 説明 |", "| `locale` | `LiquidGlassLocaleInput` | このコンポーネントの表示言語（任意の BCP 47 タグ。未対応の言語は英語にフォールバック） |", "| `messages` | `Partial<M>` | テキストの上書き。組み込みテキストとグローバルの `messages.KEY` の上にマージ |"] },
  ".ko": { loc: "ko", h: "언어와 텍스트", intro: (roots, key) =>
    `${roots}는 \`locale\`과 \`messages\`를 받으며, 모든 하위 파트와 여는 오버레이에 적용되고 전역 \`<LiquidGlassProvider locale messages>\`보다 우선합니다. 전역으로 텍스트를 덮어쓰려면 Provider의 \`messages.${key}\`에 지정하세요. 자세한 내용은 [Liquid Glass → 전역 설정과 컴포넌트별 재정의](/ko/docs/liquid-glass#전역-설정과-컴포넌트별-재정의)를 참고하세요.`,
    cols: ["키", "기본 텍스트 (한국어)"], extra: ["| 속성 | 타입 | 설명 |", "| `locale` | `LiquidGlassLocaleInput` | 이 컴포넌트의 UI 언어 (모든 BCP 47 태그, 미지원 언어는 영어로 대체) |", "| `messages` | `Partial<M>` | 텍스트 재정의, 기본 텍스트와 전역 `messages.KEY` 위에 병합 |"] },
}
/** Table-cell text for MDX: `{…}` would run as JS and `<` open JSX. */
function escapeMdx(text) {
  return text.replace(/\|/g, "\\|").replace(/[{}<>]/g, (c) => "\\" + c)
}

const MARK = "{/* i18n:auto */}"
for (const [file, key, table, M, roots] of items) {
  const data = readTable(file, table)
  for (const [suffix, L] of Object.entries(LANGS)) {
    const p = path.join(ROOT, "content/docs/components", file + suffix + ".mdx")
    let doc = fs.readFileSync(p, "utf8")
    const i = doc.indexOf(MARK)
    if (i >= 0) doc = doc.slice(0, i).trimEnd() + "\n"
    const rootsText = roots.map((r) => "`" + r + "`").join(suffix === "" ? ", " : suffix === ".zh" ? "、" : suffix === ".ja" ? "・" : ", ")
    const rows = Object.entries(data[L.loc]).map(([k, v]) => `| \`${k}\` | ${v.startsWith('"') ? escapeMdx(JSON.parse(v)) : "`" + v.replace(/\|/g, "\\|") + "`"} |`)
    const propRows = L.extra.map((r) => r.replace("Partial<M>", `Partial<${M}>`).replace("messages.KEY", `messages.${key}`))
    const section = [
      MARK, "", `## ${L.h}`, "", L.intro(rootsText, key, M), "",
      propRows[0], "| :--- | :--- | :--- |", propRows[1], propRows[2], "",
      `| ${L.cols[0]} | ${L.cols[1]} |`, "| :--- | :--- |", ...rows, "",
    ].join("\n")
    fs.writeFileSync(p, doc.trimEnd() + "\n\n" + section)
  }
}
console.log("done", items.length)
