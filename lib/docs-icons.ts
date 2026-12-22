import type * as React from 'react';
import {
  ActivityIcon,
  AlignCenterIcon,
  AppWindowIcon,
  ArrowDownToLineIcon,
  ArrowLeftRightIcon,
  ArrowUpToLineIcon,
  BadgeIcon,
  BellIcon,
  BellRingIcon,
  BlocksIcon,
  BookMarkedIcon,
  BookOpenCheckIcon,
  BoldIcon,
  BotIcon,
  BookOpenIcon,
  BookOpenTextIcon,
  CalendarIcon,
  ChartColumnIcon,
  ChevronsDownUpIcon,
  ChevronsRightIcon,
  ChevronsUpDownIcon,
  CircleDotIcon,
  CircleUserIcon,
  ClipboardCheckIcon,
  ClipboardListIcon,
  CodeXmlIcon,
  CommandIcon,
  CompassIcon,
  CreditCardIcon,
  DockIcon,
  EllipsisIcon,
  EllipsisVerticalIcon,
  FileSearchIcon,
  FolderIcon,
  FolderTreeIcon,
  FunnelIcon,
  GalleryHorizontalEndIcon,
  GalleryHorizontalIcon,
  GripVerticalIcon,
  GroupIcon,
  HighlighterIcon,
  HourglassIcon,
  IdCardIcon,
  InboxIcon,
  InfoIcon,
  KeyboardIcon,
  LayersIcon,
  LayoutGridIcon,
  LayoutPanelTopIcon,
  LayoutTemplateIcon,
  LetterTextIcon,
  LightbulbIcon,
  ListChecksIcon,
  ListCollapseIcon,
  ListIcon,
  ListTreeIcon,
  LoaderCircleIcon,
  MenuIcon,
  MessageCircleIcon,
  MessageSquareTextIcon,
  MessageSquareWarningIcon,
  MessagesSquareIcon,
  MousePointerClickIcon,
  PaletteIcon,
  PanelBottomIcon,
  PanelLeftIcon,
  PanelRightIcon,
  PanelTopIcon,
  PanelsTopLeftIcon,
  PaperclipIcon,
  PenToolIcon,
  PictureInPicture2Icon,
  RatioIcon,
  RectangleEllipsisIcon,
  RectangleHorizontalIcon,
  RocketIcon,
  ScrollTextIcon,
  SearchIcon,
  SeparatorHorizontalIcon,
  SettingsIcon,
  ShapesIcon,
  SheetIcon,
  Settings2Icon,
  LanguagesIcon,
  SlidersHorizontalIcon,
  SquareCheckIcon,
  SquareChevronDownIcon,
  SquareDashedIcon,
  Table2Icon,
  TagIcon,
  TextCursorIcon,
  TextCursorInputIcon,
  TextSearchIcon,
  ToggleRightIcon,
  TriangleAlertIcon,
  TypeIcon,
  UploadIcon,
} from 'lucide-react';

/**
 * Icons for the docs navigation, shared by the sidebar and the overview cards
 * so a page always shows the same icon. Every entry is unique across the
 * whole sidebar (overview pages, categories, components and blocks).
 */
export type DocsIcon = React.ComponentType<{ className?: string }>;

/** Top-level guide pages. */
const OVERVIEW_ICONS: Record<string, DocsIcon> = {
  introduction: BookMarkedIcon,
  docs: RocketIcon,
  concepts: LightbulbIcon,
  'liquid-glass': Settings2Icon,
  i18n: LanguagesIcon,
  ai: BotIcon,
};

/**
 * Component categories (the `---Name---` separators in
 * `content/docs/components/meta*.json`), keyed by the category's first page
 * slug because separator names are localized.
 */
const CATEGORY_ICONS: Record<string, DocsIcon> = {
  button: MousePointerClickIcon,
  input: TextCursorInputIcon,
  select: ListChecksIcon,
  dialog: LayersIcon,
  sidebar: PanelsTopLeftIcon,
  accordion: LayoutPanelTopIcon,
  toast: BellRingIcon,
  card: ListTreeIcon,
  bubble: MessagesSquareIcon,
};

const COMPONENT_ICONS: Record<string, DocsIcon> = {
  // Buttons
  button: RectangleHorizontalIcon,
  'button-group': GroupIcon,
  toggle: BoldIcon,
  'toggle-group': AlignCenterIcon,
  // Forms
  input: TextCursorIcon,
  'input-group': SearchIcon,
  'input-otp': RectangleEllipsisIcon,
  textarea: LetterTextIcon,
  field: ClipboardListIcon,
  label: TagIcon,
  checkbox: SquareCheckIcon,
  'radio-group': CircleDotIcon,
  switch: ToggleRightIcon,
  slider: SlidersHorizontalIcon,
  questionnaire: ClipboardCheckIcon,
  // Pickers
  select: ChevronsUpDownIcon,
  combobox: TextSearchIcon,
  calendar: CalendarIcon,
  'color-picker': PaletteIcon,
  'icon-picker': ShapesIcon,
  upload: UploadIcon,
  // Overlays & menus
  dialog: AppWindowIcon,
  'alert-dialog': MessageSquareWarningIcon,
  drawer: PanelBottomIcon,
  sheet: PanelRightIcon,
  popover: PictureInPicture2Icon,
  'hover-card': IdCardIcon,
  tooltip: InfoIcon,
  'dropdown-menu': SquareChevronDownIcon,
  'context-menu': EllipsisVerticalIcon,
  command: CommandIcon,
  // Navigation
  sidebar: PanelLeftIcon,
  tabs: PanelTopIcon,
  menubar: MenuIcon,
  'navigation-menu': CompassIcon,
  breadcrumb: ChevronsRightIcon,
  pagination: EllipsisIcon,
  'back-to-top': ArrowUpToLineIcon,
  // Layout
  accordion: ListCollapseIcon,
  collapsible: ChevronsDownUpIcon,
  carousel: GalleryHorizontalIcon,
  resizable: GripVerticalIcon,
  'scroll-area': ScrollTextIcon,
  separator: SeparatorHorizontalIcon,
  'aspect-ratio': RatioIcon,
  direction: ArrowLeftRightIcon,
  // Feedback
  toast: BellIcon,
  alert: TriangleAlertIcon,
  progress: HourglassIcon,
  spinner: LoaderCircleIcon,
  skeleton: SquareDashedIcon,
  empty: InboxIcon,
  // Data display
  card: CreditCardIcon,
  badge: BadgeIcon,
  'glass-text': TypeIcon,
  avatar: CircleUserIcon,
  table: Table2Icon,
  item: ListIcon,
  kbd: KeyboardIcon,
  chart: ChartColumnIcon,
  tree: FolderTreeIcon,
  // Chat & developer
  bubble: MessageCircleIcon,
  message: MessageSquareTextIcon,
  attachment: PaperclipIcon,
  'message-scroller': ArrowDownToLineIcon,
  'code-block': CodeXmlIcon,
  marker: HighlighterIcon,
  trace: ActivityIcon,
};

const BLOCK_ICONS: Record<string, DocsIcon> = {
  'app-bar': DockIcon,
  'chapter-split': BookOpenCheckIcon,
  'data-table': SheetIcon,
  'docs-page': BookOpenTextIcon,
  'file-preview': FileSearchIcon,
  'filter-panel': FunnelIcon,
  'icon-dock': GalleryHorizontalEndIcon,
  'settings-split': SettingsIcon,
  vellum: PenToolIcon,
};

/** Section overview pages (`/docs/components`, `/docs/blocks`). */
export const COMPONENTS_OVERVIEW_ICON: DocsIcon = LayoutGridIcon;
export const BLOCKS_OVERVIEW_ICON: DocsIcon = LayoutTemplateIcon;

function segments(url: string): string[] {
  return url.split(/[?#]/)[0].split('/').filter(Boolean);
}

function lastSegment(url: string): string {
  return segments(url).pop() ?? '';
}

export function getOverviewIcon(url: string): DocsIcon {
  return OVERVIEW_ICONS[lastSegment(url)] ?? BookOpenIcon;
}

export function getComponentIcon(url: string): DocsIcon {
  const slug = lastSegment(url);
  if (slug === 'components') return COMPONENTS_OVERVIEW_ICON;
  return COMPONENT_ICONS[slug] ?? RectangleHorizontalIcon;
}

export function getBlockIcon(url: string): DocsIcon {
  const slug = lastSegment(url);
  if (slug === 'blocks') return BLOCKS_OVERVIEW_ICON;
  return BLOCK_ICONS[slug] ?? BlocksIcon;
}

/** Icon of a component category, from the URL of its first page. */
export function getCategoryIcon(firstPageUrl: string | undefined): DocsIcon {
  return (firstPageUrl && CATEGORY_ICONS[lastSegment(firstPageUrl)]) || FolderIcon;
}

/**
 * Icon for any docs link (`/docs/components/<slug>`, `/docs/blocks/<slug>`,
 * locale prefixes included), or `null` when it is not a component / block page.
 */
export function getDocsLinkIcon(href: string): DocsIcon | null {
  const parts = segments(href);
  const docsIdx = parts.indexOf('docs');
  if (docsIdx === -1) return null;
  const section = parts[docsIdx + 1];
  const slug = parts[docsIdx + 2];
  // Guide pages (`/docs`, `/docs/concepts`…) and section overviews
  if (!section) return OVERVIEW_ICONS.docs;
  if (!slug) {
    if (section === 'components') return COMPONENTS_OVERVIEW_ICON;
    if (section === 'blocks') return BLOCKS_OVERVIEW_ICON;
    return OVERVIEW_ICONS[section] ?? null;
  }
  if (section === 'components') return COMPONENT_ICONS[slug] ?? null;
  if (section === 'blocks') return BLOCK_ICONS[slug] ?? null;
  return null;
}

/** All icons in use, for uniqueness checks. */
export const ALL_DOCS_ICONS = {
  overview: OVERVIEW_ICONS,
  categories: CATEGORY_ICONS,
  components: COMPONENT_ICONS,
  blocks: BLOCK_ICONS,
  sections: {
    components: COMPONENTS_OVERVIEW_ICON,
    blocks: BLOCKS_OVERVIEW_ICON,
  },
};
