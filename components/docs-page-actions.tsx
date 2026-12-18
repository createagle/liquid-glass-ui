'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  CheckIcon,
  ChevronDownIcon,
  ClipboardCopyIcon,
  CopyIcon,
  ExternalLinkIcon,
  FileTextIcon,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DocsPageFooter,
  type DocsPageNavLink,
} from '@/components/blocks/docs-page';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AnthropicIcon,
  CursorIcon,
  OpenAIIcon,
} from '@/components/ai-brand-icons';
import { siteUrl } from '@/lib/shared';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { normalizeLocale, type AppLocale } from '@/lib/i18n';

const ACTION_LABELS: Record<
  AppLocale,
  {
    copyMarkdown: string;
    copied: string;
    open: string;
    viewMarkdown: string;
    openGitHub: string;
    copyPrompt: string;
    openInAI: string;
    promptCopied: string;
    aiPrompt: (url: string) => string;
  }
> = {
  en: {
    copyMarkdown: 'Copy Markdown',
    copied: 'Copied',
    open: 'Open',
    viewMarkdown: 'View Markdown',
    openGitHub: 'Open in GitHub',
    copyPrompt: 'Copy Prompt',
    openInAI: 'Open in AI',
    promptCopied: 'Prompt copied',
    aiPrompt: (url) => `Read ${url}, I want to ask questions about it.`,
  },
  zh: {
    copyMarkdown: '复制 Markdown',
    copied: '已复制',
    open: '打开',
    viewMarkdown: '查看 Markdown',
    openGitHub: '在 GitHub 中查看',
    copyPrompt: '复制提示词',
    openInAI: '在 AI 中打开',
    promptCopied: '提示词已复制',
    aiPrompt: (url) => `阅读 ${url}，我想就其中的内容提问。`,
  },
  ja: {
    copyMarkdown: 'Markdown をコピー',
    copied: 'コピー済み',
    open: '開く',
    viewMarkdown: 'Markdown を表示',
    openGitHub: 'GitHub で開く',
    copyPrompt: 'プロンプトをコピー',
    openInAI: 'AI で開く',
    promptCopied: 'プロンプトをコピーしました',
    aiPrompt: (url) => `${url} を読んで、内容について質問させてください。`,
  },
  ko: {
    copyMarkdown: 'Markdown 복사',
    copied: '복사됨',
    open: '열기',
    viewMarkdown: 'Markdown 보기',
    openGitHub: 'GitHub에서 열기',
    copyPrompt: '프롬프트 복사',
    openInAI: 'AI에서 열기',
    promptCopied: '프롬프트 복사됨',
    aiPrompt: (url) => `${url} 문서를 읽고, 내용에 대해 질문하고 싶어요.`,
  },
  'zh-TW': {
    copyMarkdown: '複製 Markdown',
    copied: '已複製',
    open: '開啟',
    viewMarkdown: '檢視 Markdown',
    openGitHub: '在 GitHub 中檢視',
    copyPrompt: '複製提示詞',
    openInAI: '在 AI 中開啟',
    promptCopied: '提示詞已複製',
    aiPrompt: (url) => `閱讀 ${url}，我想就其中的內容提問。`,
  },
  es: {
    copyMarkdown: 'Copiar Markdown',
    copied: 'Copiado',
    open: 'Abrir',
    viewMarkdown: 'Ver Markdown',
    openGitHub: 'Abrir en GitHub',
    copyPrompt: 'Copiar prompt',
    openInAI: 'Abrir en IA',
    promptCopied: 'Prompt copiado',
    aiPrompt: (url) => `Lee ${url}, quiero hacerte preguntas sobre su contenido.`,
  },
  fr: {
    copyMarkdown: 'Copier le Markdown',
    copied: 'Copié',
    open: 'Ouvrir',
    viewMarkdown: 'Voir le Markdown',
    openGitHub: 'Ouvrir sur GitHub',
    copyPrompt: 'Copier le prompt',
    openInAI: 'Ouvrir dans l’IA',
    promptCopied: 'Prompt copié',
    aiPrompt: (url) => `Lis ${url}, je souhaite poser des questions à ce sujet.`,
  },
  de: {
    copyMarkdown: 'Markdown kopieren',
    copied: 'Kopiert',
    open: 'Öffnen',
    viewMarkdown: 'Markdown anzeigen',
    openGitHub: 'Auf GitHub öffnen',
    copyPrompt: 'Prompt kopieren',
    openInAI: 'In KI öffnen',
    promptCopied: 'Prompt kopiert',
    aiPrompt: (url) => `Lies ${url}, ich möchte Fragen dazu stellen.`,
  },
  pt: {
    copyMarkdown: 'Copiar Markdown',
    copied: 'Copiado',
    open: 'Abrir',
    viewMarkdown: 'Ver Markdown',
    openGitHub: 'Abrir no GitHub',
    copyPrompt: 'Copiar prompt',
    openInAI: 'Abrir na IA',
    promptCopied: 'Prompt copiado',
    aiPrompt: (url) => `Leia ${url}, quero fazer perguntas sobre o conteúdo.`,
  },
  ru: {
    copyMarkdown: 'Копировать Markdown',
    copied: 'Скопировано',
    open: 'Открыть',
    viewMarkdown: 'Открыть Markdown',
    openGitHub: 'Открыть на GitHub',
    copyPrompt: 'Копировать промпт',
    openInAI: 'Открыть в ИИ',
    promptCopied: 'Промпт скопирован',
    aiPrompt: (url) => `Прочитай ${url}, я хочу задать вопросы по этому материалу.`,
  },
  it: {
    copyMarkdown: 'Copia Markdown',
    copied: 'Copiato',
    open: 'Apri',
    viewMarkdown: 'Visualizza Markdown',
    openGitHub: 'Apri su GitHub',
    copyPrompt: 'Copia prompt',
    openInAI: 'Apri nell’IA',
    promptCopied: 'Prompt copiato',
    aiPrompt: (url) => `Leggi ${url}, voglio fare domande sul contenuto.`,
  },
  ar: {
    copyMarkdown: 'نسخ Markdown',
    copied: 'تم النسخ',
    open: 'فتح',
    viewMarkdown: 'عرض Markdown',
    openGitHub: 'فتح على GitHub',
    copyPrompt: 'نسخ المطالبة',
    openInAI: 'فتح في الذكاء الاصطناعي',
    promptCopied: 'تم نسخ المطالبة',
    aiPrompt: (url) => `اقرأ ${url}، أريد طرح أسئلة حول محتواه.`,
  },
};

export function DocsPageActions({
  markdownUrl,
  githubUrl,
}: {
  markdownUrl: string;
  githubUrl: string;
}) {
  const { locale } = useI18n();
  const t = ACTION_LABELS[normalizeLocale(locale)];

  // AI chats read the page themselves: the prompt needs its public, absolute URL.
  const prompt = t.aiPrompt(`${siteUrl}${markdownUrl}`);
  const aiLinks = [
    {
      title: 'ChatGPT',
      href: `https://chatgpt.com/?${new URLSearchParams({ prompt, hints: 'search' })}`,
      icon: OpenAIIcon,
    },
    {
      title: 'Claude',
      href: `https://claude.ai/new?${new URLSearchParams({ q: prompt })}`,
      icon: AnthropicIcon,
    },
    {
      title: 'Cursor',
      href: `https://cursor.com/link/prompt?${new URLSearchParams({ text: prompt })}`,
      icon: CursorIcon,
    },
  ];
  const [copied, setCopied] = React.useState<false | 'markdown' | 'prompt'>(false);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch(markdownUrl);
      const text = await res.text();
      await navigator.clipboard.writeText(text);
      setCopied('markdown');
    } catch {
      // Ignore clipboard / fetch errors
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied('prompt');
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="flex flex-row flex-wrap items-center gap-2 border-b border-border/70 pb-6">
      <Button
        glass={false}
        surface="over-glass"
        variant="secondary"
        size="sm"
        disabled={loading}
        onClick={handleCopy}
        className="gap-1.5"
      >
        {copied ? (
          <>
            <CheckIcon className="size-3.5 text-emerald-500" />
            <span>{copied === 'prompt' ? t.promptCopied : t.copied}</span>
          </>
        ) : (
          <>
            <CopyIcon className="size-3.5" />
            <span>{t.copyMarkdown}</span>
          </>
        )}
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              glass={false}
              surface="over-glass"
              variant="secondary"
              size="sm"
              className="gap-1"
            />
          }
        >
          <span>{t.open}</span>
          <ChevronDownIcon className="size-3.5 opacity-70" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem
            render={
              <a href={markdownUrl} target="_blank" rel="noreferrer noopener" />
            }
          >
            <FileTextIcon className="size-4" />
            <span>{t.viewMarkdown}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            render={
              <a href={githubUrl} target="_blank" rel="noreferrer noopener" />
            }
          >
            <ExternalLinkIcon className="size-4" />
            <span>{t.openGitHub}</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCopyPrompt}>
            <ClipboardCopyIcon className="size-4" />
            <span>{t.copyPrompt}</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>{t.openInAI}</DropdownMenuLabel>
            {aiLinks.map(({ title, href, icon: Icon }) => (
              <DropdownMenuItem
                key={title}
                render={
                  <a href={href} target="_blank" rel="noreferrer noopener" />
                }
              >
                <Icon className="size-4" />
                <span>{title}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function DocsPageFooterClient({
  previous,
  next,
}: {
  previous?: DocsPageNavLink;
  next?: DocsPageNavLink;
}) {
  return (
    <DocsPageFooter previous={previous} next={next} linkComponent={Link} />
  );
}
