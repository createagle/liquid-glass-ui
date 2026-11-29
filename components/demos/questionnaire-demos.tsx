'use client';

import * as React from 'react';
import { CheckCircle2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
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
} from '@/components/ui/questionnaire';

function SurveyQuestions() {
  return (
    <>
      <QuestionnaireProgress
        render={(props, state) => (
          <div {...props}>
            第 {state.current} / {state.total} 题
          </div>
        )}
      />
      <QuestionnaireItem name="platform" required>
        <QuestionnaireTitle>你主要在哪个平台使用 Apple Liquid UI？</QuestionnaireTitle>
        <QuestionnaireDescription>按 A / B / C 可直接选择。</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="macos">
            macOS 桌面端
            <QuestionnaireChoiceDescription>
              悬浮菜单、紧凑密度与键盘操作
            </QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
          <QuestionnaireChoice value="ios">
            iOS 移动端
            <QuestionnaireChoiceDescription>
              底部 Drawer、44pt 触控热区
            </QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
          <QuestionnaireChoice value="both">两端都用</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError>请选择一个平台</QuestionnaireError>
      </QuestionnaireItem>
      <QuestionnaireItem name="components" multiple required>
        <QuestionnaireTitle>你最常用哪些组件？</QuestionnaireTitle>
        <QuestionnaireDescription>可多选。</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="button">Button 按钮</QuestionnaireChoice>
          <QuestionnaireChoice value="dialog">Dialog 对话框</QuestionnaireChoice>
          <QuestionnaireChoice value="tabs">Tabs 标签页</QuestionnaireChoice>
          <QuestionnaireChoice value="sheet">Sheet 侧边面板</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError>至少选择一个组件</QuestionnaireError>
      </QuestionnaireItem>
      <QuestionnaireItem name="wish">
        <QuestionnaireTitle>还希望增加哪些组件？</QuestionnaireTitle>
        <QuestionnaireDescription>选填，可以直接跳过。</QuestionnaireDescription>
        <QuestionnaireInput placeholder="例如：日期范围选择器" />
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious>上一题</QuestionnairePrevious>
        <QuestionnaireSkip>跳过</QuestionnaireSkip>
        <QuestionnaireNext>下一题</QuestionnaireNext>
        <QuestionnaireSubmit>提交</QuestionnaireSubmit>
      </QuestionnaireActions>
    </>
  );
}

function SurveyDone({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <CheckCircle2Icon className="size-10 text-(--apple-green) md:size-8" />
      <p className="text-[17px] font-semibold md:text-[15px]">感谢你的反馈</p>
      <Button variant="secondary" size="sm" onClick={onRestart}>
        重新填写
      </Button>
    </div>
  );
}

export function QuestionnaireDemo() {
  const [done, setDone] = React.useState(false);
  const [round, setRound] = React.useState(0);

  return (
    <div className="w-full max-w-md">
      {done ? (
        <SurveyDone
          onRestart={() => {
            setDone(false);
            setRound((value) => value + 1);
          }}
        />
      ) : (
        <Questionnaire
          key={round}
          shortcuts="letters"
          onSubmit={(event) => {
            event.preventDefault();
            setDone(true);
          }}
        >
          <SurveyQuestions />
        </Questionnaire>
      )}
    </div>
  );
}

export function QuestionnaireCardDemo({ glass = true }: { glass?: boolean }) {
  const [done, setDone] = React.useState(false);
  const [round, setRound] = React.useState(0);

  return (
    <Card glass={glass} className="w-full max-w-md">
      <CardHeader>
        <CardTitle>使用体验调查</CardTitle>
        <CardDescription>
          放在玻璃卡片中时，选项与输入框自动切换为 Over-Glass 样式
        </CardDescription>
      </CardHeader>
      <CardContent>
        {done ? (
          <SurveyDone
            onRestart={() => {
              setDone(false);
              setRound((value) => value + 1);
            }}
          />
        ) : (
          <Questionnaire
            key={round}
            shortcuts="letters"
            onSubmit={(event) => {
              event.preventDefault();
              setDone(true);
            }}
          >
            <SurveyQuestions />
          </Questionnaire>
        )}
      </CardContent>
    </Card>
  );
}
