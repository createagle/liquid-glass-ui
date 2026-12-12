"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { CheckIcon, CopyIcon, WrapTextIcon } from "lucide-react"
import type {
  BundledLanguage,
  BundledTheme,
  Highlighter,
  ThemedToken,
  ThemeRegistration,
} from "shiki"

import { Button } from "@/components/ui/button"
import {
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"

export interface CodeBlockMessages {
  copy: string
  copied: string
  enableWrap: string
  disableWrap: string
}

const CODE_BLOCK_MESSAGES: Record<LiquidGlassLocale, CodeBlockMessages> = {
  en: { copy: "Copy", copied: "Copied", enableWrap: "Enable word wrap", disableWrap: "Disable word wrap" },
  "zh-CN": { copy: "复制代码", copied: "已复制", enableWrap: "自动换行", disableWrap: "关闭自动换行" },
  "zh-TW": { copy: "複製程式碼", copied: "已複製", enableWrap: "自動換行", disableWrap: "關閉自動換行" },
  ja: { copy: "コードをコピー", copied: "コピーしました", enableWrap: "折り返しを有効化", disableWrap: "折り返しを無効化" },
  ko: { copy: "코드 복사", copied: "복사됨", enableWrap: "자동 줄 바꿈 켜기", disableWrap: "자동 줄 바꿈 끄기" },
  es: { copy: "Copiar", copied: "Copiado", enableWrap: "Activar ajuste de línea", disableWrap: "Desactivar ajuste de línea" },
  fr: { copy: "Copier", copied: "Copié", enableWrap: "Activer le retour à la ligne", disableWrap: "Désactiver le retour à la ligne" },
  de: { copy: "Kopieren", copied: "Kopiert", enableWrap: "Zeilenumbruch aktivieren", disableWrap: "Zeilenumbruch deaktivieren" },
  pt: { copy: "Copiar", copied: "Copiado", enableWrap: "Ativar quebra de linha", disableWrap: "Desativar quebra de linha" },
  ru: { copy: "Копировать", copied: "Скопировано", enableWrap: "Включить перенос строк", disableWrap: "Выключить перенос строк" },
  it: { copy: "Copia", copied: "Copiato", enableWrap: "Attiva a capo automatico", disableWrap: "Disattiva a capo automatico" },
  ar: { copy: "نسخ", copied: "تم النسخ", enableWrap: "تفعيل التفاف النص", disableWrap: "تعطيل التفاف النص" },
}
import {
  liquidPanelGlassClassName,
  LiquidSurfaceBackdrop,
  OverGlass,
  liquidOpaqueSurfaceProps,
  LiquidOpaqueSurface,
  useGlassPanel,
} from "@/components/ui/liquid-surface"

/* -------------------------------------------------------------------------- */
/* Syntax highlighting (shiki, Xcode themes)                                  */
/* -------------------------------------------------------------------------- */

// Xcode 27 "Default (Light)" / "Default (Dark)" source editor colors. Plain
// text matches `fg`, which the renderer leaves unstyled so it inherits the
// block's foreground color.
const XCODE_LIGHT_FG = "#1D1D1F"
const XCODE_DARK_FG = "#DFDFE0"

function xcodeTheme(
  name: string,
  type: "light" | "dark",
  fg: string,
  c: {
    comment: string
    keyword: string
    string: string
    number: string
    declaration: string
    call: string
    type: string
    otherType: string
    tag: string
    attribute: string
  }
): ThemeRegistration {
  return {
    name,
    type,
    fg,
    bg: "transparent",
    settings: [
      { settings: { foreground: fg } },
      {
        scope: ["comment", "punctuation.definition.comment"],
        settings: { foreground: c.comment },
      },
      {
        scope: [
          "keyword",
          "storage",
          "storage.type",
          "storage.modifier",
          "constant.language",
          "variable.language",
          "keyword.operator.new",
          "keyword.operator.expression",
        ],
        settings: { foreground: c.keyword, fontStyle: "bold" },
      },
      {
        scope: ["keyword.operator", "punctuation"],
        settings: { foreground: fg },
      },
      {
        scope: ["string", "string.template", "string.regexp", "constant.character"],
        settings: { foreground: c.string },
      },
      {
        // Bare shell arguments read as plain text, like Xcode
        scope: ["string.unquoted"],
        settings: { foreground: fg },
      },
      {
        scope: ["constant.numeric", "constant.other.color"],
        settings: { foreground: c.number },
      },
      {
        scope: ["entity.name.function", "meta.definition.function entity.name.function"],
        settings: { foreground: c.declaration },
      },
      {
        scope: [
          "meta.function-call entity.name.function",
          "support.function",
          "variable.other.property",
          "support.variable.property",
          "meta.object-literal.key",
        ],
        settings: { foreground: c.call },
      },
      {
        scope: ["entity.name.type", "entity.name.class", "entity.other.inherited-class"],
        settings: { foreground: c.type },
      },
      {
        scope: ["support.type", "support.class", "entity.name.type.module"],
        settings: { foreground: c.otherType },
      },
      {
        scope: ["entity.name.tag", "support.class.component"],
        settings: { foreground: c.tag },
      },
      {
        scope: ["entity.other.attribute-name"],
        settings: { foreground: c.attribute },
      },
    ],
  }
}

const XCODE_LIGHT = xcodeTheme("liquid-xcode-light", "light", XCODE_LIGHT_FG, {
  comment: "#5D6C79",
  keyword: "#9B2393",
  string: "#C41A16",
  number: "#1C00CF",
  declaration: "#0F68A0",
  call: "#326D74",
  type: "#0B4F79",
  otherType: "#3900A0",
  tag: "#0F68A0",
  attribute: "#815F03",
})

const XCODE_DARK = xcodeTheme("liquid-xcode-dark", "dark", XCODE_DARK_FG, {
  comment: "#7F8C98",
  keyword: "#FF7AB2",
  string: "#FF8170",
  number: "#D9C97C",
  declaration: "#41A1C0",
  call: "#67B7A4",
  type: "#5DD8FF",
  otherType: "#D0A8FF",
  tag: "#41A1C0",
  attribute: "#CC9768",
})

// One shared highlighter, loaded on first use with shiki's pure JavaScript
// regex engine (no WASM); each language grammar is fetched lazily
let highlighterPromise: Promise<Highlighter> | null = null

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = import("shiki").then(
      ({ createHighlighter, createJavaScriptRegexEngine }) =>
        createHighlighter({
          themes: [XCODE_LIGHT, XCODE_DARK],
          langs: [],
          engine: createJavaScriptRegexEngine(),
        })
    )
  }
  return highlighterPromise
}

async function highlightCode(code: string, language: string) {
  const highlighter = await getHighlighter()
  if (!highlighter.getLoadedLanguages().includes(language)) {
    await highlighter.loadLanguage(language as BundledLanguage)
  }
  return highlighter.codeToTokens(code, {
    lang: language as BundledLanguage,
    // Custom theme names (registered above) are not in shiki's bundled union
    themes: {
      light: XCODE_LIGHT.name as BundledTheme,
      dark: XCODE_DARK.name as BundledTheme,
    },
    defaultColor: false,
  }).tokens
}

/** Shiki tokens for `code`, or `null` until ready (or for unknown languages). */
function useHighlightedTokens(code: string, language: string | undefined) {
  const [result, setResult] = React.useState<{
    code: string
    language: string
    tokens: ThemedToken[][]
  } | null>(null)

  React.useEffect(() => {
    if (!language) return
    let cancelled = false
    highlightCode(code, language)
      .then((tokens) => {
        if (!cancelled) setResult({ code, language, tokens })
      })
      .catch(() => {
        // Unknown language or failed load: keep the plain text
      })
    return () => {
      cancelled = true
    }
  }, [code, language])

  // Ignore tokens from a previous code / language while the new ones load
  return result && result.code === code && result.language === language
    ? result.tokens
    : null
}

const tokenClassName =
  "text-(--shiki-light) [font-weight:var(--shiki-light-font-weight,inherit)] [font-style:var(--shiki-light-font-style,inherit)] dark:text-(--shiki-dark) dark:[font-weight:var(--shiki-dark-font-weight,inherit)] dark:[font-style:var(--shiki-dark-font-style,inherit)]"

function renderTokens(tokens: ThemedToken[]) {
  return tokens.map((token, index) => {
    const style = token.htmlStyle
    const plain =
      !style ||
      (Object.keys(style).length === 2 &&
        style["--shiki-light"]?.toUpperCase() === XCODE_LIGHT_FG &&
        style["--shiki-dark"]?.toUpperCase() === XCODE_DARK_FG)

    return plain ? (
      <React.Fragment key={index}>{token.content}</React.Fragment>
    ) : (
      <span
        key={index}
        data-slot="code-block-token"
        className={tokenClassName}
        style={style as React.CSSProperties}
      >
        {token.content}
      </span>
    )
  })
}

const codeBlockVariants = cva(
  [
    // Apple 27 code view: 14px (iOS) -> 10px (macOS) corners, SF Mono
    "group/code-block relative isolate flex min-h-0 w-full min-w-0 flex-col overflow-clip rounded-[14px] border text-[13px] md:rounded-[10px] md:text-[12px]",
    "data-[size=sm]:text-[12px] md:data-[size=sm]:text-[11px]",
    "has-[>[data-slot=code-block-content]:focus-visible]:ring-3 has-[>[data-slot=code-block-content]:focus-visible]:ring-(--liquid-blue)/40",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "text-foreground",
        destructive:
          "text-(--liquid-red) border-(--liquid-red)/30! dark:border-(--liquid-red)/40!",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

interface CodeBlockContextValue {
  wrap: boolean | undefined
  toggleWrap: () => void
}

const CodeBlockContext = React.createContext<CodeBlockContextValue>({
  wrap: undefined,
  toggleWrap: () => {},
})

const CodeBlockContentContext = React.createContext<{
  fixedGutter: boolean
}>({
  fixedGutter: false,
})

export type CodeBlockProps = React.ComponentProps<"div"> &
  VariantProps<typeof codeBlockVariants> & {
    size?: "default" | "sm"
    /**
     * Controlled word-wrap state shared between `<CodeBlockWrapButton>` and
     * `<CodeBlockContent>`.
     */
    wrap?: boolean
    /**
     * Initial uncontrolled word-wrap state when `<CodeBlockWrapButton>` is used.
     * @default false
     */
    defaultWrap?: boolean
    /** Called when `<CodeBlockWrapButton>` toggles word wrap. */
    onWrapChange?: (wrap: boolean) => void
    /**
     * Renders the block on an Apple Liquid Glass panel (responds to the global
     * glass tint). Pass `glass={false}` for the solid code well. Inside a glass
     * surface it switches to a flat Over-Glass well automatically.
     * @default true
     */
    glass?: boolean
    /** Placement context; detected automatically inside glass surfaces. */
    surface?: "default" | "over-glass"
  }

function CodeBlock({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof CodeBlockRoot> & LiquidGlassTextProps<CodeBlockMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="codeBlock"
      locale={locale}
      messages={messages}
    >
      <CodeBlockRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function CodeBlockRoot({
  className,
  variant = "default",
  size = "default",
  wrap: wrapProp,
  defaultWrap,
  onWrapChange,
  glass,
  surface: surfaceProp,
  children,
  ...props
}: CodeBlockProps) {
  const { surface, isGlass, opaque } = useGlassPanel(glass, surfaceProp)
  const [uncontrolledWrap, setUncontrolledWrap] = React.useState<
    boolean | undefined
  >(defaultWrap)
  const isControlled = wrapProp !== undefined
  const wrap = isControlled ? wrapProp : uncontrolledWrap

  const toggleWrap = React.useCallback(() => {
    const next = !(wrap ?? false)
    if (!isControlled) {
      setUncontrolledWrap(next)
    }
    onWrapChange?.(next)
  }, [isControlled, onWrapChange, wrap])

  const contextValue = React.useMemo(
    () => ({ wrap, toggleWrap }),
    [toggleWrap, wrap]
  )

  return (
    <CodeBlockContext.Provider value={contextValue}>
      <div
        data-slot="code-block"
        data-variant={variant}
        data-size={size}
        data-surface={isGlass ? "glass" : surface}
        data-wrap={wrap || undefined}
        className={cn(
          codeBlockVariants({ variant }),
          isGlass
            ? [liquidPanelGlassClassName, "border-transparent"]
            : surface === "over-glass"
              ? "border-black/[0.06] bg-black/[0.04] dark:border-white/[0.08] dark:bg-white/[0.06]"
              : "border-black/[0.08] bg-[#f5f5f7] dark:border-white/[0.1] dark:bg-[#1c1c1e]",
          // Solid wells take a faint red wash (glass keeps its frost, red rim only)
          variant === "destructive" &&
            !isGlass &&
            "bg-[color-mix(in_srgb,var(--liquid-red)_6%,transparent)]",
          className
        )}
        {...liquidOpaqueSurfaceProps(opaque)}
        {...props}
      >
        <LiquidOpaqueSurface enabled={opaque}>
          {isGlass ? (
            <LiquidSurfaceBackdrop
              radius="auto"
              bezel={14}
              size="medium"
            />
          ) : null}
          <OverGlass enabled={isGlass} opaque={opaque}>{children}</OverGlass>
        </LiquidOpaqueSurface>
      </div>
    </CodeBlockContext.Provider>
  )
}

function CodeBlockHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-header"
      className={cn(
        "flex min-w-0 shrink-0 items-center gap-2 px-3.5 pt-3 text-muted-foreground md:px-3 md:pt-2.5 group-data-[size=sm]/code-block:px-2.5 group-data-[size=sm]/code-block:pt-2 group-data-[variant=destructive]/code-block:text-(--liquid-red) *:has-[>[data-slot=code-block-title]]:min-w-0",
        className
      )}
      {...props}
    />
  )
}

function CodeBlockTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-title"
      className={cn(
        "min-w-0 truncate font-sans text-[13px] font-semibold text-foreground md:text-[12px] group-data-[size=sm]/code-block:text-[12px] md:group-data-[size=sm]/code-block:text-[11px] group-data-[variant=destructive]/code-block:text-(--liquid-red)",
        "[&_svg]:pointer-events-none [&_svg]:inline-block [&_svg]:align-middle [&_svg]:text-muted-foreground [&_svg:not([class*='size-'])]:size-3.5 *:[svg]:me-1.5",
        className
      )}
      {...props}
    />
  )
}

function CodeBlockActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-actions"
      className={cn(
        "-my-1 ms-auto -me-1.5 flex shrink-0 items-center gap-1",
        // Floating over the code (no header): hover / focus revealed, always on touch
        "[[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-2 [[data-slot=code-block]>&]:top-2 [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:m-0",
        "[[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:duration-150 [[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100 [[data-slot=code-block]>&]:group-hover/code-block:opacity-100 [[data-slot=code-block]>&]:pointer-coarse:opacity-100",
        "group-data-[size=sm]/code-block:[[data-slot=code-block]>&]:end-1.5 group-data-[size=sm]/code-block:[[data-slot=code-block]>&]:top-1.5",
        // Solid elevated chip so the action stays legible over code
        "[[data-slot=code-block]>&]:*:[button]:bg-white [[data-slot=code-block]>&]:*:[button]:shadow-[0_1px_4px_rgba(0,0,0,0.1),0_0_0_0.5px_rgba(0,0,0,0.1)] dark:[[data-slot=code-block]>&]:*:[button]:bg-[#3a3a3c] dark:[[data-slot=code-block]>&]:*:[button]:shadow-[0_1px_4px_rgba(0,0,0,0.4),0_0_0_0.5px_rgba(255,255,255,0.12)]",
        className
      )}
      {...props}
    />
  )
}

function CodeBlockWrapButton({
  variant = "ghost",
  size = "icon-xs",
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { wrap, toggleWrap } = React.useContext(CodeBlockContext)
  const t = useLiquidGlassTranslation("codeBlock", CODE_BLOCK_MESSAGES)
  const wrapped = Boolean(wrap)
  const wrapLabel = wrapped ? t.disableWrap : t.enableWrap

  return (
    <Button
      data-slot="code-block-wrap-button"
      data-wrapped={wrapped || undefined}
      variant={variant}
      size={size}
      aria-pressed={wrapped}
      aria-label={wrapLabel}
      title={wrapLabel}
      className={cn(
        "rounded-full text-muted-foreground data-wrapped:bg-(--liquid-blue)/14 data-wrapped:text-(--liquid-blue)! data-wrapped:ring-1 data-wrapped:ring-(--liquid-blue)/30 dark:data-wrapped:bg-(--liquid-blue)/22",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) {
          toggleWrap()
        }
      }}
      {...props}
    >
      <WrapTextIcon />
    </Button>
  )
}

function CodeBlockCopyButton({
  value,
  variant = "ghost",
  size = "icon-xs",
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button> & { value: string }) {
  const t = useLiquidGlassTranslation("codeBlock", CODE_BLOCK_MESSAGES)
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) {
      return
    }

    const timeout = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timeout)
  }, [copied])

  const copiedText = t.copied
  const copyLabel = copied ? copiedText : t.copy

  return (
    <>
      <Button
        data-slot="code-block-copy-button"
        data-copied={copied || undefined}
        variant={variant}
        size={size}
        aria-label={copyLabel}
        title={copyLabel}
        className={cn(
          "rounded-full text-muted-foreground data-copied:text-(--liquid-green)",
          className
        )}
        onClick={(event) => {
          onClick?.(event)
          navigator.clipboard
            .writeText(value)
            .then(() => setCopied(true))
            .catch(() => {})
        }}
        {...props}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? copiedText : ""}
      </span>
    </>
  )
}

type CodeBlockLineVariant = NonNullable<
  VariantProps<typeof codeBlockLineVariants>["variant"]
>

function CodeBlockContent({
  className,
  children,
  style,
  wrap: wrapProp,
  lineNumbers = false,
  startLine = 1,
  language,
  ...props
}: React.ComponentProps<"pre"> & {
  wrap?: boolean
  lineNumbers?: boolean
  startLine?: number
  /**
   * Syntax-highlights string `children` with shiki in Xcode's light / dark
   * editor colors (e.g. `"tsx"`, `"bash"`, `"swift"`). Grammars load lazily on
   * the client; the plain text renders until then, with no layout shift.
   */
  language?: BundledLanguage | (string & {})
}) {
  const { wrap: contextWrap } = React.useContext(CodeBlockContext)
  const wrap = contextWrap ?? wrapProp ?? false
  const code =
    typeof children === "string" ? children.replace(/\n$/, "") : null
  const tokens = useHighlightedTokens(
    code ?? "",
    code !== null ? language : undefined
  )
  const splitLines = code !== null && (lineNumbers || Boolean(language))
  const fixedGutter = lineNumbers && !wrap

  const renderedLines =
    splitLines && code !== null
      ? code.split("\n").map((line, index) => (
          <CodeBlockLine key={index}>
            {tokens?.[index] ? renderTokens(tokens[index]) : line}
          </CodeBlockLine>
        ))
      : children

  if (fixedGutter) {
    const gutterRows: { num: number; variant: CodeBlockLineVariant }[] =
      code !== null
        ? code.split("\n").map((_, index) => ({
            num: startLine + index,
            variant: "default",
          }))
        : React.Children.toArray(children).map((child, index) => {
            const variant = React.isValidElement<{
              variant?: CodeBlockLineVariant
            }>(child)
              ? (child.props.variant ?? "default")
              : "default"
            return { num: startLine + index, variant }
          })

    return (
      <pre
        data-slot="code-block-content"
        data-numbered=""
        data-fixed-gutter=""
        dir="ltr"
        tabIndex={0}
        style={style}
        className={cn(
          "min-h-0 min-w-0 overflow-x-hidden overflow-y-auto text-start font-mono leading-[1.6] outline-none [scrollbar-width:thin]",
          className
        )}
        {...props}
      >
        <span className="flex min-h-full min-w-0 items-stretch">
          <span
            aria-hidden="true"
            data-slot="code-block-gutter"
            className={cn(
              "flex shrink-0 flex-col border-e border-black/[0.06] py-3 select-none md:py-2.5 dark:border-white/[0.08]",
              "group-has-data-[slot=code-block-footer]/code-block:pb-2 group-has-data-[slot=code-block-header]/code-block:pt-2",
              "group-data-[size=sm]/code-block:py-2 group-data-[size=sm]/code-block:group-has-data-[slot=code-block-header]/code-block:pt-1.5"
            )}
          >
            {gutterRows.map((row) => (
              <span
                key={row.num}
                data-slot="code-block-line-number"
                data-variant={row.variant}
                className={cn(
                  "relative flex min-h-lh items-start justify-end ps-3.5 pe-3 text-muted-foreground/60 md:ps-3 md:pe-2.5 group-data-[size=sm]/code-block:ps-2.5 group-data-[size=sm]/code-block:pe-2",
                  "after:absolute after:start-1 after:top-0 after:select-none",
                  row.variant === "added" &&
                    "bg-[color-mix(in_srgb,var(--liquid-green)_14%,transparent)] after:text-(--liquid-green) after:content-['+']",
                  row.variant === "removed" &&
                    "bg-[color-mix(in_srgb,var(--liquid-red)_12%,transparent)] after:text-(--liquid-red) after:content-['−']",
                  row.variant === "highlighted" &&
                    "bg-[color-mix(in_srgb,var(--liquid-accent)_12%,transparent)] shadow-[inset_2px_0_0_var(--liquid-accent)]"
                )}
              >
                <span className="min-w-6 text-end tabular-nums">{row.num}</span>
              </span>
            ))}
          </span>

          <code
            data-slot="code-block-code"
            className={cn(
              "block min-h-lh min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-3 [scrollbar-width:thin] md:py-2.5",
              "group-has-data-[slot=code-block-footer]/code-block:pb-2 group-has-data-[slot=code-block-header]/code-block:pt-2",
              "group-data-[size=sm]/code-block:py-2 group-data-[size=sm]/code-block:group-has-data-[slot=code-block-header]/code-block:pt-1.5"
            )}
          >
            <span className="grid min-h-lh w-max min-w-full content-start">
              <CodeBlockContentContext.Provider value={{ fixedGutter: true }}>
                {renderedLines}
              </CodeBlockContentContext.Provider>
            </span>
          </code>
        </span>
      </pre>
    )
  }

  return (
    <pre
      data-slot="code-block-content"
      data-wrap={wrap || undefined}
      data-numbered={lineNumbers || undefined}
      dir="ltr"
      tabIndex={0}
      style={{ counterReset: `line ${startLine - 1}`, ...style }}
      className={cn(
        "min-h-0 min-w-0 overflow-auto px-3.5 py-3 text-start font-mono leading-[1.6] outline-none [scrollbar-width:thin] md:px-3 md:py-2.5",
        "group-has-data-[slot=code-block-footer]/code-block:pb-2 group-has-data-[slot=code-block-header]/code-block:pt-2",
        "group-data-[size=sm]/code-block:px-2.5 group-data-[size=sm]/code-block:py-2 group-data-[size=sm]/code-block:group-has-data-[slot=code-block-header]/code-block:pt-1.5",
        "data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap",
        className
      )}
      {...props}
    >
      <code
        data-slot="code-block-code"
        className="grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0"
      >
        {renderedLines}
      </code>
    </pre>
  )
}

const codeBlockLineVariants = cva(
  [
    "relative -mx-3.5 block min-h-lh px-3.5 md:-mx-3 md:px-3 group-data-[size=sm]/code-block:-mx-2.5 group-data-[size=sm]/code-block:px-2.5",
    "before:min-w-6 before:text-end before:text-muted-foreground/60 before:tabular-nums after:absolute after:start-1 after:top-0 after:select-none",
    "in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:gap-x-3 md:in-data-numbered:gap-x-2.5 group-data-[size=sm]/code-block:in-data-numbered:gap-x-2 in-data-numbered:[counter-increment:line] in-data-numbered:before:border-e in-data-numbered:before:border-black/[0.06] in-data-numbered:before:pe-3 md:in-data-numbered:before:pe-2.5 group-data-[size=sm]/code-block:in-data-numbered:before:pe-2 dark:in-data-numbered:before:border-white/[0.08] in-data-numbered:before:content-[counter(line)] in-data-numbered:before:select-none in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        added:
          "bg-[color-mix(in_srgb,var(--liquid-green)_14%,transparent)] after:text-(--liquid-green) after:content-['+']",
        removed:
          "bg-[color-mix(in_srgb,var(--liquid-red)_12%,transparent)] after:text-(--liquid-red) after:content-['−']",
        highlighted:
          "bg-[color-mix(in_srgb,var(--liquid-accent)_12%,transparent)] shadow-[inset_2px_0_0_var(--liquid-accent)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const codeBlockFixedLineVariants = cva(
  "relative block min-h-lh ps-3 pe-3.5 md:ps-2.5 md:pe-3 group-data-[size=sm]/code-block:ps-2 group-data-[size=sm]/code-block:pe-2.5",
  {
    variants: {
      variant: {
        default: "",
        added: "bg-[color-mix(in_srgb,var(--liquid-green)_14%,transparent)]",
        removed: "bg-[color-mix(in_srgb,var(--liquid-red)_12%,transparent)]",
        highlighted:
          "bg-[color-mix(in_srgb,var(--liquid-accent)_12%,transparent)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function CodeBlockLine({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof codeBlockLineVariants>) {
  const { fixedGutter } = React.useContext(CodeBlockContentContext)
  // An empty line holds a newline so copying a selection keeps blank lines.
  const empty =
    children === undefined ||
    children === null ||
    children === "" ||
    (Array.isArray(children) && children.length === 0)

  return (
    <span
      data-slot="code-block-line"
      data-variant={variant}
      className={cn(
        fixedGutter
          ? codeBlockFixedLineVariants({ variant })
          : codeBlockLineVariants({ variant }),
        className
      )}
      {...props}
    >
      <span data-slot="code-block-line-content" className="min-w-0">
        {empty ? "\n" : children}
      </span>
    </span>
  )
}

function CodeBlockFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-footer"
      className={cn(
        "flex min-w-0 shrink-0 items-center gap-2 px-3.5 pb-3 text-[12px] text-muted-foreground md:px-3 md:pb-2.5 md:text-[11px] group-data-[size=sm]/code-block:px-2.5 group-data-[size=sm]/code-block:pb-2",
        className
      )}
      {...props}
    />
  )
}

export {
  CodeBlock,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockActions,
  CodeBlockWrapButton,
  CodeBlockCopyButton,
  CodeBlockContent,
  CodeBlockLine,
  CodeBlockFooter,
}
