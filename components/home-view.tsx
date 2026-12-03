import Link from 'next/link';
import {
  ArrowRightIcon,
  BlocksIcon,
  CloudUploadIcon,
  FileTextIcon,
  GripVerticalIcon,
  PenLineIcon,
  SigmaIcon,
  SlashIcon,
  Table2Icon,
  TypeIcon,
  WorkflowIcon,
  BookOpenIcon,
  ChevronRightIcon,
  LanguagesIcon,
  LayersIcon,
  LayoutGridIcon,
  MessagesSquareIcon,
  MonitorSmartphoneIcon,
  MousePointerClickIcon,
  PanelsTopLeftIcon,
  SparklesIcon,
  SquareStackIcon,
  TerminalIcon,
  WavesIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block';
import { LiquidGlassConfig } from '@/components/ui/liquid-glass-provider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BrandLogo } from '@/components/brand-logo';
import { HomeEditorShowcase } from '@/components/home/home-editor';
import { HomeStage, HomeWallpaper } from '@/components/home/home-stage';
import { InstallCommand } from '@/components/home/install-command';
import {
  HOME_CATEGORIES,
  HOME_MESSAGES,
  type HomeCategoryKey,
} from '@/lib/home-messages';
import { DEFAULT_LANGUAGE, localizeHref, type AppLocale } from '@/lib/i18n';
import { appName, gitConfig, siteUrl } from '@/lib/shared';
import { cn } from '@/lib/utils';

const CATEGORY_ICONS: Record<HomeCategoryKey, { icon: typeof LayersIcon; color: string }> = {
  forms: { icon: MousePointerClickIcon, color: 'from-[#0a84ff] to-[#0060df]' },
  overlays: { icon: SquareStackIcon, color: 'from-[#bf5af2] to-[#8e3ad6]' },
  navigation: { icon: PanelsTopLeftIcon, color: 'from-[#30d158] to-[#1fa043]' },
  display: { icon: LayoutGridIcon, color: 'from-[#ff9f0a] to-[#f06d00]' },
  chat: { icon: MessagesSquareIcon, color: 'from-[#ff375f] to-[#d61e46]' },
  blocks: { icon: BlocksIcon, color: 'from-[#64d2ff] to-[#1a9bd7]' },
};

const EDITOR_FEATURE_ICONS = [
  SlashIcon,
  TypeIcon,
  GripVerticalIcon,
  Table2Icon,
  SigmaIcon,
  WorkflowIcon,
  FileTextIcon,
  CloudUploadIcon,
];

const LANGUAGE_NAMES = [
  'English',
  '简体中文',
  '繁體中文',
  '日本語',
  '한국어',
  'Español',
  'Français',
  'Deutsch',
  'Português',
  'Русский',
  'Italiano',
  'العربية',
];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
      <p className="mb-3 text-[13px] font-semibold tracking-wide text-(--liquid-blue)">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
      <p className="mt-4 text-base text-pretty text-muted-foreground sm:text-lg">
        {description}
      </p>
    </div>
  );
}

function FeatureIcon({
  icon: Icon,
  className,
}: {
  icon: typeof LayersIcon;
  className: string;
}) {
  return (
    <span
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-[11px] bg-gradient-to-b text-white shadow-[0_4px_12px_-4px_rgba(0,0,0,0.35)]',
        className
      )}
    >
      <Icon className="size-[18px]" />
    </span>
  );
}

export function HomeView({ lang = DEFAULT_LANGUAGE }: { lang?: AppLocale }) {
  const t = HOME_MESSAGES[lang];
  const f = t.features;
  const href = (path: string) => localizeHref(path, lang);
  const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;

  return (
    <main className="relative isolate flex flex-1 flex-col overflow-x-clip">
      {/* Ambient page glow, starting under the transparent desktop bar (80px) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[1100px] md:-top-20 bg-[radial-gradient(ellipse_60%_45%_at_18%_8%,oklch(0.86_0.13_245/0.45),transparent),radial-gradient(ellipse_55%_40%_at_85%_12%,oklch(0.86_0.13_330/0.38),transparent),radial-gradient(ellipse_60%_40%_at_50%_60%,oklch(0.9_0.1_70/0.3),transparent)] dark:bg-[radial-gradient(ellipse_60%_45%_at_18%_8%,oklch(0.42_0.18_255/0.45),transparent),radial-gradient(ellipse_55%_40%_at_85%_12%,oklch(0.4_0.2_320/0.38),transparent),radial-gradient(ellipse_60%_40%_at_50%_60%,oklch(0.4_0.12_60/0.22),transparent)]"
      />

      {/* Hero */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-16 pb-12 text-center sm:px-6 md:pt-24 md:pb-16">
        <Link
          href={href('/docs/liquid-glass')}
          className="group mx-auto inline-flex"
        >
          <Badge variant="secondary" size="lg" className="gap-1.5">
            <SparklesIcon className="text-(--liquid-blue)" />
            {t.badge}
            <ChevronRightIcon className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
          </Badge>
        </Link>
        <h1 className="mx-auto mt-7 max-w-4xl text-[2.6rem] leading-[1.05] font-bold tracking-[-0.035em] text-balance sm:text-6xl md:text-7xl">
          <span className="block">{t.titleLead}</span>
          <span className="block bg-[linear-gradient(100deg,#0a84ff_0%,#8e5cf7_38%,#ff375f_70%,#ff9f0a_100%)] bg-clip-text pb-1 text-transparent">
            {t.titleAccent}
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">
          {t.description}
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href={href('/docs/components')} />}
          >
            <LayoutGridIcon />
            {t.primaryCta}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            nativeButton={false}
            render={<Link href={href('/docs/liquid-glass')} />}
          >
            <BookOpenIcon />
            {t.secondaryCta}
          </Button>
        </div>
        <div className="mt-6 flex flex-col items-center gap-2">
          <InstallCommand
            command={`npx shadcn@latest add ${siteUrl}/r/button.json`}
            copyLabel={t.copy}
            copiedLabel={t.copied}
            className="w-fit max-w-full"
          />
          <p className="text-xs text-muted-foreground">{t.installHint}</p>
        </div>
      </section>

      {/* Live showcase */}
      <section className="mx-auto w-full max-w-6xl px-3 sm:px-6">
        <HomeStage t={t.stage} />
        <p className="mx-auto mt-4 max-w-xl px-4 text-center text-[13px] text-pretty text-muted-foreground">
          {t.stage.hint}
        </p>
      </section>

      {/* Stats */}
      <section className="mx-auto w-full max-w-5xl px-5 pt-16 sm:px-6 md:pt-24">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {t.stats.map((s) => (
            <div key={s.label} className="flex flex-col items-center gap-1 text-center">
              <dt className="order-2 text-sm text-muted-foreground">{s.label}</dt>
              <dd className="order-1 bg-gradient-to-b from-foreground to-foreground/55 bg-clip-text text-5xl font-bold tracking-tight text-transparent tabular-nums md:text-6xl">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Rich text editor */}
      <section className="mx-auto w-full max-w-6xl px-3 pt-20 sm:px-6 md:pt-32">
        <div className="px-2 sm:px-0">
          <SectionHeading
            eyebrow={t.editor.eyebrow}
            title={t.editor.title}
            description={t.editor.description}
          />
        </div>
        <HomeEditorShowcase sample={t.editor.sample} />
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-7 px-2 sm:grid-cols-2 sm:px-0 lg:grid-cols-4">
          {t.editor.features.map((item, i) => {
            const Icon = EDITOR_FEATURE_ICONS[i] ?? PenLineIcon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-(--liquid-blue)/12 text-(--liquid-blue)">
                  <Icon className="size-4" />
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button
            nativeButton={false}
            render={<Link href={href('/docs/blocks/vellum')} />}
          >
            <PenLineIcon />
            {t.editor.docsCta}
          </Button>
          <InstallCommand
            command={`npx shadcn@latest add ${siteUrl}/r/vellum.json`}
            copyLabel={t.copy}
            copiedLabel={t.copied}
            className="w-fit max-w-full"
          />
        </div>
      </section>

      {/* Features bento */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-20 sm:px-6 md:pt-32">
        <SectionHeading eyebrow={f.eyebrow} title={f.title} description={f.description} />

        <div className="grid gap-4 md:grid-cols-3 md:gap-5">
          {/* Material */}
          <Card className="md:col-span-2">
            <CardContent className="flex h-full flex-col gap-5">
              <div className="flex items-start gap-3">
                <FeatureIcon icon={WavesIcon} className="from-[#0a84ff] to-[#5e5ce6]" />
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{f.material.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.material.description}</p>
                </div>
              </div>
              <div className="relative isolate mt-auto overflow-hidden rounded-[20px]">
                <HomeWallpaper />
                <div className="relative grid grid-cols-3 gap-2.5 p-3.5 sm:gap-4 sm:p-6">
                  {(
                    [
                      [0, f.material.clear],
                      [0.5, f.material.regular],
                      [1, f.material.tinted],
                    ] as const
                  ).map(([tint, label]) => (
                    <LiquidGlassConfig key={label} tint={tint}>
                      {/* `surface="default"` keeps real glass inside the outer glass card */}
                      <Card size="sm" surface="default">
                        <CardContent className="flex flex-col items-center gap-2.5 py-1 text-center">
                          <span className="text-[13px] font-semibold">{label}</span>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            tint={tint}
                          </span>
                          <Switch defaultChecked size="sm" aria-label={label} />
                        </CardContent>
                      </Card>
                    </LiquidGlassConfig>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Responsive */}
          <Card>
            <CardContent className="flex h-full flex-col gap-5">
              <div className="flex items-start gap-3">
                <FeatureIcon
                  icon={MonitorSmartphoneIcon}
                  className="from-[#30d158] to-[#1fa043]"
                />
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">
                    {f.responsive.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {f.responsive.description}
                  </p>
                </div>
              </div>
              <div
                aria-hidden="true"
                className="mt-auto flex items-end justify-center gap-4 rounded-[20px] bg-black/[0.035] px-4 pt-5 pb-4 dark:bg-white/[0.05]"
              >
                {/* Desktop window with a dropdown */}
                <div className="flex flex-col items-center gap-2">
                  <div className="relative h-24 w-36 rounded-[10px] border border-black/10 bg-background shadow-sm dark:border-white/15">
                    <div className="flex gap-1 p-1.5">
                      <span className="size-1.5 rounded-full bg-[#ff5f57]" />
                      <span className="size-1.5 rounded-full bg-[#febc2e]" />
                      <span className="size-1.5 rounded-full bg-[#28c840]" />
                    </div>
                    <div className="mx-3 h-3.5 w-16 rounded-full bg-black/[0.07] dark:bg-white/[0.12]" />
                    <div className="absolute top-[42px] start-3 w-20 space-y-1 rounded-[7px] border border-black/[0.06] bg-background p-1 shadow-md dark:border-white/10">
                      <div className="h-2 rounded-sm bg-(--liquid-blue)" />
                      <div className="h-2 rounded-sm bg-black/[0.06] dark:bg-white/[0.1]" />
                      <div className="h-2 rounded-sm bg-black/[0.06] dark:bg-white/[0.1]" />
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {f.responsive.desktop}
                  </span>
                </div>
                {/* Phone with a bottom drawer */}
                <div className="flex flex-col items-center gap-2">
                  <div className="relative h-28 w-14 overflow-hidden rounded-[14px] border-[3px] border-foreground/80 bg-background">
                    <div className="mx-auto mt-1 h-1 w-5 rounded-full bg-foreground/80" />
                    <div className="absolute inset-x-0 bottom-0 h-14 rounded-t-[10px] bg-black/[0.06] p-1 dark:bg-white/[0.1]">
                      <div className="mx-auto mb-1 h-0.5 w-4 rounded-full bg-foreground/30" />
                      <div className="space-y-0.5 rounded-[5px] bg-background p-0.5">
                        <div className="h-1.5 rounded-[2px] bg-(--liquid-blue)" />
                        <div className="h-1.5 rounded-[2px] bg-black/[0.06] dark:bg-white/[0.1]" />
                        <div className="h-1.5 rounded-[2px] bg-black/[0.06] dark:bg-white/[0.1]" />
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {f.responsive.mobile}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Registry */}
          <Card>
            <CardContent className="flex h-full flex-col gap-5">
              <div className="flex items-start gap-3">
                <FeatureIcon icon={TerminalIcon} className="from-[#3a3a3c] to-[#1c1c1e]" />
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{f.registry.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.registry.description}</p>
                </div>
              </div>
              <CodeBlock className="mt-auto rounded-[16px] md:rounded-[16px]">
                <CodeBlockContent language="bash" className="leading-6">
                  {[
                    `npx shadcn@latest registry add "@liquid-glass=${siteUrl}/r/{name}.json"`,
                    'npx shadcn@latest add @liquid-glass/button',
                    'npx shadcn@latest add @liquid-glass/sidebar',
                    'npx shadcn@latest add @liquid-glass/data-table',
                  ].join('\n')}
                </CodeBlockContent>
              </CodeBlock>
            </CardContent>
          </Card>

          {/* i18n */}
          <Card>
            <CardContent className="flex h-full flex-col gap-5">
              <div className="flex items-start gap-3">
                <FeatureIcon icon={LanguagesIcon} className="from-[#ff9f0a] to-[#f06d00]" />
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{f.i18n.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.i18n.description}</p>
                </div>
              </div>
              <div className="mt-auto flex flex-wrap gap-1.5">
                {LANGUAGE_NAMES.map((name) => (
                  <Badge key={name} variant="secondary" glass={false}>
                    {name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Motion */}
          <Card>
            <CardContent className="flex h-full flex-col gap-5">
              <div className="flex items-start gap-3">
                <FeatureIcon icon={SparklesIcon} className="from-[#bf5af2] to-[#8e3ad6]" />
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{f.motion.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.motion.description}</p>
                </div>
              </div>
              <div className="mt-auto flex flex-col items-center gap-4 rounded-[20px] bg-black/[0.035] p-4 dark:bg-white/[0.05]">
                <Tabs defaultValue="b">
                  <TabsList>
                    <TabsTrigger value="a">macOS</TabsTrigger>
                    <TabsTrigger value="b">iOS</TabsTrigger>
                    <TabsTrigger value="c">iPadOS</TabsTrigger>
                  </TabsList>
                </Tabs>
                <div className="flex items-center gap-3">
                  <Switch defaultChecked aria-label="Spring" />
                  <Switch aria-label="Spring" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Component gallery */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-20 sm:px-6 md:pt-32">
        <SectionHeading
          eyebrow={t.gallery.eyebrow}
          title={t.gallery.title}
          description={t.gallery.description}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">
          {HOME_CATEGORIES.map((cat) => {
            const meta = CATEGORY_ICONS[cat.key];
            return (
              <Card key={cat.key}>
                <CardContent className="flex h-full flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <FeatureIcon icon={meta.icon} className={meta.color} />
                    <h3 className="flex-1 text-[17px] font-semibold tracking-tight">
                      {t.gallery.categories[cat.key]}
                    </h3>
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">
                      {cat.items.length}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.items.map((item) => (
                      <Badge
                        key={item.slug}
                        variant="secondary"
                        size="lg"
                        glass={false}
                        render={<Link href={href(`/docs/${cat.base}/${item.slug}`)} />}
                        className="[a]:hover:bg-(--liquid-blue) [a]:hover:text-white dark:[a]:hover:bg-(--liquid-blue)"
                      >
                        {item.name}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <div className="mt-8 flex justify-center">
          <Button
            variant="ghost"
            glass={false}
            nativeButton={false}
            render={<Link href={href('/docs/components')} />}
            className="text-(--liquid-blue)"
          >
            {t.gallery.viewAll}
            <ArrowRightIcon className="rtl:rotate-180" />
          </Button>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto w-full max-w-6xl px-3 pt-20 pb-16 sm:px-6 md:pt-32 md:pb-24">
        <div className="relative isolate overflow-hidden rounded-[32px] md:rounded-[40px]">
          <HomeWallpaper />
          <div className="relative flex justify-center px-4 py-14 md:py-24">
            <Card className="w-full max-w-xl">
              <CardContent className="flex flex-col items-center gap-5 py-4 text-center md:py-6">
                <BrandLogo className="size-12" />
                <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                  {t.cta.title}
                </h2>
                <p className="max-w-md text-sm text-pretty text-muted-foreground sm:text-base">
                  {t.cta.description}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Button
                    size="lg"
                    nativeButton={false}
                    render={<Link href={href('/docs')} />}
                  >
                    {t.cta.primary}
                    <ArrowRightIcon className="rtl:rotate-180" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    nativeButton={false}
                    render={<a href={githubUrl} target="_blank" rel="noopener noreferrer" />}
                  >
                    {t.cta.secondary}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-[13px] text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <BrandLogo className="size-5" />
            <span className="font-medium text-foreground">{appName}</span>
          </div>
          <p>{t.footer}</p>
        </div>
      </footer>
    </main>
  );
}
