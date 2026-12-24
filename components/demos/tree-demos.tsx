'use client';

import * as React from 'react';
import {
  BuildingIcon,
  EllipsisIcon,
  FileCodeIcon,
  FilePlusIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  ImageIcon,
  LockIcon,
  RotateCwIcon,
  Trash2Icon,
  UsersIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Tree, TreeSelect, type TreeSortEvent } from '@/components/ui/tree';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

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
  if (node.kind === 'image') return <ImageIcon className="text-(--liquid-green)" />;
  if (node.kind === 'doc') return <FileTextIcon className="text-muted-foreground" />;
  return <FileCodeIcon className="text-muted-foreground" />;
}

export function TreeLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [selected, setSelected] = React.useState<string | null>('components/ui/tree.tsx');
  const [expanded, setExpanded] = React.useState<string[]>(['components', 'components/ui']);

  return (
    <Card glass={glass} className="w-full max-w-xs gap-3">
      <CardHeader>
        <CardTitle>Project</CardTitle>
        <CardDescription className="truncate font-mono text-[11px]">
          {selected ?? 'No file selected'}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2.5 md:px-2">
        <Tree
          aria-label="Project files"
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

export function TreeLoadingDemo({ glass = true }: { glass?: boolean }) {
  const [files, setFiles] = React.useState<typeof FILES>([]);
  const [departments, setDepartments] = React.useState<typeof DEPARTMENTS>([]);
  const [loading, setLoading] = React.useState(true);
  const uid = React.useId();

  // Stand-in for a request: both lists arrive after 1.5 s
  const load = React.useCallback(() => {
    setFiles([]);
    setDepartments([]);
    setLoading(true);
    const timer = window.setTimeout(() => {
      setFiles(FILES);
      setDepartments(DEPARTMENTS);
      setLoading(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);
  React.useEffect(load, [load]);

  return (
    <div className="flex w-full max-w-xs flex-col items-start gap-4">
      <Button glass={glass} size="sm" variant="outline" loading={loading} onClick={load}>
        <RotateCwIcon />
        Reload
      </Button>
      <Card glass={glass} className="w-full gap-3">
        <CardHeader>
          <CardTitle>Project</CardTitle>
        </CardHeader>
        <CardContent className="px-2.5 md:px-2">
          <Tree
            aria-label="Project files"
            data={files}
            loading={loading}
            defaultExpandedIds={['components']}
            showSelectedCheck={false}
            renderIcon={(node, { expanded: open }) => <FileIcon node={node} expanded={open} />}
          />
        </CardContent>
      </Card>
      <Field>
        <FieldLabel htmlFor={`${uid}-department`}>Department</FieldLabel>
        <TreeSelect
          id={`${uid}-department`}
          glass={glass}
          className="w-full"
          data={departments}
          loading={loading}
          title="Department"
          placeholder="Select a department"
        />
      </Field>
    </div>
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
    label: 'Content Management',
    children: [
      { id: 'content.read', label: 'View Articles' },
      { id: 'content.write', label: 'Edit Articles' },
      { id: 'content.publish', label: 'Publish & Unpublish' },
    ],
  },
  {
    id: 'members',
    label: 'Member Management',
    children: [
      { id: 'members.invite', label: 'Invite Members' },
      { id: 'members.roles', label: 'Assign Roles' },
      { id: 'members.remove', label: 'Remove Members', disabled: true },
    ],
  },
  { id: 'billing', label: 'Billing & Invoices' },
];

export function TreeCheckableDemo({ glass = true }: { glass?: boolean }) {
  const [checked, setChecked] = React.useState<string[]>(['content.read', 'content.write']);
  const leafCount = checked.filter((id) => id.includes('.') || id === 'billing').length;

  return (
    <Card glass={glass} className="w-full max-w-xs gap-3">
      <CardHeader>
        <CardTitle>Role Permissions</CardTitle>
        <CardDescription>{leafCount} permissions granted</CardDescription>
      </CardHeader>
      <CardContent className="px-2.5 md:px-2">
        <Tree
          aria-label="Role permissions"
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
    name: 'Headquarters',
    children: [
      {
        id: 'eng',
        name: 'Engineering',
        children: [
          { id: 'eng-design', name: 'Design Systems' },
          { id: 'eng-web', name: 'Web Frontend' },
          { id: 'eng-ios', name: 'iOS' },
        ],
      },
      {
        id: 'design',
        name: 'Design',
        children: [
          { id: 'design-hig', name: 'Human Interface' },
          { id: 'design-motion', name: 'Motion' },
        ],
      },
      { id: 'ops', name: 'Operations' },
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
          <FieldLabel htmlFor={`${uid}-department`}>Department</FieldLabel>
          <TreeSelect
            id={`${uid}-department`}
            name="department"
            glass={glass}
            className="w-full"
            data={DEPARTMENTS}
            value={department}
            onValueChange={setDepartment}
            allowClear
            title="Department"
            placeholder="Select a department"
            renderIcon={(node) => (node.children ? <BuildingIcon /> : <UsersIcon />)}
          />
          <FieldDescription>Select any level; click × to clear.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-team`}>Reporting Team (Leaves Only)</FieldLabel>
          <TreeSelect
            id={`${uid}-team`}
            glass={glass}
            size="sm"
            className="w-full"
            data={DEPARTMENTS}
            defaultExpandedIds={['hq']}
            getSelectable={(node) => !node.children}
            title="Reporting Team"
            placeholder="Select a team"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-cc`}>CC Departments (Multiple)</FieldLabel>
          <TreeSelect
            id={`${uid}-cc`}
            name="cc"
            multiple
            glass={glass}
            className="w-full"
            data={DEPARTMENTS}
            defaultValue={['design', 'design-hig', 'design-motion', 'eng-ios']}
            allowClear
            title="CC Departments"
            placeholder="Select departments"
            renderIcon={(node) => (node.children ? <BuildingIcon /> : <UsersIcon />)}
          />
          <FieldDescription>Selecting a parent includes all children.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-disabled`}>Locked</FieldLabel>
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

/** On phones both keep every level in one list instead of sliding from level to level; desktop is unchanged. */
export function TreeMobileOutlineDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const [selected, setSelected] = React.useState<string | null>('components/ui/tree.tsx');

  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <Card glass={glass} className="gap-3">
        <CardHeader>
          <CardTitle>Project</CardTitle>
        </CardHeader>
        <CardContent className="px-2.5 md:px-2">
          <Tree
            mobileLayout="outline"
            aria-label="Project files"
            data={FILES}
            defaultExpandedIds={['components', 'components/ui']}
            selectedId={selected}
            onSelect={(id) => setSelected(id)}
            getSelectable={(node) => !node.children}
            showSelectedCheck={false}
            renderIcon={(node, { expanded }) => <FileIcon node={node} expanded={expanded} />}
          />
        </CardContent>
      </Card>
      <Field>
        <FieldLabel htmlFor={`${uid}-department`}>Department</FieldLabel>
        <TreeSelect
          mobileLayout="outline"
          id={`${uid}-department`}
          glass={glass}
          className="w-full"
          data={DEPARTMENTS}
          defaultValue="eng-web"
          title="Department"
        />
      </Field>
    </div>
  );
}

/** The panel is a popover on desktop and a bottom drawer on phones, where everything opened in it is its next page. */
export function TreeSelectInDrawerDemo({ glass = true }: { glass?: boolean }) {
  const uid = React.useId();
  const departments = [
    {
      id: 'eng',
      name: 'Engineering',
      children: [
        { id: 'eng-design', name: 'Design Systems' },
        { id: 'eng-web', name: 'Web Frontend' },
        { id: 'eng-ios', name: 'iOS' },
      ],
    },
    {
      id: 'design',
      name: 'Design',
      children: [
        { id: 'design-hig', name: 'Human Interface' },
        { id: 'design-motion', name: 'Motion' },
      ],
    },
    { id: 'ops', name: 'Operations' },
  ];

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button glass={glass} variant="secondary">
            Invite Member
          </Button>
        }
      />
      <PopoverContent glass={glass} className="w-80">
        <PopoverHeader>
          <PopoverTitle>Invite Member</PopoverTitle>
        </PopoverHeader>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor={`${uid}-name`}>Name</FieldLabel>
            <Input id={`${uid}-name`} defaultValue="Ada Chen" />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${uid}-department`}>Department</FieldLabel>
            <TreeSelect
              id={`${uid}-department`}
              className="w-full"
              title="Department"
              data={departments}
              defaultValue="eng-web"
            />
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}

function removeFile(nodes: FileNode[], id: string): FileNode[] {
  return nodes
    .filter((node) => node.id !== id)
    .map((node) =>
      node.children ? { ...node, children: removeFile(node.children, id) } : node
    );
}

function addFile(nodes: FileNode[], parentId: string, file: FileNode): FileNode[] {
  return nodes.map((node) =>
    node.children
      ? {
          ...node,
          children:
            node.id === parentId
              ? [...node.children, file]
              : addFile(node.children, parentId, file),
        }
      : node
  );
}

export function TreeActionsDemo({ glass = true }: { glass?: boolean }) {
  const [files, setFiles] = React.useState(FILES);
  const [selected, setSelected] = React.useState<string | null>('components/provider.tsx');
  const nextFile = React.useRef(1);

  const createFile = (parentId: string) => {
    const name = `untitled-${nextFile.current++}.tsx`;
    setFiles((prev) => addFile(prev, parentId, { id: `${parentId}/${name}`, name, kind: 'code' }));
  };

  return (
    <Card glass={glass} className="w-full max-w-xs gap-3">
      <CardHeader>
        <CardTitle>Project</CardTitle>
        <CardDescription>Each row has its own menu.</CardDescription>
      </CardHeader>
      <CardContent className="px-2.5 md:px-2">
        <Tree
          aria-label="Project files"
          data={files}
          defaultExpandedIds={['components', 'components/ui']}
          selectedId={selected}
          onSelect={(id) => setSelected(id)}
          getSelectable={(node) => !node.children}
          showSelectedCheck={false}
          renderIcon={(node, { expanded }) => <FileIcon node={node} expanded={expanded} />}
          renderActions={(node) => (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Actions for ${node.name}`}
                    // With a mouse: shown on hover, focus and while the menu is open
                    className="pointer-fine:opacity-0 pointer-fine:group-hover/tree-row:opacity-100 pointer-fine:group-focus-visible/tree-row:opacity-100 pointer-fine:focus-visible:opacity-100 pointer-fine:data-popup-open:opacity-100"
                  />
                }
              >
                <EllipsisIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" title={node.name} className="md:w-40">
                {node.children ? (
                  <DropdownMenuItem onClick={() => createFile(node.id)}>
                    <FilePlusIcon />
                    New File
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setFiles((prev) => removeFile(prev, node.id))}
                >
                  <Trash2Icon />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        />
      </CardContent>
    </Card>
  );
}

interface SortableMenuNode {
  id: string;
  name: string;
  locked?: boolean;
  children?: SortableMenuNode[];
}

const INITIAL_MENU: SortableMenuNode[] = [
  { id: 'overview', name: 'Overview', locked: true },
  {
    id: 'workspace',
    name: 'Workspace',
    children: [
      { id: 'projects', name: 'Projects' },
      { id: 'roadmap', name: 'Roadmap' },
      { id: 'releases', name: 'Releases' },
    ],
  },
  {
    id: 'system',
    name: 'System',
    children: [
      { id: 'users', name: 'Users' },
      { id: 'roles', name: 'Roles & Permissions' },
      { id: 'audit', name: 'Audit Logs' },
    ],
  },
  { id: 'settings', name: 'Settings' },
];

function moveMenuNode(
  nodes: SortableMenuNode[],
  { id, toParentId, targetId, position }: TreeSortEvent
): SortableMenuNode[] {
  let moved: SortableMenuNode | null = null;
  const remove = (list: SortableMenuNode[]): SortableMenuNode[] => {
    const next: SortableMenuNode[] = [];
    for (const node of list) {
      if (node.id === id) {
        moved = node;
        continue;
      }
      if (node.children) {
        const nextChildren = remove(node.children);
        next.push(nextChildren === node.children ? node : { ...node, children: nextChildren });
      } else {
        next.push(node);
      }
    }
    return next;
  };

  const pruned = remove(nodes);
  if (!moved) return nodes;
  const item = moved;

  const insertInList = (list: SortableMenuNode[]): SortableMenuNode[] => {
    if (targetId === null) {
      return position === 'prev' ? [item, ...list] : [...list, item];
    }
    const index = list.findIndex((node) => node.id === targetId);
    if (index < 0) return [...list, item];
    const next = [...list];
    next.splice(position === 'prev' ? index : index + 1, 0, item);
    return next;
  };

  if (toParentId === null) return insertInList(pruned);

  const insert = (list: SortableMenuNode[]): SortableMenuNode[] =>
    list.map((node) => {
      if (node.id === toParentId) {
        return { ...node, children: insertInList(node.children ?? []) };
      }
      return node.children ? { ...node, children: insert(node.children) } : node;
    });

  return insert(pruned);
}

export function TreeSortableDemo({ glass = true }: { glass?: boolean }) {
  const [nodes, setNodes] = React.useState<SortableMenuNode[]>(INITIAL_MENU);
  const [selected, setSelected] = React.useState<string | null>('projects');
  const [lastMove, setLastMove] = React.useState<string>('Drag rows to reorder or move across folders');

  const handleSort = (event: TreeSortEvent) => {
    setNodes((prev) => moveMenuNode(prev, event));
    setLastMove(
      `${event.id}: ${event.fromParentId ?? 'root'} → ${event.toParentId ?? 'root'} (${event.position} ${event.targetId ?? 'empty'})`
    );
  };

  return (
    <Card glass={glass} className="w-full max-w-xs gap-3">
      <CardHeader>
        <CardTitle>Navigation Menu</CardTitle>
        <CardDescription className="truncate font-mono text-[11px]">{lastMove}</CardDescription>
      </CardHeader>
      <CardContent className="px-2.5 md:px-2">
        <Tree
          aria-label="Sortable navigation menu"
          data={nodes}
          selectedId={selected}
          onSelect={(id) => setSelected(id)}
          showSelectedCheck={false}
          sortable={(node) => !node.locked}
          canDropIn={(node) => !node.locked}
          onSort={handleSort}
          renderIcon={(node, { expanded }) =>
            node.locked ? (
              <LockIcon className="text-muted-foreground" />
            ) : node.children ? (
              expanded ? (
                <FolderOpenIcon />
              ) : (
                <FolderIcon />
              )
            ) : (
              <FileTextIcon className="text-muted-foreground" />
            )
          }
        />
      </CardContent>
    </Card>
  );
}

interface LazyFileNode {
  id: string;
  name: string;
  hasChildren?: boolean;
  kind?: 'code' | 'image' | 'doc';
}

const LAZY_ROOTS: LazyFileNode[] = [
  { id: 'design', name: 'Design Assets', hasChildren: true },
  { id: 'engineering', name: 'Engineering', hasChildren: true },
  { id: 'archives', name: 'Archives (Empty)', hasChildren: true },
  { id: 'release-notes.md', name: 'Release Notes.md', kind: 'doc' },
];

const REMOTE_CHILDREN: Record<string, LazyFileNode[]> = {
  design: [
    { id: 'design/icons', name: 'Icons', hasChildren: true },
    { id: 'design/brand', name: 'Brand Kit', hasChildren: true },
    { id: 'design/tokens.json', name: 'tokens.json', kind: 'code' },
  ],
  'design/icons': [
    { id: 'design/icons/app-icon.svg', name: 'app-icon.svg', kind: 'image' },
    { id: 'design/icons/glyphs.svg', name: 'glyphs.svg', kind: 'image' },
  ],
  'design/brand': [
    { id: 'design/brand/logo-light.png', name: 'logo-light.png', kind: 'image' },
    { id: 'design/brand/logo-dark.png', name: 'logo-dark.png', kind: 'image' },
  ],
  engineering: [
    { id: 'engineering/sdk', name: 'SDK', hasChildren: true },
    { id: 'engineering/api-spec.md', name: 'api-spec.md', kind: 'doc' },
    { id: 'engineering/schema.ts', name: 'schema.ts', kind: 'code' },
  ],
  'engineering/sdk': [
    { id: 'engineering/sdk/client.ts', name: 'client.ts', kind: 'code' },
    { id: 'engineering/sdk/types.ts', name: 'types.ts', kind: 'code' },
  ],
  archives: [],
};

function fetchRemoteChildren(id: string): Promise<LazyFileNode[]> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(REMOTE_CHILDREN[id] ?? []), 600);
  });
}

export function TreeLazyDemo({ glass = true }: { glass?: boolean }) {
  const [selected, setSelected] = React.useState<string | null>(null);

  return (
    <Card glass={glass} className="w-full max-w-xs gap-3">
      <CardHeader>
        <CardTitle>Cloud Drive</CardTitle>
        <CardDescription className="truncate font-mono text-[11px]">
          {selected ?? 'Expand a folder to load children'}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2.5 md:px-2">
        <Tree
          aria-label="Cloud drive files"
          data={LAZY_ROOTS}
          loadData={(node) => fetchRemoteChildren(node.id)}
          selectedId={selected}
          onSelect={(id) => setSelected(id)}
          getSelectable={(node) => !node.hasChildren}
          showSelectedCheck={false}
          renderIcon={(node, { expanded }) =>
            node.hasChildren ? (
              expanded ? (
                <FolderOpenIcon />
              ) : (
                <FolderIcon />
              )
            ) : node.kind === 'image' ? (
              <ImageIcon className="text-(--liquid-green)" />
            ) : node.kind === 'doc' ? (
              <FileTextIcon className="text-muted-foreground" />
            ) : (
              <FileCodeIcon className="text-muted-foreground" />
            )
          }
        />
      </CardContent>
    </Card>
  );
}
