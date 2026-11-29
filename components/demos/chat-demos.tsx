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
          <BubbleContent>周末一起去看液态玻璃展吗？</BubbleContent>
        </Bubble>
        <Bubble glass={glass} variant="secondary">
          <BubbleContent>听说现场有整面折射墙 ✨</BubbleContent>
          <BubbleReactions side="top" align="end">
            ❤️
          </BubbleReactions>
        </Bubble>
      </BubbleGroup>
      <BubbleGroup>
        <Bubble glass={glass} variant="default" align="end">
          <BubbleContent>好呀！周六下午怎么样？</BubbleContent>
        </Bubble>
        <Bubble glass={glass} variant="default" align="end">
          <BubbleContent>我顺便把新拍的照片发你</BubbleContent>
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
        <BubbleContent>default · 发送的消息（强调色）</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="secondary">
        <BubbleContent>secondary · 收到的消息</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="muted">
        <BubbleContent>muted · 次要填充</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="tinted" align="end">
        <BubbleContent>tinted · 强调色浅底</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="outline">
        <BubbleContent>outline · 细描边</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="destructive" align="end">
        <BubbleContent>destructive · 未能送达</BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="ghost">
        <BubbleContent>
          ghost · 无底色的整行文字，适合 AI 回复等长内容，宽度可铺满整行。
        </BubbleContent>
      </Bubble>
      <Bubble glass={glass} variant="secondary">
        <BubbleContent render={<button type="button" />}>
          可点击气泡（render 为 button）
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
          <BubbleContent>聊天背景上的气泡会变成液态玻璃</BubbleContent>
        </Bubble>
        <Bubble variant="secondary" glass={glass}>
          <BubbleContent>拖动左侧「玻璃通透度」看看变化</BubbleContent>
          <BubbleReactions side="top">😮</BubbleReactions>
        </Bubble>
      </BubbleGroup>
      <Bubble variant="outline" glass={glass}>
        <BubbleContent>outline 玻璃气泡带一圈细描边</BubbleContent>
      </Bubble>
      <BubbleGroup>
        <Bubble variant="default" align="end" glass={glass}>
          <BubbleContent>发送的气泡保持实色强调色</BubbleContent>
        </Bubble>
        <Bubble variant="default" align="end" glass={glass}>
          <BubbleContent>这样始终清晰可读 👀</BubbleContent>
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
        <MessageAvatar>林</MessageAvatar>
        <MessageContent>
          <MessageHeader>林晓</MessageHeader>
          <Bubble glass={glass} variant="secondary">
            <BubbleContent>设计稿更新了，大家看一下</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar>林</MessageAvatar>
        <MessageContent>
          <Bubble glass={glass} variant="secondary">
            <BubbleContent>主要改了侧边栏和工具栏的玻璃材质</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar className="bg-[linear-gradient(180deg,#ffb347,#ff8a3d)]">
          周
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>周宁</MessageHeader>
          <Bubble glass={glass} variant="secondary">
            <BubbleContent>收到，我下午过一遍</BubbleContent>
            <BubbleReactions side="top" align="end">
              👍
            </BubbleReactions>
          </Bubble>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageAvatar className="bg-[linear-gradient(180deg,#5ac8fa,#0088ff)]">
          我
        </MessageAvatar>
        <MessageContent>
          <Bubble glass={glass} variant="default">
            <BubbleContent>好的，我先合并 Toolbar 那部分</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageAvatar className="bg-[linear-gradient(180deg,#5ac8fa,#0088ff)]">
          我
        </MessageAvatar>
        <MessageContent>
          <Bubble glass={glass} variant="default">
            <BubbleContent>晚点发预览链接</BubbleContent>
          </Bubble>
          <MessageFooter>已读 14:32</MessageFooter>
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
          <AttachmentTitle>设计规范 v27.pdf</AttachmentTitle>
          <AttachmentDescription>PDF 文稿 · 2.4 MB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="移除">
            <XIcon />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <Attachment glass={glass} state="uploading">
        <AttachmentMedia>
          <Spinner />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>屏幕录制 2026-11-29.mov</AttachmentTitle>
          <AttachmentDescription>正在上传 · 64%</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <Attachment glass={glass} state="error">
        <AttachmentMedia>
          <MusicIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>语音备忘录.m4a</AttachmentTitle>
          <AttachmentDescription>上传失败，请重试</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="重试">
            <RotateCwIcon />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <Attachment glass={glass} state="idle">
        <AttachmentTrigger aria-label="添加附件" />
        <AttachmentMedia>
          <PlusIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>添加附件</AttachmentTitle>
          <AttachmentDescription>拖入文件或点击选择</AttachmentDescription>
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
            <AttachmentTrigger aria-label={`查看照片 ${index + 1}`} />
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
            <AttachmentTitle>sm · 截图.png</AttachmentTitle>
          </AttachmentContent>
        </Attachment>
        <Attachment glass={glass} size="xs">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>xs · 备注.txt</AttachmentTitle>
          </AttachmentContent>
        </Attachment>
      </div>
    </div>
  );
}

const COMPOSER_FILES = [
  { name: '季度报告.key', meta: 'Keynote · 18 MB', icon: FileTextIcon },
  { name: '封面.png', meta: 'PNG 图像 · 1.2 MB', icon: ImageIcon },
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
                    aria-label={`移除 ${file.name}`}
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
      <InputGroupTextarea placeholder="iMessage 信息" rows={2} />
      <InputGroupAddon align="block-end" className="justify-between">
        <InputGroupButton
          size="icon-xs"
          aria-label="添加附件"
          onClick={() => setFiles(COMPOSER_FILES)}
        >
          <PlusIcon />
        </InputGroupButton>
        <InputGroupButton variant="default" size="icon-xs" aria-label="发送">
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
  [false, '在吗？液态玻璃组件库的聊天组件做好了吗'],
  [true, '刚改完，气泡、消息、附件和滚动容器都按「信息」App 调过了'],
  [true, '发送的气泡用强调色，收到的是系统灰'],
  [false, '放到壁纸上呢？'],
  [true, '传 glass 就行，收到的气泡会变成液态玻璃'],
  [false, '那这个滚动容器有什么特别的？'],
  [true, '往上翻的时候，底部会浮出一个玻璃按钮'],
  [true, '点一下就回到最新消息'],
  [false, '深色模式也调过了吗？'],
  [true, '调过了，收到的气泡在深色下是 #262629'],
  [false, '完美 👍 我在下面试试发消息'],
];

const AUTO_REPLIES = ['收到！', '好的 👌', '明白了', '没问题，稍后回复你'];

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
    <div className="flex h-[440px] w-full max-w-md flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_14px_38px_-10px_rgba(0,0,0,0.16),0_0_0_0.5px_rgba(0,0,0,0.08)] md:h-[400px] md:rounded-[16px] dark:bg-[#1c1c1e] dark:shadow-[0_18px_44px_-10px_rgba(0,0,0,0.58),0_0_0_0.5px_rgba(255,255,255,0.12)]">
      <MessageScrollerProvider autoScroll defaultScrollPosition="end">
        <MessageScroller className="flex-1">
          <MessageScrollerViewport aria-label="对话记录">
            <MessageScrollerContent className="gap-3 px-3 py-4 md:gap-2.5">
              {entries.map((entry) => (
                <MessageScrollerItem key={entry.id} messageId={entry.id}>
                  <Message align={entry.mine ? 'end' : 'start'}>
                    {entry.mine ? (
                      <MessageAvatar className="bg-[linear-gradient(180deg,#5ac8fa,#0088ff)]">
                        我
                      </MessageAvatar>
                    ) : (
                      <MessageAvatar>林</MessageAvatar>
                    )}
                    <MessageContent>
                      <Bubble glass={glass} variant={entry.mine ? 'default' : 'secondary'}>
                        <BubbleContent>{entry.text}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton glass={glass} />
        </MessageScroller>
      </MessageScrollerProvider>
      <form
        className="border-t border-black/[0.06] p-2.5 dark:border-white/[0.08]"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <InputGroup glass={glass}>
          <InputGroupInput
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="iMessage 信息"
            aria-label="输入消息"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="submit"
              variant="default"
              size="icon-xs"
              aria-label="发送"
              disabled={!draft.trim()}
            >
              <ArrowUpIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  );
}
