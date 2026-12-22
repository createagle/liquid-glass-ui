/**
 * Regenerates the "Language & Text" section at the end of each component doc
 * (`content/docs/components/<name>` or a block's `content/docs/blocks/<name>{,.zh,.zh-TW,.ja,.ko,.es,.fr,.de,.pt,.ru,.it,.ar}.mdx`,
 * after the `i18n:auto` marker comment) from the component's built-in messages table.
 * Run after changing a component's text: `node scripts/sync-i18n-docs.mjs`.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
// file, key, table const, Messages type, roots[, { src, docs }] (blocks keep their text and docs elsewhere)
const items = [
  ["app-bar", "appBar", "APP_BAR_MESSAGES", "AppBarMessages", ["AppBar"], { src: "components/blocks/app-bar/messages.ts", docs: "content/docs/blocks" }],
  ["chapter-split", "chapterSplit", "CHAPTER_SPLIT_MESSAGES", "ChapterSplitMessages", ["ChapterSplit"], { src: "components/blocks/chapter-split/messages.ts", docs: "content/docs/blocks" }],
  ["back-to-top", "backToTop", "BACK_TO_TOP_MESSAGES", "BackToTopMessages", ["BackToTop"]],
  ["breadcrumb", "breadcrumb", "BREADCRUMB_MESSAGES", "BreadcrumbMessages", ["Breadcrumb"]],
  ["calendar", "calendar", "CALENDAR_MESSAGES", "CalendarMessages", ["Calendar"]],
  ["carousel", "carousel", "CAROUSEL_MESSAGES", "CarouselMessages", ["Carousel"]],
  ["code-block", "codeBlock", "CODE_BLOCK_MESSAGES", "CodeBlockMessages", ["CodeBlock"]],
  ["color-picker", "colorPicker", "COLOR_PICKER_MESSAGES", "ColorPickerMessages", ["ColorPicker", "ColorPickerPanel"]],
  ["combobox", "combobox", "COMBOBOX_MESSAGES", "ComboboxMessages", ["Combobox"]],
  ["command", "command", "COMMAND_MESSAGES", "CommandMessages", ["Command", "CommandDialog"]],
  ["context-menu", "contextMenu", "CONTEXT_MENU_MESSAGES", "ContextMenuMessages", ["ContextMenu"]],
  ["dialog", "dialog", "DIALOG_MESSAGES", "DialogMessages", ["Dialog"]],
  ["docs-page", "docsPage", "DOCS_PAGE_MESSAGES", "DocsPageMessages", ["DocsPage"], { src: "components/blocks/docs-page/messages.ts", docs: "content/docs/blocks" }],
  ["drawer", "drawer", "DRAWER_MESSAGES", "DrawerMessages", ["Drawer"]],
  ["dropdown-menu", "dropdownMenu", "DROPDOWN_MENU_MESSAGES", "DropdownMenuMessages", ["DropdownMenu"]],
  ["ellipsis", "ellipsis", "ELLIPSIS_MESSAGES", "EllipsisMessages", ["Ellipsis"]],
  ["icon-picker", "iconPicker", "ICON_PICKER_MESSAGES", "IconPickerMessages", ["IconPicker", "IconPickerPanel"]],
  ["message-scroller", "messageScroller", "MESSAGE_SCROLLER_MESSAGES", "MessageScrollerMessages", ["MessageScroller"]],
  ["navigation-menu", "navigationMenu", "NAVIGATION_MENU_MESSAGES", "NavigationMenuMessages", ["NavigationMenu"]],
  ["pagination", "pagination", "PAGINATION_MESSAGES", "PaginationMessages", ["Pagination"]],
  ["questionnaire", "questionnaire", "QUESTIONNAIRE_MESSAGES", "QuestionnaireMessages", ["Questionnaire"]],
  ["select", "select", "SELECT_MESSAGES", "SelectMessages", ["Select"]],
  ["sheet", "sheet", "SHEET_MESSAGES", "SheetMessages", ["Sheet"]],
  ["sidebar", "sidebar", "SIDEBAR_MESSAGES", "SidebarMessages", ["SidebarProvider"]],
  ["spinner", "spinner", "SPINNER_MESSAGES", "SpinnerMessages", ["Spinner"]],
  ["table", "table", "TABLE_MESSAGES", "TableMessages", ["Table"]],
  ["toast", "toast", "TOAST_MESSAGES", "ToastMessages", ["Toaster"]],
  ["tree", "tree", "TREE_MESSAGES", "TreeMessages", ["Tree", "TreeSelect"]],
  ["upload", "upload", "UPLOAD_MESSAGES", "UploadMessages", ["Upload"]],
]
function readTable(file, name, source = "components/ui/" + file + ".tsx") {
  const src = fs.readFileSync(path.join(ROOT, source), "utf8")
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
  "": { loc: "en", sep: ", ", h: "Language & Text", intro: (roots, key) =>
    `${roots} accept${roots.includes(",") ? "" : "s"} \`locale\` and \`messages\`, which apply to all of its parts and the overlays it opens and win over the global \`<LiquidGlassProvider locale messages>\`. To override the text globally, put it under \`messages.${key}\` on the provider. See [Internationalization](/docs/i18n).`,
    cols: ["Key", "Built-in text (English)"], extra: ["| Prop | Type | Description |", "| `locale` | `LiquidGlassLocaleInput` | UI language of this component (any BCP 47 tag; unsupported ones fall back to English) |", "| `messages` | `Partial<M>` | Text overrides, merged over the built-in text and the global `messages.KEY` |"] },
  ".zh": { loc: "zh-CN", sep: "、", h: "语言与文案", intro: (roots, key) =>
    `${roots} 支持 \`locale\` 与 \`messages\`，作用于其全部子部件及打开的浮层，优先级高于全局 \`<LiquidGlassProvider locale messages>\`。全局覆盖文案时写在 Provider 的 \`messages.${key}\` 下。详见 [多语言](/zh/docs/i18n)。`,
    cols: ["键", "内置文案（简体中文）"], extra: ["| 属性 | 类型 | 说明 |", "| `locale` | `LiquidGlassLocaleInput` | 该组件的界面语言（任意 BCP 47 标签，未内置的语言回退英文） |", "| `messages` | `Partial<M>` | 覆盖文案，深合并在内置文案与全局 `messages.KEY` 之上 |"] },
  ".zh-TW": { loc: "zh-TW", sep: "、", h: "語言與文案", intro: (roots, key) =>
    `${roots} 支援 \`locale\` 與 \`messages\`，作用於其全部子部件及開啟的浮層，優先權高於全域 \`<LiquidGlassProvider locale messages>\`。全域覆蓋文案時寫在 Provider 的 \`messages.${key}\` 下。詳見 [多語言](/zh-TW/docs/i18n)。`,
    cols: ["鍵", "內建文案（繁體中文）"], extra: ["| 屬性 | 型別 | 說明 |", "| `locale` | `LiquidGlassLocaleInput` | 該元件的介面語言（任意 BCP 47 標籤，未內建的語言回退英文） |", "| `messages` | `Partial<M>` | 覆蓋文案，深合併在內建文案與全域 `messages.KEY` 之上 |"] },
  ".ja": { loc: "ja", sep: "・", h: "言語とテキスト", intro: (roots, key) =>
    `${roots} は \`locale\` と \`messages\` を受け取り、すべてのパーツと開いたオーバーレイに適用されます。グローバルの \`<LiquidGlassProvider locale messages>\` より優先されます。全体でテキストを上書きする場合は Provider の \`messages.${key}\` に指定します。詳しくは [多言語対応](/ja/docs/i18n) を参照してください。`,
    cols: ["キー", "組み込みテキスト（日本語）"], extra: ["| プロパティ | 型 | 説明 |", "| `locale` | `LiquidGlassLocaleInput` | このコンポーネントの表示言語（任意の BCP 47 タグ。未対応の言語は英語にフォールバック） |", "| `messages` | `Partial<M>` | テキストの上書き。組み込みテキストとグローバルの `messages.KEY` の上にマージ |"] },
  ".ko": { loc: "ko", sep: ", ", h: "언어와 텍스트", intro: (roots, key) =>
    `${roots}는 \`locale\`과 \`messages\`를 받으며, 모든 하위 파트와 여는 오버레이에 적용되고 전역 \`<LiquidGlassProvider locale messages>\`보다 우선합니다. 전역으로 텍스트를 덮어쓰려면 Provider의 \`messages.${key}\`에 지정하세요. 자세한 내용은 [다국어](/ko/docs/i18n)를 참고하세요.`,
    cols: ["키", "기본 텍스트 (한국어)"], extra: ["| 속성 | 타입 | 설명 |", "| `locale` | `LiquidGlassLocaleInput` | 이 컴포넌트의 UI 언어 (모든 BCP 47 태그, 미지원 언어는 영어로 대체) |", "| `messages` | `Partial<M>` | 텍스트 재정의, 기본 텍스트와 전역 `messages.KEY` 위에 병합 |"] },
  ".es": { loc: "es", sep: ", ", h: "Idioma y textos", intro: (roots, key) =>
    `${roots} acepta \`locale\` y \`messages\`, que se aplican a todas sus partes y superposiciones y tienen prioridad sobre \`<LiquidGlassProvider locale messages>\`. Para sobrescribir los textos globalmente, usa \`messages.${key}\` en el provider. Consulta [Internacionalización](/es/docs/i18n).`,
    cols: ["Clave", "Texto integrado (Español)"], extra: ["| Prop | Tipo | Descripción |", "| `locale` | `LiquidGlassLocaleInput` | Idioma de la interfaz de este componente (cualquier etiqueta BCP 47; las no compatibles recurren al inglés) |", "| `messages` | `Partial<M>` | Textos personalizados combinados sobre los integrados y el `messages.KEY` global |"] },
  ".fr": { loc: "fr", sep: ", ", h: "Langue et textes", intro: (roots, key) =>
    `${roots} accepte \`locale\` et \`messages\`, appliqués à toutes ses sous-parties et fenêtres ouvertes, avec priorité sur \`<LiquidGlassProvider locale messages>\`. Pour remplacer les textes globalement, définissez \`messages.${key}\` sur le provider. Voir [Internationalisation](/fr/docs/i18n).`,
    cols: ["Clé", "Texte intégré (Français)"], extra: ["| Prop | Type | Description |", "| `locale` | `LiquidGlassLocaleInput` | Langue d’interface de ce composant (toute balise BCP 47 ; repli en anglais si non prise en charge) |", "| `messages` | `Partial<M>` | Surcharges de texte fusionnées sur les textes intégrés et le `messages.KEY` global |"] },
  ".de": { loc: "de", sep: ", ", h: "Sprache & Texte", intro: (roots, key) =>
    `${roots} akzeptiert \`locale\` und \`messages\`, die für alle Teilkomponenten und geöffneten Overlays gelten und das globale \`<LiquidGlassProvider locale messages>\` überschreiben. Für globale Anpassungen nutze \`messages.${key}\` am Provider. Siehe [Internationalisierung](/de/docs/i18n).`,
    cols: ["Schlüssel", "Integrierter Text (Deutsch)"], extra: ["| Prop | Typ | Beschreibung |", "| `locale` | `LiquidGlassLocaleInput` | UI-Sprache dieser Komponente (beliebiges BCP-47-Tag; nicht unterstützte fallen auf Englisch zurück) |", "| `messages` | `Partial<M>` | Text-Überschreibungen, zusammengeführt mit den Standardtexten und globalem `messages.KEY` |"] },
  ".pt": { loc: "pt", sep: ", ", h: "Idioma e textos", intro: (roots, key) =>
    `${roots} aceita \`locale\` e \`messages\`, aplicados a todas as suas partes e sobreposições, com prioridade sobre \`<LiquidGlassProvider locale messages>\`. Para substituir textos globalmente, defina \`messages.${key}\` no provider. Veja [Internacionalização](/pt/docs/i18n).`,
    cols: ["Chave", "Texto integrado (Português)"], extra: ["| Prop | Tipo | Descrição |", "| `locale` | `LiquidGlassLocaleInput` | Idioma da interface deste componente (qualquer tag BCP 47; idiomas não suportados usam inglês) |", "| `messages` | `Partial<M>` | Substituições de texto mescladas sobre os textos integrados e o `messages.KEY` global |"] },
  ".ru": { loc: "ru", sep: ", ", h: "Язык и тексты", intro: (roots, key) =>
    `${roots} принимает \`locale\` и \`messages\`, которые применяются ко всем частям и всплывающим слоям и имеют приоритет над глобальным \`<LiquidGlassProvider locale messages>\`. Для глобального переопределения укажите \`messages.${key}\` в провайдере. См. [Интернационализация](/ru/docs/i18n).`,
    cols: ["Ключ", "Встроенный текст (Русский)"], extra: ["| Свойство | Тип | Описание |", "| `locale` | `LiquidGlassLocaleInput` | Язык интерфейса компонента (любой тег BCP 47; неподдерживаемые откатываются на английский) |", "| `messages` | `Partial<M>` | Переопределения текстов поверх встроенных и глобального `messages.KEY` |"] },
  ".it": { loc: "it", sep: ", ", h: "Lingua e testi", intro: (roots, key) =>
    `${roots} accetta \`locale\` e \`messages\`, applicati a tutte le parti e agli overlay aperti, con priorità rispetto a \`<LiquidGlassProvider locale messages>\`. Per sovrascrivere i testi globalmente usa \`messages.${key}\` sul provider. Vedi [Internazionalizzazione](/it/docs/i18n).`,
    cols: ["Chiave", "Testo integrato (Italiano)"], extra: ["| Prop | Tipo | Descrizione |", "| `locale` | `LiquidGlassLocaleInput` | Lingua dell’interfaccia di questo componente (qualsiasi tag BCP 47; fallback in inglese se non supportata) |", "| `messages` | `Partial<M>` | Sovrascritture di testo unite ai testi integrati e al `messages.KEY` globale |"] },
  ".ar": { loc: "ar", sep: "، ", h: "اللغة والنصوص", intro: (roots, key) =>
    `يدعم ${roots} الخاصيتين \`locale\` و\`messages\`، وتنطبقان على جميع أجزائه والنوافذ المنبثقة التي يفتحها بأولوية أعلى من \`<LiquidGlassProvider locale messages>\` العام. لتخصيص النصوص عالميًا استخدم \`messages.${key}\` في المزوّد. راجع [تعدد اللغات](/ar/docs/i18n).`,
    cols: ["المفتاح", "النص المدمج (العربية)"], extra: ["| الخاصية | النوع | الوصف |", "| `locale` | `LiquidGlassLocaleInput` | لغة واجهة هذا المكوّن (أي وسم BCP 47؛ اللغات غير المدعومة تعود للإنجليزية) |", "| `messages` | `Partial<M>` | تجاوزات النصوص المدمجة فوق النصوص الافتراضية و\`messages.KEY\` العام |"] },
}
/** Table-cell text for MDX: `{…}` would run as JS and `<` open JSX. */
function escapeMdx(text) {
  return text.replace(/\|/g, "\\|").replace(/[{}<>]/g, (c) => "\\" + c)
}

function inlineCode(text) {
  const escaped = text.replace(/\|/g, "\\|")
  if (!escaped.includes("`")) return "`" + escaped + "`"
  return "`` " + escaped + " ``"
}

const MARK = "{/* i18n:auto */}"
for (const [file, key, table, M, roots, where = {}] of items) {
  const data = readTable(file, table, where.src)
  for (const [suffix, L] of Object.entries(LANGS)) {
    const p = path.join(ROOT, where.docs ?? "content/docs/components", file + suffix + ".mdx")
    if (!fs.existsSync(p)) continue
    let doc = fs.readFileSync(p, "utf8")
    const i = doc.indexOf(MARK)
    if (i >= 0) doc = doc.slice(0, i).trimEnd() + "\n"
    const rootsText = roots.map((r) => "`" + r + "`").join(L.sep)
    const rows = Object.entries(data[L.loc]).map(([k, v]) => `| \`${k}\` | ${v.startsWith('"') ? escapeMdx(JSON.parse(v)) : inlineCode(v)} |`)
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
