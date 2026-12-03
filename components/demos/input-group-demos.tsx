'use client';

import * as React from 'react';
import {
  ArrowUpIcon,
  CopyIcon,
  GlobeIcon,
  LockIcon,
  MicIcon,
  SearchIcon,
  XIcon,
} from 'lucide-react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group';
import { Kbd } from '@/components/ui/kbd';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function InputGroupLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [query, setQuery] = React.useState('Liquid Glass');

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <InputGroup glass={glass}>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          placeholder="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <InputGroupAddon align="inline-end">
          {query ? (
            <InputGroupButton
              size="icon-xs"
              aria-label="Clear"
              onClick={() => setQuery('')}
            >
              <XIcon />
            </InputGroupButton>
          ) : (
            <MicIcon />
          )}
        </InputGroupAddon>
      </InputGroup>
      <InputGroup glass={glass}>
        <InputGroupAddon>
          <LockIcon />
        </InputGroupAddon>
        <InputGroupInput defaultValue="apple.com/design" aria-label="URL" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label="Copy link">
            <CopyIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

export function InputGroupAddonsDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <InputGroup glass={glass}>
        <InputGroupAddon>
          <InputGroupText dir="ltr">https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="example.com" />
        <InputGroupAddon align="inline-end">
          <GlobeIcon />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup glass={glass}>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput placeholder="Quick open…" />
        <InputGroupAddon align="inline-end">
          <Kbd>⌘K</Kbd>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup glass={glass} size="sm">
        <InputGroupInput placeholder="0.00" inputMode="decimal" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup glass={glass}>
        <InputGroupInput placeholder="Invalid input" aria-invalid defaultValue="hello@" />
      </InputGroup>
    </div>
  );
}

export function InputGroupTextareaDemo({ glass = true }: { glass?: boolean }) {
  return (
    <InputGroup glass={glass} className="w-full max-w-md">
      <InputGroupTextarea placeholder="Ask Siri…" rows={3} />
      <InputGroupAddon align="block-end" className="justify-between">
        <InputGroupText>Return for new line, ⌘ Return to send</InputGroupText>
        <InputGroupButton
          variant="default"
          size="icon-xs"
          aria-label="Send"
          className="ms-auto"
        >
          <ArrowUpIcon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}

export function InputGroupOverGlassDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Card glass={glass} className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Find</CardTitle>
        <CardDescription>Search across your documents.</CardDescription>
      </CardHeader>
      <CardContent>
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput placeholder="Search documents" />
          <InputGroupAddon align="inline-end">
            <Kbd>⌘F</Kbd>
          </InputGroupAddon>
        </InputGroup>
      </CardContent>
    </Card>
  );
}
