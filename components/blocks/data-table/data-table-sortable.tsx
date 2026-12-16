"use client"

import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVerticalIcon } from "lucide-react"
import { cn } from "cn"

import { TableRow } from "@/components/ui/table"

import type { DataTableMessages } from "./messages"

type RowDrag = Pick<
  ReturnType<typeof useSortable>,
  "setActivatorNodeRef" | "attributes" | "listeners"
>

/** Provides drag handle props from a sortable row so only the handle initiates dragging. */
const RowDragContext = React.createContext<RowDrag | null>(null)

/**
 * Wrapper around the table that enables vertical row reordering via pointer,
 * touch, and keyboard (Space/Enter to pick up, arrow keys to move, Space/Enter
 * to drop). Kept outside `<table>` because dnd-kit renders live announcements.
 */
export function SortableRows({
  ids,
  disabled,
  onSort,
  messages,
  children,
}: {
  ids: string[]
  disabled: boolean
  onSort: (ids: string[]) => void
  messages: DataTableMessages
  children: React.ReactNode
}) {
  // Stable id avoids SSR/client hydration mismatch from dnd-kit's global counter
  const id = React.useId()
  const sensors = useSensors(
    // Require 4px movement before starting a drag so normal clicks on the handle do not fire
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const position = (rowId: UniqueIdentifier) =>
    ids.indexOf(String(rowId)) + 1
  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      messages.dragPickedUp(position(active.id), ids.length),
    onDragOver: ({ over }) =>
      over ? messages.dragMoved(position(over.id), ids.length) : undefined,
    onDragEnd: ({ over }) =>
      over
        ? messages.dragDropped(position(over.id), ids.length)
        : messages.dragCancelled,
    onDragCancel: () => messages.dragCancelled,
  }

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = ids.indexOf(String(active.id))
    const to = ids.indexOf(String(over.id))
    if (from < 0 || to < 0) return
    onSort(arrayMove(ids, from, to))
  }

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      accessibility={{
        announcements,
        screenReaderInstructions: { draggable: messages.dragInstructions },
      }}
      onDragEnd={onDragEnd}
    >
      <SortableContext
        items={ids}
        strategy={verticalListSortingStrategy}
        disabled={disabled}
      >
        {children}
      </SortableContext>
    </DndContext>
  )
}

/** Sortable table row that lifts above siblings while dragging. */
export function SortableTableRow({
  id,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<typeof TableRow> & { id: string }) {
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  return (
    <RowDragContext.Provider
      value={{ setActivatorNodeRef, attributes, listeners }}
    >
      <TableRow
        ref={setNodeRef}
        data-dragging={isDragging ? "" : undefined}
        className={cn(
          isDragging &&
            "relative z-10 bg-(--liquid-surface-sheet) shadow-[0_8px_24px_-6px_rgba(0,0,0,0.22)] hover:bg-(--liquid-surface-sheet) dark:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.6)]",
          className
        )}
        style={{
          ...style,
          transform: CSS.Translate.toString(transform),
          transition,
        }}
        {...props}
      >
        {children}
      </TableRow>
    </RowDragContext.Provider>
  )
}

/** Drag handle rendered in the leading column when `DataTable` is sortable. */
export function RowDragHandle({ label }: { label: string }) {
  const drag = React.useContext(RowDragContext)
  if (!drag) return null
  const disabled = !!drag.attributes["aria-disabled"]

  return (
    <button
      type="button"
      ref={drag.setActivatorNodeRef}
      {...drag.attributes}
      {...drag.listeners}
      // Omit dnd-kit's hardcoded English "sortable" roledescription
      aria-roledescription={undefined}
      aria-label={label}
      disabled={disabled}
      className={cn(
        "flex size-7 touch-none items-center justify-center rounded-full text-muted-foreground outline-none md:size-6",
        "cursor-grab hover:bg-black/[0.06] hover:text-foreground active:cursor-grabbing dark:hover:bg-white/[0.1]",
        "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
        "disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"
      )}
    >
      <GripVerticalIcon className="size-4" />
    </button>
  )
}
