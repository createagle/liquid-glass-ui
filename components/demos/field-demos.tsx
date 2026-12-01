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
        <FieldLegend>Apple Account</FieldLegend>
        <FieldDescription>Used for iCloud, App Store, and all Apple services.</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor={`${uid}-field-name`}>Full Name</FieldLabel>
            <Input glass={glass} id={`${uid}-field-name`} placeholder="Tim Apple" autoComplete="name" />
          </Field>
          <Field data-invalid="true">
            <FieldLabel htmlFor={`${uid}-field-email`}>Email</FieldLabel>
            <Input
              glass={glass}
              id={`${uid}-field-email`}
              type="email"
              defaultValue="tim@"
              aria-invalid
            />
            <FieldError>Please enter a valid email address.</FieldError>
          </Field>
          <FieldSeparator>Preferences</FieldSeparator>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor={`${uid}-field-sync`}>iCloud Sync</FieldLabel>
              <FieldDescription>Sync photos and documents across devices.</FieldDescription>
            </FieldContent>
            <Switch glass={glass} id={`${uid}-field-sync`} defaultChecked />
          </Field>
          <Field orientation="horizontal">
            <Checkbox glass={glass} id={`${uid}-field-news`} defaultChecked />
            <FieldLabel htmlFor={`${uid}-field-news`} className="font-normal">
              Receive Apple news and updates
            </FieldLabel>
          </Field>
          <Field orientation="horizontal" className="justify-end">
            <Button glass={glass} variant="secondary" type="button">
              Cancel
            </Button>
            <Button glass={glass} type="submit">Continue</Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}

export function FieldChoiceCardDemo({ glass = true }: { glass?: boolean }) {
  return (
    <FieldSet className="w-full max-w-md">
      <FieldLegend variant="label">iCloud+ Storage Plan</FieldLegend>
      <RadioGroup glass={glass} defaultValue="200">
        {[
          { value: '50', title: '50 GB', desc: 'Great for personal photos and documents' },
          { value: '200', title: '200 GB', desc: 'Share with up to 5 family members' },
          { value: '2000', title: '2 TB', desc: 'Ideal for 4K video and large libraries' },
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
        <Label htmlFor={`${uid}-label-terms`}>I agree to the Terms of Service</Label>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${uid}-label-device`}>Device Name</Label>
        <Input id={`${uid}-label-device`} defaultValue="My MacBook Pro" />
      </div>
    </div>
  );
}
