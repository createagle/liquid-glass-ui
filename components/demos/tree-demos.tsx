'use client';

import * as React from 'react';
import {
  BuildingIcon,
  FileCodeIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  ImageIcon,
  UsersIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Tree, TreeSelect } from '@/components/ui/tree';

interface FileNode {
  id: string;
  name: string;
  kind?: 'code' | 'image' | 'doc';
  children?: FileNode[];
}

const FILES: FileNode[] = [
  {
    id: 'app',
    name: 'app',
    children: [
      { id: 'app/layout.tsx', name: 'layout.tsx', kind: 'code' },
      { id: 'app/page.tsx', name: 'page.tsx', kind: 'code' },
      { id: 'app/global.css', name: 'global.css', kind: 'code' },
    ],
  },
  {
    id: 'components',
    name: 'components',
    children: [
      {
        id: 'components/ui',
        name: 'ui',
        children: [
          { id: 'components/ui/button.tsx', name: 'button.tsx', kind: 'code' },
          { id: 'components/ui/tree.tsx', name: 'tree.tsx', kind: 'code' },
          { id: 'components/ui/color-picker.tsx', name: 'color-picker.tsx', kind: 'code' },
        ],
      },
      { id: 'components/provider.tsx', name: 'provider.tsx', kind: 'code' },
    ],
  },
  {
    id: 'public',
    name: 'public',
    children: [{ id: 'public/wallpaper.png', name: 'wallpaper.png', kind: 'image' }],
  },
  { id: 'README.md', name: 'README.md', kind: 'doc' },
];

function FileIcon({ node, expanded }: { node: FileNode; expanded: boolean }) {
  if (node.children) return expanded ? <FolderOpenIcon /> : <FolderIcon />;
  if (node.kind === 'image') return <ImageIcon className="text-(--apple-green)" />;
  if (node.kind === 'doc') return <FileTextIcon className="text-muted-foreground" />;
  return <FileCodeIcon className="text-muted-foreground" />;
}

export function TreeLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [selected, setSelected] = React.useState<string | null>('components/ui/tree.tsx');
  const [expanded, setExpanded] = React.useState<string[]>(['components', 'components/ui']);

  return (
    <Card glass={glass} className="w-full max-w-xs gap-3">
      <CardHeader>
        <CardTitle>项目</CardTitle>
        <CardDescription className="truncate font-mono text-[11px]">
          {selected ?? '未选择文件'}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2.5 md:px-2">
        <Tree
          aria-label="项目文件"
          data={FILES}
          expandedIds={expanded}
          onExpandedChange={setExpanded}
          selectedId={selected}
          onSelect={(id) => setSelected(id)}
          getSelectable={(node) => !node.children}
          showSelectedCheck={false}
          renderIcon={(node, { expanded: open }) => <FileIcon node={node} expanded={open} />}
        />
      </CardContent>
    </Card>
  );
}

interface PermissionNode {
  id: string;
  label: string;
  disabled?: boolean;
  children?: PermissionNode[];
}

const PERMISSIONS: PermissionNode[] = [
  {
    id: 'content',
    label: '内容管理',
    children: [
      { id: 'content.read', label: '查看文章' },
      { id: 'content.write', label: '编辑文章' },
      { id: 'content.publish', label: '发布与下线' },
    ],
  },
  {
    id: 'members',
    label: '成员管理',
    children: [
      { id: 'members.invite', label: '邀请成员' },
      { id: 'members.roles', label: '分配角色' },
      { id: 'members.remove', label: '移除成员', disabled: true },
    ],
  },
  { id: 'billing', label: '账单与发票' },
];

export function TreeCheckableDemo({ glass = true }: { glass?: boolean }) {
  const [checked, setChecked] = React.useState<string[]>(['content.read', 'content.write']);
  const leafCount = checked.filter((id) => id.includes('.') || id === 'billing').length;

  return (
    <Card glass={glass} className="w-full max-w-xs gap-3">
      <CardHeader>
        <CardTitle>角色权限</CardTitle>
        <CardDescription>已授予 {leafCount} 项权限</CardDescription>
      </CardHeader>
      <CardContent className="px-2.5 md:px-2">
        <Tree
          aria-label="角色权限"
          data={PERMISSIONS}
          checkable
          checkedIds={checked}
          onCheckedChange={setChecked}
          getDisabled={(node) => !!node.disabled}
        />
      </CardContent>
    </Card>
  );
}

interface DepartmentNode {
  id: string;
  name: string;
  children?: DepartmentNode[];
}

const DEPARTMENTS: DepartmentNode[] = [
  {
    id: 'hq',
    name: '总部',
    children: [
      {
        id: 'eng',
        name: '工程部',
        children: [
          { id: 'eng-design', name: '设计系统组' },
          { id: 'eng-web', name: 'Web 前端组' },
          { id: 'eng-ios', name: 'iOS 组' },
        ],
      },
      {
        id: 'design',
        name: '设计部',
        children: [
          { id: 'design-hig', name: '人机界面组' },
          { id: 'design-motion', name: '动效组' },
        ],
      },
      { id: 'ops', name: '运营部' },
    ],
  },
];

export function TreeSelectDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const [department, setDepartment] = React.useState<string | null>('eng-web');

  return (
    <form className="w-full max-w-xs" onSubmit={(event) => event.preventDefault()}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${uid}-department`}>所属部门</FieldLabel>
          <TreeSelect
            id={`${uid}-department`}
            name="department"
            glass={glass}
            className="w-full"
            data={DEPARTMENTS}
            value={department}
            onValueChange={setDepartment}
            allowClear
            title="所属部门"
            placeholder="请选择部门"
            renderIcon={(node) => (node.children ? <BuildingIcon /> : <UsersIcon />)}
          />
          <FieldDescription>可选择任意层级；右侧 × 清空。</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-team`}>汇报小组（仅末级可选）</FieldLabel>
          <TreeSelect
            id={`${uid}-team`}
            glass={glass}
            size="sm"
            className="w-full"
            data={DEPARTMENTS}
            defaultExpandedIds={['hq']}
            getSelectable={(node) => !node.children}
            title="汇报小组"
            placeholder="请选择小组"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-cc`}>抄送部门（多选）</FieldLabel>
          <TreeSelect
            id={`${uid}-cc`}
            name="cc"
            multiple
            glass={glass}
            className="w-full"
            data={DEPARTMENTS}
            defaultValue={['design', 'design-hig', 'design-motion', 'eng-ios']}
            allowClear
            title="抄送部门"
            placeholder="请选择部门"
            renderIcon={(node) => (node.children ? <BuildingIcon /> : <UsersIcon />)}
          />
          <FieldDescription>勾选父级会带上全部子级；触发器只列出最上层的已选项。</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-disabled`}>已锁定</FieldLabel>
          <TreeSelect
            id={`${uid}-disabled`}
            glass={glass}
            className="w-full"
            data={DEPARTMENTS}
            defaultValue="design-hig"
            disabled
          />
        </Field>
      </FieldGroup>
    </form>
  );
}
