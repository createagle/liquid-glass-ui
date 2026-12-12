"use client"

import * as React from "react"
import { Questionnaire as QuestionnairePrimitive } from "@shadcn/react/questionnaire"
import { cn } from "cn"
import { CheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  LiquidGlassConfig,
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"

export interface QuestionnaireMessages {
  previous: string
  skip: string
  next: string
  submit: string
}

const QUESTIONNAIRE_MESSAGES: Record<LiquidGlassLocale, QuestionnaireMessages> = {
  en: { previous: "Previous", skip: "Skip", next: "Next", submit: "Submit" },
  "zh-CN": { previous: "上一步", skip: "跳过", next: "下一步", submit: "提交" },
  "zh-TW": { previous: "上一步", skip: "略過", next: "下一步", submit: "提交" },
  ja: { previous: "戻る", skip: "スキップ", next: "次へ", submit: "送信" },
  ko: { previous: "이전", skip: "건너뛰기", next: "다음", submit: "제출" },
  es: { previous: "Anterior", skip: "Omitir", next: "Siguiente", submit: "Enviar" },
  fr: { previous: "Précédent", skip: "Ignorer", next: "Suivant", submit: "Envoyer" },
  de: { previous: "Zurück", skip: "Überspringen", next: "Weiter", submit: "Absenden" },
  pt: { previous: "Anterior", skip: "Pular", next: "Próximo", submit: "Enviar" },
  ru: { previous: "Назад", skip: "Пропустить", next: "Далее", submit: "Отправить" },
  it: { previous: "Precedente", skip: "Salta", next: "Avanti", submit: "Invia" },
  ar: { previous: "السابق", skip: "تخطي", next: "التالي", submit: "إرسال" },
}
import { Input } from "@/components/ui/input"
import {
  liquidCompactPanelGlassClassName,
  LiquidSurfaceBackdrop,
  OverGlass,
  useGlassSurface,
} from "@/components/ui/liquid-surface"

function Questionnaire({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof QuestionnaireRoot> & LiquidGlassTextProps<QuestionnaireMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="questionnaire"
      locale={locale}
      messages={messages}
    >
      <QuestionnaireRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function QuestionnaireRoot({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Root>) {
  return (
    <QuestionnairePrimitive.Root
      data-slot="questionnaire"
      className={cn("flex w-full min-w-0 flex-col gap-5 md:gap-4", className)}
      {...props}
    />
  )
}

/** "Question 2 of 5" caption (iOS 13px -> macOS 11px secondary label). */
function QuestionnaireProgress({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Progress>) {
  return (
    <QuestionnairePrimitive.Progress
      data-slot="questionnaire-progress"
      className={cn(
        "min-h-[1lh] w-fit min-w-[14ch] text-[13px] font-semibold text-muted-foreground tabular-nums md:text-[11px]",
        className
      )}
      {...props}
    />
  )
}

function QuestionnaireItem({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Item>) {
  return (
    <QuestionnairePrimitive.Item
      data-slot="questionnaire-item"
      className={cn(
        "flex min-w-0 flex-col gap-4 border-0 p-0 outline-none md:gap-3",
        className
      )}
      {...props}
    />
  )
}

/** Question title: iOS 27 `Title 3` 20/25 semibold -> macOS 27 15/20. */
function QuestionnaireTitle({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Title>) {
  return (
    <QuestionnairePrimitive.Title
      data-slot="questionnaire-title"
      className={cn(
        // <legend> sits outside the fieldset's flex gap, so spacing is a margin
        "mb-1.5 text-[20px] leading-[25px] font-semibold tracking-[-0.45px] text-pretty text-foreground md:mb-1 md:text-[15px] md:leading-5 md:tracking-normal [&:not(:has(~[data-slot=questionnaire-description]))]:mb-4 md:[&:not(:has(~[data-slot=questionnaire-description]))]:mb-3",
        className
      )}
      {...props}
    />
  )
}

function QuestionnaireDescription({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Description>) {
  return (
    <QuestionnairePrimitive.Description
      data-slot="questionnaire-description"
      className={cn(
        "text-[15px] leading-5 text-pretty text-muted-foreground md:text-[13px] md:leading-[18px]",
        className
      )}
      {...props}
    />
  )
}

function QuestionnaireChoices({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Choices>) {
  return (
    <QuestionnairePrimitive.Choices
      data-slot="questionnaire-choices"
      className={cn(
        "group/questionnaire-choices grid min-w-0 gap-2 md:gap-1.5",
        className
      )}
      {...props}
    />
  )
}

/**
 * Answer cell: a Liquid Glass cell by default (responds to the global glass
 * tint), the flat `Over-Glass` fill on a glass surface, or the kit's
 * `Bordered` fill with `glass={false}`. Hover, the selected accent wash and
 * the 1.5px accent ring live on an overlay above the glass layer, so they read
 * the same in every material. The indicator is a rounded square for multiple
 * choice and a circle for single choice, matching `Checkbox` / `RadioGroup`.
 */
function QuestionnaireChoice(props: React.ComponentProps<typeof QuestionnaireChoiceImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <QuestionnaireChoiceImpl {...props} />
    </LiquidGlassConfig>
  )
}

function QuestionnaireChoiceImpl({
  children,
  className,
  glass,
  surface: surfaceProp,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Choice> & {
  /**
   * Renders the cell on Liquid Glass. Pass `false` for the solid `Bordered`
   * fill; never glass inside another glass surface.
   * @default true
   */
  glass?: boolean
  /** Placement context; detected automatically inside glass surfaces. */
  surface?: "default" | "over-glass"
}) {
  const reduceMotion = useLiquidReducedMotion()
  const { surface, isGlass } = useGlassSurface(glass, surfaceProp)

  return (
    <QuestionnairePrimitive.Choice
      data-slot="questionnaire-choice"
      data-surface={isGlass ? "glass" : surface}
      className={cn(
        "group/questionnaire-choice relative isolate flex min-h-[52px] cursor-pointer items-start gap-3 rounded-[14px] px-4 py-[15px] text-start text-[17px] leading-[22px] outline-none select-none md:min-h-0 md:gap-2.5 md:rounded-[10px] md:px-3 md:py-2.5 md:text-[13px] md:leading-[18px]",
        "transition-[scale] duration-150 ease-out active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100",
        reduceMotion && "transition-none active:scale-100",
        isGlass
          ? liquidCompactPanelGlassClassName
          : surface === "over-glass"
            ? "bg-(--liquid-fill-over-glass)"
            : "bg-(--liquid-fill-bordered-ios) md:bg-(--liquid-fill-bordered-mac)",
        // State overlay between the glass layer and the content
        "after:pointer-events-none after:absolute after:inset-0 after:-z-5 after:rounded-[inherit] after:transition-[background-color,box-shadow] after:duration-150 motion-reduce:after:transition-none",
        "hover:after:bg-black/[0.04] dark:hover:after:bg-white/[0.06]",
        // Selected: accent wash + 1.5px accent ring (constant, never fades with the glass tint)
        "data-checked:after:bg-[color-mix(in_srgb,var(--liquid-accent)_13%,transparent)] data-checked:after:shadow-[inset_0_0_0_1.5px_var(--liquid-accent)] data-checked:hover:after:bg-[color-mix(in_srgb,var(--liquid-accent)_17%,transparent)] dark:data-checked:after:bg-[color-mix(in_srgb,var(--liquid-accent)_22%,transparent)] dark:data-checked:hover:after:bg-[color-mix(in_srgb,var(--liquid-accent)_26%,transparent)]",
        "data-invalid:after:shadow-[inset_0_0_0_1px_var(--liquid-red)]",
        "has-[>input:focus-visible]:ring-3 has-[>input:focus-visible]:ring-(--liquid-blue)/40",
        "data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-45",
        className
      )}
      {...props}
    >
      {isGlass ? <LiquidSurfaceBackdrop radius="auto" bezel={12} size="menu" /> : null}
      <QuestionnairePrimitive.ChoiceInput
        data-slot="questionnaire-choice-input"
        className="absolute inset-0 z-10 size-full cursor-pointer opacity-0"
      />
      <span
        aria-hidden="true"
        data-slot="questionnaire-choice-indicator"
        className={cn(
          "pointer-events-none relative flex size-[22px] shrink-0 items-center justify-center rounded-[6px] text-white md:mt-px md:size-4 md:rounded-[5px]",
          "group-data-[type=radio]/questionnaire-choice:rounded-full",
          "bg-black/[0.08] shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.14)] dark:bg-white/[0.11] dark:shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.32),0_0_0_0.5px_rgba(255,255,255,0.18)]",
          "transition-[background-color,box-shadow] duration-150 motion-reduce:transition-none",
          "group-data-checked/questionnaire-choice:bg-(--liquid-blue) group-data-checked/questionnaire-choice:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_1px_3px_color-mix(in_srgb,var(--liquid-blue)_36%,transparent)]",
          // `dark:` repeats so the checked fill outranks the dark unchecked well
          "dark:group-data-checked/questionnaire-choice:bg-(--liquid-blue) dark:group-data-checked/questionnaire-choice:shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_1px_4px_color-mix(in_srgb,var(--liquid-blue)_42%,transparent)]"
        )}
      >
        <span
          data-slot="questionnaire-choice-indicator-dot"
          className="hidden size-2 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.22)] group-data-[type=checkbox]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block md:size-1.5"
        />
        <CheckIcon
          data-slot="questionnaire-choice-indicator-check"
          strokeWidth={3}
          className="hidden size-[13px] group-data-[type=radio]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block md:size-[11px]"
        />
      </span>
      <QuestionnairePrimitive.ChoiceLabel
        data-slot="questionnaire-choice-label"
        className="flex min-w-0 flex-1 flex-col gap-0.5 text-foreground"
      >
        <OverGlass enabled={isGlass}>{children}</OverGlass>
      </QuestionnairePrimitive.ChoiceLabel>
      <QuestionnairePrimitive.ChoiceShortcut
        data-slot="questionnaire-choice-shortcut"
        className="pointer-events-none ms-auto hidden h-[22px] min-w-[22px] shrink-0 items-center justify-center rounded-[6px] bg-white px-1 font-mono text-[12px] leading-none font-semibold text-foreground/65 shadow-[0_0_0_0.5px_rgba(0,0,0,0.12),0_1px_1px_rgba(0,0,0,0.06)] group-data-[shortcut]/questionnaire-choice:inline-flex md:mt-px md:h-4 md:min-w-4 md:rounded-[4px] md:text-[10px] dark:bg-white/[0.16] dark:text-white/80 dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.14)]"
      />
    </QuestionnairePrimitive.Choice>
  )
}

function QuestionnaireChoiceDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="questionnaire-choice-description"
      className={cn(
        "text-[15px] leading-5 text-muted-foreground md:text-[12px] md:leading-4",
        className
      )}
      {...props}
    />
  )
}

/** Free-text answer, rendered with the library's Liquid Glass `Input`. */
function QuestionnaireInput({
  className,
  glass,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Input> & {
  /** Liquid Glass field (same as `Input`); `false` gives the opaque field. */
  glass?: boolean
}) {
  return (
    <div
      data-slot="questionnaire-input-wrapper"
      className="group/questionnaire-input relative w-full min-w-0"
    >
      <QuestionnairePrimitive.Input
        data-slot="questionnaire-input"
        className={cn("w-full", className)}
        render={<Input glass={glass} />}
        {...props}
      />
    </div>
  )
}

function QuestionnaireError({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Error>) {
  return (
    <QuestionnairePrimitive.Error
      data-slot="questionnaire-error"
      className={cn(
        "-mt-1 text-[13px] text-(--liquid-red) md:text-[11px]",
        className
      )}
      {...props}
    />
  )
}

function QuestionnaireActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="questionnaire-actions"
      className={cn(
        "grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 pt-1 md:pt-0",
        className
      )}
      {...props}
    />
  )
}

type QuestionnaireButtonProps = Pick<
  React.ComponentProps<typeof Button>,
  "size" | "variant" | "glass"
>

// Navigation buttons render the library `Button` (Apple press motion, Over-Glass
// on glass surfaces); hidden steps stay out of the layout
const navigationClassName = "data-hidden:hidden"

function QuestionnairePrevious({
  children,
  className,
  size = "default",
  variant = "outline",
  glass,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Previous> &
  QuestionnaireButtonProps) {
  const t = useLiquidGlassTranslation("questionnaire", QUESTIONNAIRE_MESSAGES)
  return (
    <QuestionnairePrimitive.Previous
      data-slot="questionnaire-previous"
      className={cn(
        navigationClassName,
        "col-start-1 row-start-1 justify-self-start",
        className
      )}
      render={<Button glass={glass} variant={variant} size={size} />}
      {...props}
    >
      {children ?? t.previous}
    </QuestionnairePrimitive.Previous>
  )
}

function QuestionnaireSkip({
  children,
  className,
  size = "default",
  variant = "ghost",
  glass,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Skip> &
  QuestionnaireButtonProps) {
  const t = useLiquidGlassTranslation("questionnaire", QUESTIONNAIRE_MESSAGES)
  return (
    <QuestionnairePrimitive.Skip
      data-slot="questionnaire-skip"
      className={cn(
        navigationClassName,
        "col-start-2 row-start-1 justify-self-end",
        className
      )}
      render={<Button glass={glass} variant={variant} size={size} />}
      {...props}
    >
      {children ?? t.skip}
    </QuestionnairePrimitive.Skip>
  )
}

function QuestionnaireNext({
  children,
  className,
  size = "default",
  variant = "default",
  glass,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Next> &
  QuestionnaireButtonProps) {
  const t = useLiquidGlassTranslation("questionnaire", QUESTIONNAIRE_MESSAGES)
  return (
    <QuestionnairePrimitive.Next
      data-slot="questionnaire-next"
      className={cn(
        navigationClassName,
        "col-start-3 row-start-1 justify-self-end",
        className
      )}
      render={<Button glass={glass} variant={variant} size={size} />}
      {...props}
    >
      {children ?? t.next}
    </QuestionnairePrimitive.Next>
  )
}

function QuestionnaireSubmit({
  children,
  className,
  size = "default",
  variant = "default",
  glass,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Submit> &
  QuestionnaireButtonProps) {
  const t = useLiquidGlassTranslation("questionnaire", QUESTIONNAIRE_MESSAGES)
  return (
    <QuestionnairePrimitive.Submit
      data-slot="questionnaire-submit"
      className={cn(
        navigationClassName,
        "col-start-3 row-start-1 justify-self-end",
        className
      )}
      render={<Button glass={glass} variant={variant} size={size} />}
      {...props}
    >
      {children ?? t.submit}
    </QuestionnairePrimitive.Submit>
  )
}

export {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
}
