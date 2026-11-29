'use client';

import * as React from 'react';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';

export function FieldLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  return (
    <form
      className="w-full max-w-md"
      onSubmit={(e) => e.preventDefault()}
    >
      <FieldSet>
        <FieldLegend>Apple 账户</FieldLegend>
        <FieldDescription>用于登录 iCloud、App Store 与所有 Apple 服务。</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor={`${uid}-field-name`}>姓名</FieldLabel>
            <Input glass={glass} id={`${uid}-field-name`} placeholder="Tim Apple" autoComplete="name" />
          </Field>
          <Field data-invalid="true">
            <FieldLabel htmlFor={`${uid}-field-email`}>电子邮件</FieldLabel>
            <Input glass={glass}
              id={`${uid}-field-email`}
              type="email"
              defaultValue="tim@"
              aria-invalid
            />
            <FieldError>请输入有效的电子邮件地址。</FieldError>
          </Field>
          <FieldSeparator>偏好设置</FieldSeparator>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor={`${uid}-field-sync`}>iCloud 同步</FieldLabel>
              <FieldDescription>在所有设备间同步照片与文稿。</FieldDescription>
            </FieldContent>
            <Switch glass={glass} id={`${uid}-field-sync`} defaultChecked />
          </Field>
          <Field orientation="horizontal">
            <Checkbox glass={glass} id={`${uid}-field-news`} defaultChecked />
            <FieldLabel htmlFor={`${uid}-field-news`} className="font-normal">
              接收 Apple 新闻与优惠
            </FieldLabel>
          </Field>
          <Field orientation="horizontal" className="justify-end">
            <Button glass={glass} variant="secondary" type="button">
              取消
            </Button>
            <Button glass={glass} type="submit">继续</Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}

export function FieldChoiceCardDemo({ glass = true }: { glass?: boolean }) {
  return (
    <FieldSet className="w-full max-w-md">
      <FieldLegend variant="label">iCloud+ 存储方案</FieldLegend>
      <RadioGroup glass={glass} defaultValue="200">
        {[
          { value: '50', title: '50 GB', desc: '适合个人照片与文稿' },
          { value: '200', title: '200 GB', desc: '可与最多 5 位家人共享' },
          { value: '2000', title: '2 TB', desc: '适合大量 4K 视频与资料库' },
        ].map((plan) => (
          <FieldLabel key={plan.value} htmlFor={`plan-${plan.value}`}>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>{plan.title}</FieldTitle>
                <FieldDescription>{plan.desc}</FieldDescription>
              </FieldContent>
              <RadioGroupItem value={plan.value} id={`plan-${plan.value}`} />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}

export function LabelDemo() {
  const uid = React.useId();
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <div className="flex items-center gap-2.5">
        <Checkbox id={`${uid}-label-terms`} />
        <Label htmlFor={`${uid}-label-terms`}>我已阅读并同意条款</Label>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${uid}-label-device`}>设备名称</Label>
        <Input id={`${uid}-label-device`} defaultValue="我的 MacBook Pro" />
      </div>
    </div>
  );
}
