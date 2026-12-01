'use client';

import * as React from 'react';
import {
  ArrowUpIcon,
  FileTextIcon,
  ImageIcon,
  MusicIcon,
  PlusIcon,
  RotateCwIcon,
  XIcon,
} from 'lucide-react';
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from '@/components/ui/attachment';
import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
} from '@/components/ui/bubble';
import { Card } from '@/components/ui/card';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
} from '@/components/ui/input-group';
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '@/components/ui/message';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller';
import { Spinner } from '@/components/ui/spinner';

/* -------------------------------------------------------------------------- */
/* Bubble                                                                     */
/* -------------------------------------------------------------------------- */

export function BubbleDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <BubbleGroup>
        <Bubble glass={glass} variant="secondary">
          <BubbleContent>Want to visit the Liquid Glass exhibit this weekend?</BubbleContent>
        </Bubble>
        <Bubble glass={glass} variant="secondary">
          <BubbleContent>Heard there is a full refraction wall ✨</BubbleContent>
          <BubbleReactions side="top" align="end">
            ❤️
          </BubbleReactions>
        </Bubble>
      </BubbleGroup>
      <BubbleGroup>
        <Bubble glass={glass} variant="default" align="end">
          <BubbleContent>Sounds great! How about Saturday afternoon?</BubbleContent>
        </Bubble>
        <Bubble glass={glass} variant="default" align="end">
          <BubbleContent>I&apos;ll send over the new photos too</BubbleContent>
          <BubbleReactions side="bottom" align="start">
            👍 2
          </BubbleReactions>
        </Bubble>
      </BubbleGroup>
    </div>
  );
}

export function BubbleVariantsDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Bubble glass={glass} variant="default" align="end">
        <BubbleContent>default · Outgoing message (accent)</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="secondary">
        <BubbleContent>secondary · Incoming message</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="muted">
        <BubbleContent>muted · Subtle fill</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="tinted" align="end">
        <BubbleContent>tinted · Accent tint</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="outline">
        <BubbleContent>outline · Hairline border</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="destructive" align="end">
        <BubbleContent>destructive · Not delivered</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="ghost">
        <BubbleContent>
          ghost · Borderless full-width text, ideal for long AI responses.
        </BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="secondary">
        <BubbleContent render={<button type="button" />}>
          Interactive bubble (rendered as button)
        </BubbleContent>
      </Bubble>
    </div>
  );
}

export function BubbleGlassDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <BubbleGroup>
        <Bubble variant="secondary" glass={glass}>
          <BubbleContent>Incoming bubbles adapt to the backdrop behind them</BubbleContent>
        </Bubble>
        <Bubble variant="secondary" glass={glass}>
          <BubbleContent>Looks great over colorful wallpapers</BubbleContent>
          <BubbleReactions side="top">😮</BubbleReactions>
        </Bubble>
      </BubbleGroup>
      <Bubble variant="outline" glass={glass}>
        <BubbleContent>Outline glass bubble with hairline border</BubbleContent>
      </Bubble>
      <BubbleGroup>
        <Bubble variant="default" align="end" glass={glass}>
          <BubbleContent>Sent messages keep a crisp accent fill</BubbleContent>
        </Bubble>
        <Bubble variant="default" align="end" glass={glass}>
          <BubbleContent>Always clear and legible 👀</BubbleContent>
        </Bubble>
      </BubbleGroup>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Message                                                                    */
/* -------------------------------------------------------------------------- */

export function MessageDemo({ glass = true }: { glass?: boolean }) {
  return (
    <MessageGroup className="w-full max-w-md">
      <Message>
        <MessageAvatar>EL</MessageAvatar>
        <MessageContent>
          <MessageHeader>Elena Lin</MessageHeader>
          <Bubble glass={glass} variant="secondary">
            <BubbleContent>Updated the design specs—take a look when you can</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar>EL</MessageAvatar>
        <MessageContent>
          <Bubble glass={glass} variant="secondary">
            <BubbleContent>Mostly refined the sidebar and toolbar glass materials</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar className="bg-[linear-gradient(180deg,#ffb347,#ff8a3d)]">
          NZ
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>Noah Zhou</MessageHeader>
          <Bubble glass={glass} variant="secondary">
            <BubbleContent>Got it, I&apos;ll review this afternoon</BubbleContent>
            <BubbleReactions side="top" align="end">
              👍
            </BubbleReactions>
          </Bubble>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageAvatar className="bg-[linear-gradient(180deg,#5ac8fa,#0088ff)]">
          ME
        </MessageAvatar>
        <MessageContent>
          <Bubble glass={glass} variant="default">
            <BubbleContent>Sounds good, I&apos;ll merge the toolbar PR first</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageAvatar className="bg-[linear-gradient(180deg,#5ac8fa,#0088ff)]">
          ME
        </MessageAvatar>
        <MessageContent>
          <Bubble glass={glass} variant="default">
            <BubbleContent>Will share the preview link shortly</BubbleContent>
          </Bubble>
          <MessageFooter>Read 2:32 PM</MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  );
}

/* -------------------------------------------------------------------------- */
/* Attachment                                                                 */
/* -------------------------------------------------------------------------- */

export function AttachmentDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Attachment glass={glass}>
        <AttachmentMedia>
          <FileTextIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>Design Spec v27.pdf</AttachmentTitle>
          <AttachmentDescription>PDF Document · 2.4 MB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Remove">
            <XIcon />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <Attachment glass={glass} state="uploading">
        <AttachmentMedia>
          <Spinner />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>Screen Recording 2026-11-29.mov</AttachmentTitle>
          <AttachmentDescription>Uploading · 64%</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <Attachment glass={glass} state="error">
        <AttachmentMedia>
          <MusicIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>Voice Memo.m4a</AttachmentTitle>
          <AttachmentDescription>Upload failed, tap to retry</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Retry">
            <RotateCwIcon />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <Attachment glass={glass} state="idle">
        <AttachmentTrigger aria-label="Add attachment" />
        <AttachmentMedia>
          <PlusIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>Add Attachment</AttachmentTitle>
          <AttachmentDescription>Drop files here or click to browse</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
    </div>
  );
}

const PHOTO_GRADIENTS = [
  'from-sky-400 via-cyan-300 to-emerald-300',
  'from-rose-400 via-orange-300 to-amber-200',
  'from-violet-500 via-fuchsia-400 to-pink-300',
];

export function AttachmentGalleryDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <AttachmentGroup>
        {PHOTO_GRADIENTS.map((gradient, index) => (
          <Attachment glass={glass} key={gradient} orientation="vertical">
            <AttachmentTrigger aria-label={`View photo ${index + 1}`} />
            <AttachmentMedia variant="image">
              <div className={`size-full bg-gradient-to-br ${gradient}`} />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>IMG_{2701 + index}.HEIC</AttachmentTitle>
              <AttachmentDescription>3.1 MB</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
        ))}
      </AttachmentGroup>
      <div className="flex flex-wrap items-center gap-2">
        <Attachment glass={glass} size="sm">
          <AttachmentMedia>
            <ImageIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>sm · Screenshot.png</AttachmentTitle>
          </AttachmentContent>
        </Attachment>
        <Attachment glass={glass} size="xs">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>xs · Notes.txt</AttachmentTitle>
          </AttachmentContent>
        </Attachment>
      </div>
    </div>
  );
}

const COMPOSER_FILES = [
  { name: 'Q4 Report.key', meta: 'Keynote · 18 MB', icon: FileTextIcon },
  { name: 'Cover.png', meta: 'PNG Image · 1.2 MB', icon: ImageIcon },
];

export function AttachmentComposerDemo({ glass = true }: { glass?: boolean }) {
  const [files, setFiles] = React.useState(COMPOSER_FILES);

  return (
    <InputGroup glass={glass} className="w-full max-w-md">
      {files.length > 0 ? (
        <InputGroupAddon align="block-start" className="px-2.5 pt-2.5 md:px-2 md:pt-2">
          <AttachmentGroup className="w-full">
            {files.map((file) => (
              <Attachment glass={glass} key={file.name} size="sm">
                <AttachmentMedia>
                  <file.icon />
                </AttachmentMedia>
                <AttachmentContent>
                  <AttachmentTitle>{file.name}</AttachmentTitle>
                  <AttachmentDescription>{file.meta}</AttachmentDescription>
                </AttachmentContent>
                <AttachmentActions>
                  <AttachmentAction
                    aria-label={`Remove ${file.name}`}
                    onClick={() =>
                      setFiles((current) =>
                        current.filter((item) => item.name !== file.name)
                      )
                    }
                  >
                    <XIcon />
                  </AttachmentAction>
                </AttachmentActions>
              </Attachment>
            ))}
          </AttachmentGroup>
        </InputGroupAddon>
      ) : null}
      <InputGroupTextarea placeholder="iMessage" rows={2} />
      <InputGroupAddon align="block-end" className="justify-between">
        <InputGroupButton
          size="icon-xs"
          aria-label="Add attachment"
          onClick={() => setFiles(COMPOSER_FILES)}
        >
          <PlusIcon />
        </InputGroupButton>
        <InputGroupButton variant="default" size="icon-xs" aria-label="Send">
          <ArrowUpIcon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}

/* -------------------------------------------------------------------------- */
/* MessageScroller                                                            */
/* -------------------------------------------------------------------------- */

interface ChatEntry {
  id: string;
  mine: boolean;
  text: string;
}

const SEED_CONVERSATION: [mine: boolean, text: string][] = [
  [false, 'Hey! Are the Liquid Glass chat components ready?'],
  [true, 'Just finished—bubbles, messages, attachments, and scroller are all tuned to Messages.'],
  [true, 'Outgoing bubbles use the accent color and incoming ones use system gray.'],
  [false, 'What about over wallpapers?'],
  [true, 'Just pass glass and incoming bubbles switch to Liquid Glass.'],
  [false, 'Anything special about the scroller?'],
  [true, 'When you scroll up, a floating glass button appears at the bottom.'],
  [true, 'Tap it to jump straight back to the latest message.'],
  [false, 'Did you tune dark mode too?'],
  [true, 'Yes, incoming bubbles use #262629 in dark mode.'],
  [false, 'Awesome 👍 Let me try sending a message below'],
];

const AUTO_REPLIES = ['Got it!', 'Sounds good 👌', 'Makes sense', 'Sure, I will reply shortly'];

export function MessageScrollerDemo({ glass = true }: { glass?: boolean }) {
  const [entries, setEntries] = React.useState<ChatEntry[]>(() =>
    SEED_CONVERSATION.map(([mine, text], index) => ({
      id: `seed-${index}`,
      mine,
      text,
    }))
  );
  const [draft, setDraft] = React.useState('');
  const replyIndex = React.useRef(0);
  const replyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (replyTimer.current) clearTimeout(replyTimer.current);
    },
    []
  );

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    setEntries((current) => [
      ...current,
      { id: `me-${Date.now()}`, mine: true, text },
    ]);
    if (replyTimer.current) clearTimeout(replyTimer.current);
    replyTimer.current = setTimeout(() => {
      const reply = AUTO_REPLIES[replyIndex.current % AUTO_REPLIES.length];
      replyIndex.current += 1;
      setEntries((current) => [
        ...current,
        { id: `them-${Date.now()}`, mine: false, text: reply },
      ]);
    }, 900);
  };

  return (
    <Card
      glass={glass}
      className="h-[440px] w-full max-w-md gap-0 py-0 md:h-[400px]"
    >
      <MessageScrollerProvider autoScroll defaultScrollPosition="end">
        <MessageScroller className="flex-1">
          <MessageScrollerViewport aria-label="Conversation">
            <MessageScrollerContent className="gap-3 px-3 py-4 md:gap-2.5">
              {entries.map((entry) => (
                <MessageScrollerItem key={entry.id} messageId={entry.id}>
                  <Message align={entry.mine ? 'end' : 'start'}>
                    {entry.mine ? (
                      <MessageAvatar className="bg-[linear-gradient(180deg,#5ac8fa,#0088ff)]">
                        ME
                      </MessageAvatar>
                    ) : (
                      <MessageAvatar>EL</MessageAvatar>
                    )}
                    <MessageContent>
                      <Bubble variant={entry.mine ? 'default' : 'secondary'}>
                        <BubbleContent>{entry.text}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
      <form
        className="border-t border-black/[0.06] p-2.5 dark:border-white/[0.08]"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <InputGroup>
          <InputGroupInput
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="iMessage"
            aria-label="Message"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="submit"
              variant="default"
              size="icon-xs"
              aria-label="Send"
              disabled={!draft.trim()}
            >
              <ArrowUpIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </Card>
  );
}
