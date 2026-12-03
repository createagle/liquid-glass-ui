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
            Question {state.current} of {state.total}
          </div>
        )}
      />
      <QuestionnaireItem name="platform" required>
        <QuestionnaireTitle>Which platform do you mainly build for?</QuestionnaireTitle>
        <QuestionnaireDescription>Press A, B, or C to select.</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="macos">
            macOS Desktop
            <QuestionnaireChoiceDescription>
              Floating menus, compact density, and keyboard shortcuts
            </QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
          <QuestionnaireChoice value="ios">
            iOS Mobile
            <QuestionnaireChoiceDescription>
              Bottom Drawer and 44pt touch targets
            </QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
          <QuestionnaireChoice value="both">Both Desktop &amp; Mobile</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError>Please select a platform</QuestionnaireError>
      </QuestionnaireItem>
      <QuestionnaireItem name="components" multiple required>
        <QuestionnaireTitle>Which components do you use most?</QuestionnaireTitle>
        <QuestionnaireDescription>Select all that apply.</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="button">Button</QuestionnaireChoice>
          <QuestionnaireChoice value="dialog">Dialog</QuestionnaireChoice>
          <QuestionnaireChoice value="tabs">Tabs</QuestionnaireChoice>
          <QuestionnaireChoice value="sheet">Sheet</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError>Select at least one component</QuestionnaireError>
      </QuestionnaireItem>
      <QuestionnaireItem name="wish">
        <QuestionnaireTitle>Any components you would like us to add?</QuestionnaireTitle>
        <QuestionnaireDescription>Optional—feel free to skip.</QuestionnaireDescription>
        <QuestionnaireInput placeholder="e.g. Date Range Picker" />
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious>Previous</QuestionnairePrevious>
        <QuestionnaireSkip>Skip</QuestionnaireSkip>
        <QuestionnaireNext>Next</QuestionnaireNext>
        <QuestionnaireSubmit>Submit</QuestionnaireSubmit>
      </QuestionnaireActions>
    </>
  );
}

function SurveyDone({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <CheckCircle2Icon className="size-10 text-(--liquid-green) md:size-8" />
      <p className="text-[17px] font-semibold md:text-[15px]">Thanks for your feedback</p>
      <Button variant="secondary" size="sm" onClick={onRestart}>
        Start Over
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
        <CardTitle>Experience Survey</CardTitle>
        <CardDescription>
          Help us improve Liquid Glass UI.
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
