"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type ClientRect,
  type CollisionDetection,
  type DragEndEvent,
  type DragMoveEvent,
  type DragOverEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { useDirection } from "@base-ui/react/direction-provider"
import { GripVerticalIcon } from "lucide-react"
import { cn } from "cn"

import { useLiquidGlassPortalProps } from "@/components/ui/liquid-glass-provider"
import { TableRow } from "@/components/ui/table"

import type { DataTableMessages } from "./messages"

export interface DataTableSortEvent {
  /** 被拖动行的 id。 */
  id: string
  /** 原先的父目录 id（顶层或平铺表为 `null`）。 */
  fromParentId: string | null
  /** 新的父目录 id（顶层或平铺表为 `null`）。 */
  toParentId: string | null
  /** 目标行 id；拖入空目录时为 `null`。 */
  targetId: string | null
  /** 放在目标行的前面（`"prev"`）还是后面（`"next"`）；拖入空目录时为 `"next"`。 */
  position: "prev" | "next"
}

export interface SortableRowMeta {
  id: string
  parentId: string | null
  depth: number
  childrenIds: string[]
  hasUnloadedChildren?: boolean
  expanded: boolean
  canDropIn: boolean
}

type DropRect = {
  left: number
  right: number
  top: number
  bottom: number
  width: number
  height: number
}

type TableDropIndicator =
  | {
      kind: "before" | "after"
      axis: "vertical" | "horizontal"
      rowId: string
      depth: number
      rect: DropRect
      event: DataTableSortEvent
    }
  | {
      kind: "inside"
      rowId: string
      rect: DropRect
      event: DataTableSortEvent
    }

type RowDrag = {
  setActivatorNodeRef: (node: HTMLElement | null) => void
  attributes: ReturnType<typeof useDraggable>["attributes"]
  listeners: ReturnType<typeof useDraggable>["listeners"]
  disabled: boolean
}

interface TableDragState {
  draggedSubtreeIds: Set<string>
  insideRowId: string | null
}

/** Provides drag handle props from a sortable row so only the handle initiates dragging. */
const RowDragContext = React.createContext<RowDrag | null>(null)
const TableDragStateContext = React.createContext<TableDragState>({
  draggedSubtreeIds: new Set(),
  insideRowId: null,
})

const TABLE_OUTDENT_STEP = 20
const TABLE_DND_MEASURING = {
  droppable: { strategy: MeasuringStrategy.Always },
}

function isNoOpTableMove(
  activeId: string,
  fromParentId: string | null,
  toParentId: string | null,
  targetId: string | null,
  position: "prev" | "next",
  getSiblings: (parentId: string | null) => string[]
): boolean {
  if (targetId === activeId) return true
  if (fromParentId !== toParentId) return false
  if (targetId === null) return true
  const siblings = getSiblings(toParentId)
  const targetIndex = siblings.indexOf(targetId)
  if (targetIndex < 0) return true
  if (position === "prev") return siblings[targetIndex - 1] === activeId
  return siblings[targetIndex + 1] === activeId
}

/**
 * Wrapper around the table that enables vertical row reordering and (for tree
 * tables) cross-directory moves via pointer, touch, and keyboard (Space/Enter
 * to pick up, arrow keys to move, Space/Enter to drop). Kept outside `<table>`
 * because dnd-kit renders live announcements.
 */
export function SortableRows({
  visibleIds,
  rootIds,
  metaMap,
  isTree,
  layout = "list",
  onSort,
  onAutoExpand,
  renderOverlay,
  wrapperRef,
  messages,
  children,
}: {
  visibleIds: string[]
  rootIds: string[]
  metaMap: Map<string, SortableRowMeta>
  isTree: boolean
  layout?: "list" | "grid"
  onSort: (event: DataTableSortEvent) => void
  onAutoExpand?: (rowId: string) => void
  renderOverlay?: (rowId: string, descendantCount: number) => React.ReactNode
  wrapperRef: React.RefObject<HTMLDivElement | null>
  messages: DataTableMessages
  children: React.ReactNode
}) {
  // Stable id avoids SSR/client hydration mismatch from dnd-kit's global counter
  const dndId = React.useId()
  const portalProps = useLiquidGlassPortalProps()
  const rtl = useDirection() === "rtl"

  const [activeDragId, setActiveDragId] = React.useState<string | null>(null)
  const [dropIndicator, setDropIndicator] =
    React.useState<TableDropIndicator | null>(null)
  const activeDragIdRef = React.useRef<string | null>(null)
  const dropIndicatorRef = React.useRef<TableDropIndicator | null>(null)
  const lastPointerRef = React.useRef<{ x: number; y: number } | null>(null)
  const lastCenterRef = React.useRef<{ x: number; y: number } | null>(null)

  const draggedSubtreeIds = React.useMemo(() => {
    const set = new Set<string>()
    if (!activeDragId) return set
    const walk = (id: string) => {
      set.add(id)
      const meta = metaMap.get(id)
      meta?.childrenIds.forEach(walk)
    }
    walk(activeDragId)
    return set
  }, [activeDragId, metaMap])

  const draggedSubtreeRef = React.useRef<Set<string>>(draggedSubtreeIds)
  draggedSubtreeRef.current = draggedSubtreeIds

  const getSiblings = React.useCallback(
    (parentId: string | null) =>
      parentId === null
        ? rootIds
        : (metaMap.get(parentId)?.childrenIds ?? []),
    [rootIds, metaMap]
  )

  const updateDropIndicator = React.useCallback(
    (next: TableDropIndicator | null) => {
      const prev = dropIndicatorRef.current
      const same =
        prev === next ||
        (prev !== null &&
          next !== null &&
          prev.kind === next.kind &&
          ("axis" in prev ? prev.axis : null) ===
            ("axis" in next ? next.axis : null) &&
          prev.rowId === next.rowId &&
          prev.rect.top === next.rect.top &&
          prev.rect.bottom === next.rect.bottom &&
          prev.rect.left === next.rect.left &&
          prev.rect.right === next.rect.right &&
          ("depth" in prev ? prev.depth : null) ===
            ("depth" in next ? next.depth : null) &&
          prev.event.toParentId === next.event.toParentId &&
          prev.event.targetId === next.event.targetId &&
          prev.event.position === next.event.position)
      if (same) return
      dropIndicatorRef.current = next
      setDropIndicator(next)
    },
    []
  )

  const computeDropIndicator = React.useCallback(
    (
      overId: string,
      overRect: DropRect,
      pointX: number,
      pointY: number,
      deltaX: number
    ): TableDropIndicator | null => {
      const activeId = activeDragIdRef.current
      if (!activeId) return null
      const activeMeta = metaMap.get(activeId)
      const overMeta = metaMap.get(overId)
      if (!activeMeta || !overMeta) return null

      if (overId !== activeId && draggedSubtreeRef.current.has(overId)) {
        return null
      }

      const canDropIntoOver = isTree && overMeta.canDropIn && overId !== activeId

      if (layout === "grid") {
        if (overId === activeId) return null

        const wrapWidth = wrapperRef.current?.getBoundingClientRect().width ?? 0
        const isFullWidth =
          (isTree && overMeta.expanded && overMeta.childrenIds.length > 0) ||
          (wrapWidth > 0 && overRect.width >= wrapWidth * 0.7)
        const axis: "vertical" | "horizontal" = isFullWidth
          ? "vertical"
          : "horizontal"

        const ratio =
          axis === "vertical"
            ? (pointY - overRect.top) / Math.max(overRect.height, 1)
            : rtl
              ? (overRect.right - pointX) / Math.max(overRect.width, 1)
              : (pointX - overRect.left) / Math.max(overRect.width, 1)

        const zone: "start" | "middle" | "end" = canDropIntoOver
          ? ratio < 0.25
            ? "start"
            : ratio > 0.75
              ? "end"
              : "middle"
          : ratio < 0.5
            ? "start"
            : "end"

        if (zone === "start") {
          const event: DataTableSortEvent = {
            id: activeId,
            fromParentId: activeMeta.parentId,
            toParentId: overMeta.parentId,
            targetId: overId,
            position: "prev",
          }
          if (
            isNoOpTableMove(
              event.id,
              event.fromParentId,
              event.toParentId,
              event.targetId,
              event.position,
              getSiblings
            )
          ) {
            return null
          }
          return {
            kind: "before",
            axis,
            rowId: overId,
            depth: overMeta.depth,
            rect: overRect,
            event,
          }
        }

        if (zone === "middle") {
          const children = overMeta.childrenIds
          const lastChild =
            children.length > 0 ? children[children.length - 1] : null
          if (lastChild === activeId) return null
          const event: DataTableSortEvent = {
            id: activeId,
            fromParentId: activeMeta.parentId,
            toParentId: overId,
            targetId: lastChild,
            position: "next",
          }
          if (
            isNoOpTableMove(
              event.id,
              event.fromParentId,
              event.toParentId,
              event.targetId,
              event.position,
              getSiblings
            )
          ) {
            return null
          }
          return {
            kind: "inside",
            rowId: overId,
            rect: overRect,
            event,
          }
        }

        // zone === "end"
        const isExpandedHere =
          isTree && overMeta.childrenIds.length > 0 && overMeta.expanded
        if (isExpandedHere) {
          if (!overMeta.canDropIn) return null
          const event: DataTableSortEvent = {
            id: activeId,
            fromParentId: activeMeta.parentId,
            toParentId: overId,
            targetId: overMeta.childrenIds[0],
            position: "prev",
          }
          if (
            isNoOpTableMove(
              event.id,
              event.fromParentId,
              event.toParentId,
              event.targetId,
              event.position,
              getSiblings
            )
          ) {
            return null
          }
          return {
            kind: "after",
            axis: "vertical",
            rowId: overId,
            depth: overMeta.depth + 1,
            rect: overRect,
            event,
          }
        }

        const event: DataTableSortEvent = {
          id: activeId,
          fromParentId: activeMeta.parentId,
          toParentId: overMeta.parentId,
          targetId: overId,
          position: "next",
        }
        if (
          isNoOpTableMove(
            event.id,
            event.fromParentId,
            event.toParentId,
            event.targetId,
            event.position,
            getSiblings
          )
        ) {
          return null
        }
        return {
          kind: "after",
          axis,
          rowId: overId,
          depth: overMeta.depth,
          rect: overRect,
          event,
        }
      }

      const ratio = (pointY - overRect.top) / Math.max(overRect.height, 1)
      const zone: "top" | "middle" | "bottom" = canDropIntoOver
        ? ratio < 0.25
          ? "top"
          : ratio > 0.75
            ? "bottom"
            : "middle"
        : ratio < 0.5
          ? "top"
          : "bottom"

      const signedDeltaX = rtl ? -deltaX : deltaX

      if (overId === activeId) {
        if (
          !isTree ||
          zone !== "bottom" ||
          signedDeltaX > -TABLE_OUTDENT_STEP ||
          overMeta.parentId === null
        ) {
          return null
        }
        let anchorId = overId
        let anchorMeta = overMeta
        let steps = Math.floor(-signedDeltaX / TABLE_OUTDENT_STEP)
        while (steps > 0 && anchorMeta.parentId !== null) {
          const siblings = getSiblings(anchorMeta.parentId)
          const isLast =
            anchorId === activeId
              ? siblings[siblings.length - 1] === activeId
              : siblings.filter((s) => s !== activeId).at(-1) === anchorId
          if (!isLast) break
          const parent = metaMap.get(anchorMeta.parentId)
          if (!parent) break
          anchorId = parent.id
          anchorMeta = parent
          steps -= 1
        }
        if (anchorId === activeId) return null
        const event: DataTableSortEvent = {
          id: activeId,
          fromParentId: activeMeta.parentId,
          toParentId: anchorMeta.parentId,
          targetId: anchorId,
          position: "next",
        }
        if (
          isNoOpTableMove(
            event.id,
            event.fromParentId,
            event.toParentId,
            event.targetId,
            event.position,
            getSiblings
          )
        ) {
          return null
        }
        return {
          kind: "after",
          axis: "vertical",
          rowId: overId,
          depth: anchorMeta.depth,
          rect: overRect,
          event,
        }
      }

      if (zone === "top") {
        const event: DataTableSortEvent = {
          id: activeId,
          fromParentId: activeMeta.parentId,
          toParentId: overMeta.parentId,
          targetId: overId,
          position: "prev",
        }
        if (
          isNoOpTableMove(
            event.id,
            event.fromParentId,
            event.toParentId,
            event.targetId,
            event.position,
            getSiblings
          )
        ) {
          return null
        }
        return {
          kind: "before",
          axis: "vertical",
          rowId: overId,
          depth: overMeta.depth,
          rect: overRect,
          event,
        }
      }

      if (zone === "middle") {
        const children = overMeta.childrenIds
        const lastChild =
          children.length > 0 ? children[children.length - 1] : null
        if (lastChild === activeId) return null
        const event: DataTableSortEvent = {
          id: activeId,
          fromParentId: activeMeta.parentId,
          toParentId: overId,
          targetId: lastChild,
          position: "next",
        }
        if (
          isNoOpTableMove(
            event.id,
            event.fromParentId,
            event.toParentId,
            event.targetId,
            event.position,
            getSiblings
          )
        ) {
          return null
        }
        return {
          kind: "inside",
          rowId: overId,
          rect: overRect,
          event,
        }
      }

      // zone === "bottom"
      const isExpandedHere =
        isTree && overMeta.childrenIds.length > 0 && overMeta.expanded
      if (isExpandedHere) {
        if (!overMeta.canDropIn) return null
        const event: DataTableSortEvent = {
          id: activeId,
          fromParentId: activeMeta.parentId,
          toParentId: overId,
          targetId: overMeta.childrenIds[0],
          position: "prev",
        }
        if (
          isNoOpTableMove(
            event.id,
            event.fromParentId,
            event.toParentId,
            event.targetId,
            event.position,
            getSiblings
          )
        ) {
          return null
        }
        return {
          kind: "after",
          axis: "vertical",
          rowId: overId,
          depth: overMeta.depth + 1,
          rect: overRect,
          event,
        }
      }

      let anchorId = overId
      let anchorMeta = overMeta
      if (isTree && signedDeltaX <= -TABLE_OUTDENT_STEP) {
        let steps = Math.floor(-signedDeltaX / TABLE_OUTDENT_STEP)
        while (steps > 0 && anchorMeta.parentId !== null) {
          const siblings = getSiblings(anchorMeta.parentId).filter(
            (s) => s !== activeId
          )
          if (siblings[siblings.length - 1] !== anchorId) break
          const parent = metaMap.get(anchorMeta.parentId)
          if (!parent) break
          anchorId = parent.id
          anchorMeta = parent
          steps -= 1
        }
      }

      const event: DataTableSortEvent = {
        id: activeId,
        fromParentId: activeMeta.parentId,
        toParentId: anchorMeta.parentId,
        targetId: anchorId,
        position: "next",
      }
      if (
        isNoOpTableMove(
          event.id,
          event.fromParentId,
          event.toParentId,
          event.targetId,
          event.position,
          getSiblings
        )
      ) {
        return null
      }
      return {
        kind: "after",
        axis: "vertical",
        rowId: overId,
        depth: anchorMeta.depth,
        rect: overRect,
        event,
      }
    },
    [metaMap, isTree, layout, rtl, getSiblings, wrapperRef]
  )

  const keyboardCoordinateGetter = React.useCallback<KeyboardCoordinateGetter>(
    (event, { currentCoordinates, context }) => {
      const { active, droppableRects, droppableContainers, collisionRect } =
        context
      if (!active || !collisionRect) return undefined

      const inlineBackKey = rtl ? "ArrowRight" : "ArrowLeft"
      const inlineForwardKey = rtl ? "ArrowLeft" : "ArrowRight"

      if (layout === "grid") {
        const isForward =
          event.code === "ArrowDown" || event.code === inlineForwardKey
        const isBackward =
          event.code === "ArrowUp" || event.code === inlineBackKey
        if (!isForward && !isBackward) return undefined
        event.preventDefault()

        const activeId = String(active.id)
        const subtree = draggedSubtreeRef.current
        const items: {
          id: string
          rect: ClientRect
          meta: SortableRowMeta | undefined
        }[] = []
        for (const [containerId] of droppableContainers) {
          const id = String(containerId)
          if (id === activeId || subtree.has(id)) continue
          const rect = droppableRects.get(containerId)
          if (!rect || rect.height === 0) continue
          items.push({ id, rect, meta: metaMap.get(id) })
        }
        items.sort((a, b) => {
          if (Math.abs(a.rect.top - b.rect.top) > 16) {
            return a.rect.top - b.rect.top
          }
          return rtl ? b.rect.left - a.rect.left : a.rect.left - b.rect.left
        })

        const wrapWidth = wrapperRef.current?.getBoundingClientRect().width ?? 0
        const stops: { x: number; y: number }[] = []
        let prevKey = ""
        for (const item of items) {
          const isFullWidth =
            (isTree &&
              item.meta?.expanded &&
              item.meta.childrenIds.length > 0) ||
            (wrapWidth > 0 && item.rect.width >= wrapWidth * 0.7)
          const cx = item.rect.left + item.rect.width / 2
          const cy = item.rect.top + item.rect.height / 2
          const canNest = Boolean(isTree && item.meta?.canDropIn)
          const candidates: { x: number; y: number }[] = isFullWidth
            ? canNest
              ? [
                  { x: cx, y: item.rect.top + item.rect.height * 0.12 },
                  { x: cx, y: cy },
                  { x: cx, y: item.rect.top + item.rect.height * 0.88 },
                ]
              : [
                  { x: cx, y: item.rect.top + item.rect.height * 0.2 },
                  { x: cx, y: item.rect.top + item.rect.height * 0.8 },
                ]
            : canNest
              ? [
                  {
                    x: rtl
                      ? item.rect.right - item.rect.width * 0.12
                      : item.rect.left + item.rect.width * 0.12,
                    y: cy,
                  },
                  { x: cx, y: cy },
                  {
                    x: rtl
                      ? item.rect.right - item.rect.width * 0.88
                      : item.rect.left + item.rect.width * 0.88,
                    y: cy,
                  },
                ]
              : [
                  {
                    x: rtl
                      ? item.rect.right - item.rect.width * 0.2
                      : item.rect.left + item.rect.width * 0.2,
                    y: cy,
                  },
                  {
                    x: rtl
                      ? item.rect.right - item.rect.width * 0.8
                      : item.rect.left + item.rect.width * 0.8,
                    y: cy,
                  },
                ]

          for (const pt of candidates) {
            const drop = computeDropIndicator(item.id, item.rect, pt.x, pt.y, 0)
            if (!drop) continue
            const slotKey =
              drop.kind === "inside"
                ? `in:${drop.event.toParentId}`
                : (() => {
                    const siblings = getSiblings(drop.event.toParentId).filter(
                      (s) => s !== activeId
                    )
                    const idx =
                      drop.event.targetId === null
                        ? siblings.length
                        : siblings.indexOf(drop.event.targetId) +
                          (drop.event.position === "next" ? 1 : 0)
                    return `${drop.event.toParentId ?? "\u0000"}:${idx}`
                  })()
            if (slotKey === prevKey) continue
            prevKey = slotKey
            stops.push(pt)
          }
        }
        if (stops.length === 0) return undefined

        const currentCenterX = collisionRect.left + collisionRect.width / 2
        const currentCenterY = collisionRect.top + collisionRect.height / 2
        const offsetX = currentCenterX - currentCoordinates.x
        const offsetY = currentCenterY - currentCoordinates.y

        let closestIndex = 0
        let closestDist = Infinity
        stops.forEach((pt, idx) => {
          const d = Math.hypot(pt.x - currentCenterX, pt.y - currentCenterY)
          if (d < closestDist) {
            closestDist = d
            closestIndex = idx
          }
        })
        const nextIndex = isForward
          ? closestDist < 6
            ? Math.min(stops.length - 1, closestIndex + 1)
            : closestIndex
          : closestDist < 6
            ? Math.max(0, closestIndex - 1)
            : closestIndex
        const target = stops[nextIndex]
        if (!target) return undefined
        return {
          x: target.x - offsetX,
          y: target.y - offsetY,
        }
      }

      if (
        isTree &&
        (event.code === inlineBackKey || event.code === inlineForwardKey)
      ) {
        event.preventDefault()
        const sign =
          event.code === inlineBackKey ? (rtl ? 1 : -1) : rtl ? -1 : 1
        return {
          x: currentCoordinates.x + sign * TABLE_OUTDENT_STEP,
          y: currentCoordinates.y,
        }
      }

      if (event.code !== "ArrowDown" && event.code !== "ArrowUp") {
        return undefined
      }
      event.preventDefault()

      const activeId = String(active.id)
      const subtree = draggedSubtreeRef.current
      const rows: {
        id: string
        rect: ClientRect
        meta: SortableRowMeta | undefined
      }[] = []
      for (const [containerId] of droppableContainers) {
        const id = String(containerId)
        if (id !== activeId && subtree.has(id)) continue
        const rect = droppableRects.get(containerId)
        if (!rect || rect.height === 0) continue
        rows.push({ id, rect, meta: metaMap.get(id) })
      }
      rows.sort((a, b) => a.rect.top - b.rect.top)

      // Collect distinct valid drop stops so every ArrowDown / ArrowUp press changes the target.
      const stops: number[] = []
      let prevKey = ""
      for (const row of rows) {
        if (row.id === activeId) continue
        const candidates =
          isTree && row.meta?.canDropIn
            ? [
                row.rect.top + row.rect.height * 0.12,
                row.rect.top + row.rect.height * 0.5,
                row.rect.top + row.rect.height * 0.88,
              ]
            : [
                row.rect.top + row.rect.height * 0.2,
                row.rect.top + row.rect.height * 0.8,
              ]

        for (const y of candidates) {
          const drop = computeDropIndicator(
            row.id,
            row.rect,
            row.rect.left + row.rect.width / 2,
            y,
            0
          )
          if (!drop) continue
          // Deduplicate consecutive stops that represent the same gap under the same parent
          const slotKey =
            drop.kind === "inside"
              ? `in:${drop.event.toParentId}`
              : (() => {
                  const siblings = getSiblings(drop.event.toParentId).filter(
                    (s) => s !== activeId
                  )
                  const idx =
                    drop.event.targetId === null
                      ? siblings.length
                      : siblings.indexOf(drop.event.targetId) +
                        (drop.event.position === "next" ? 1 : 0)
                  return `${drop.event.toParentId ?? "\u0000"}:${idx}`
                })()
          if (slotKey === prevKey) continue
          prevKey = slotKey
          stops.push(y)
        }
      }
      if (stops.length === 0) return undefined

      const currentCenterY = collisionRect.top + collisionRect.height / 2
      const offsetY = currentCenterY - currentCoordinates.y
      const nextStop =
        event.code === "ArrowDown"
          ? stops.find((y) => y > currentCenterY + 2)
          : [...stops].reverse().find((y) => y < currentCenterY - 2)
      if (nextStop === undefined) return undefined

      return {
        x: currentCoordinates.x,
        y: nextStop - offsetY,
      }
    },
    [isTree, layout, rtl, metaMap, computeDropIndicator, getSiblings, wrapperRef]
  )

  const sensors = useSensors(
    // Require 4px movement before starting a drag so normal clicks on the handle do not fire
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: keyboardCoordinateGetter })
  )

  const tableCollisionDetection: CollisionDetection = React.useCallback(
    (args) => {
      lastPointerRef.current = args.pointerCoordinates
      const centerX = args.collisionRect.left + args.collisionRect.width / 2
      const centerY = args.collisionRect.top + args.collisionRect.height / 2
      lastCenterRef.current = { x: centerX, y: centerY }
      const pointY = args.pointerCoordinates
        ? args.pointerCoordinates.y
        : centerY
      const pointX = args.pointerCoordinates
        ? args.pointerCoordinates.x
        : centerX

      let minTop = Infinity
      let maxBottom = -Infinity
      let minLeft = Infinity
      let maxRight = -Infinity
      let bestId: string | number | null = null
      let bestDist = Infinity

      for (const container of args.droppableContainers) {
        const rect = args.droppableRects.get(container.id)
        if (!rect || rect.height === 0) continue
        if (rect.top < minTop) minTop = rect.top
        if (rect.bottom > maxBottom) maxBottom = rect.bottom
        if (rect.left < minLeft) minLeft = rect.left
        if (rect.right > maxRight) maxRight = rect.right

        let dist: number
        if (layout === "grid") {
          const dx =
            pointX < rect.left
              ? rect.left - pointX
              : pointX > rect.right
                ? pointX - rect.right
                : 0
          const dy =
            pointY < rect.top
              ? rect.top - pointY
              : pointY > rect.bottom
                ? pointY - rect.bottom
                : 0
          dist = Math.hypot(dx, dy)
        } else {
          dist =
            pointY < rect.top
              ? rect.top - pointY
              : pointY > rect.bottom
                ? pointY - rect.bottom
                : 0
        }
        if (dist < bestDist) {
          bestDist = dist
          bestId = container.id
        }
      }

      if (bestId === null) return []
      const padY = layout === "grid" ? 48 : 40
      const padX = layout === "grid" ? 48 : 96
      if (
        args.pointerCoordinates &&
        (pointY < minTop - padY ||
          pointY > maxBottom + padY ||
          pointX < minLeft - padX ||
          pointX > maxRight + padX)
      ) {
        return []
      }

      return [{ id: bestId }]
    },
    [layout]
  )

  // Auto-expand collapsed tree rows after hovering inside them during drag.
  const autoExpandId =
    isTree && dropIndicator?.kind === "inside" ? dropIndicator.rowId : null
  React.useEffect(() => {
    if (!autoExpandId || !onAutoExpand) return
    const meta = metaMap.get(autoExpandId)
    if (
      !meta ||
      (meta.childrenIds.length === 0 && !meta.hasUnloadedChildren) ||
      meta.expanded
    ) {
      return
    }
    const timer = window.setTimeout(() => onAutoExpand(autoExpandId), 550)
    return () => window.clearTimeout(timer)
  }, [autoExpandId, metaMap, onAutoExpand])

  const resetDrag = React.useCallback(() => {
    activeDragIdRef.current = null
    setActiveDragId(null)
    updateDropIndicator(null)
    lastPointerRef.current = null
    lastCenterRef.current = null
  }, [updateDropIndicator])

  const onDragStart = ({ active }: DragStartEvent) => {
    const id = String(active.id)
    activeDragIdRef.current = id
    setActiveDragId(id)
    updateDropIndicator(null)
  }

  const updateFromEvent = ({ over, delta }: DragMoveEvent | DragOverEvent) => {
    if (!over) {
      updateDropIndicator(null)
      return
    }
    const pointX =
      lastPointerRef.current?.x ??
      lastCenterRef.current?.x ??
      over.rect.left + over.rect.width / 2
    const pointY =
      lastPointerRef.current?.y ??
      lastCenterRef.current?.y ??
      over.rect.top + over.rect.height / 2
    updateDropIndicator(
      computeDropIndicator(String(over.id), over.rect, pointX, pointY, delta.x)
    )
  }

  const onDragEnd = ({ over, delta }: DragEndEvent) => {
    const resolved = over
      ? computeDropIndicator(
          String(over.id),
          over.rect,
          lastPointerRef.current?.x ??
            lastCenterRef.current?.x ??
            over.rect.left + over.rect.width / 2,
          lastPointerRef.current?.y ??
            lastCenterRef.current?.y ??
            over.rect.top + over.rect.height / 2,
          delta.x
        )
      : null
    resetDrag()
    if (resolved) onSort(resolved.event)
  }

  const position = (rowId: UniqueIdentifier) =>
    visibleIds.indexOf(String(rowId)) + 1
  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      messages.dragPickedUp(position(active.id), visibleIds.length),
    onDragOver: ({ over }) =>
      over
        ? messages.dragMoved(position(over.id), visibleIds.length)
        : undefined,
    onDragEnd: ({ over }) =>
      over
        ? messages.dragDropped(position(over.id), visibleIds.length)
        : messages.dragCancelled,
    onDragCancel: () => messages.dragCancelled,
  }

  const dragState = React.useMemo<TableDragState>(
    () => ({
      draggedSubtreeIds,
      insideRowId:
        dropIndicator?.kind === "inside" ? dropIndicator.rowId : null,
    }),
    [draggedSubtreeIds, dropIndicator]
  )

  // Render the insertion line / inside ring overlay relative to the table wrapper
  // so it never clips inside `<td>` overflow or breaks on WebKit `<tr>` positioning.
  const indicatorOverlay = React.useMemo(() => {
    if (!dropIndicator || !wrapperRef.current) return null
    const wrapRect = wrapperRef.current.getBoundingClientRect()
    const { rect } = dropIndicator

    if (dropIndicator.kind === "inside") {
      const top = Math.max(0, rect.top - wrapRect.top)
      const bottom = Math.min(wrapRect.height, rect.bottom - wrapRect.top)
      const height = bottom - top
      if (height <= 0) return null
      if (layout === "grid") {
        const left = Math.max(0, rect.left - wrapRect.left)
        const right = Math.min(wrapRect.width, rect.right - wrapRect.left)
        const width = right - left
        if (width <= 0) return null
        return (
          <div
            aria-hidden
            data-slot="data-table-drop-inside"
            className="pointer-events-none absolute z-20 rounded-[20px] bg-(--liquid-blue)/[0.08] ring-2 ring-inset ring-(--liquid-blue) md:rounded-[16px] dark:bg-(--liquid-blue)/[0.14]"
            style={{ top, left, width, height }}
          />
        )
      }
      return (
        <div
          aria-hidden
          data-slot="data-table-drop-inside"
          className="pointer-events-none absolute inset-x-2 z-20 rounded-lg ring-2 ring-inset ring-(--liquid-blue) md:inset-x-1.5"
          style={{ top, height }}
        />
      )
    }

    if (layout === "grid") {
      if (dropIndicator.axis === "horizontal") {
        const top = Math.max(0, rect.top - wrapRect.top)
        const bottom = Math.min(wrapRect.height, rect.bottom - wrapRect.top)
        const height = bottom - top
        if (height <= 0) return null
        const isStartEdge = dropIndicator.kind === "before"
        const rawX = (rtl ? !isStartEdge : isStartEdge)
          ? rect.left - wrapRect.left - 6
          : rect.right - wrapRect.left + 6
        const lineX = Math.max(3, Math.min(wrapRect.width - 3, rawX))
        return (
          <div
            aria-hidden
            data-slot="data-table-drop-line"
            className="pointer-events-none absolute z-20 flex w-0 -translate-x-1/2 flex-col items-center"
            style={{ top, left: lineX, height }}
          >
            <span className="size-[7px] shrink-0 rounded-full border-2 border-(--liquid-blue) bg-background" />
            <span className="w-[2px] flex-1 rounded-full bg-(--liquid-blue)" />
          </div>
        )
      }

      const rawY =
        (dropIndicator.kind === "before" ? rect.top - 6 : rect.bottom + 6) -
        wrapRect.top
      const lineY = Math.max(3, Math.min(wrapRect.height - 3, rawY))
      const left = Math.max(0, rect.left - wrapRect.left)
      const right = Math.min(wrapRect.width, rect.right - wrapRect.left)
      const width = right - left
      if (width <= 0) return null
      return (
        <div
          aria-hidden
          data-slot="data-table-drop-line"
          className="pointer-events-none absolute z-20 flex h-0 items-center"
          style={{ top: lineY, left, width }}
        >
          <span className="size-[7px] shrink-0 rounded-full border-2 border-(--liquid-blue) bg-background" />
          <span className="h-[2px] flex-1 rounded-full bg-(--liquid-blue)" />
        </div>
      )
    }

    const lineY =
      (dropIndicator.kind === "before" ? rect.top : rect.bottom) - wrapRect.top
    if (lineY < 0 || lineY > wrapRect.height) return null
    const startOffset = isTree ? 40 + dropIndicator.depth * 20 + 8 : 8
    return (
      <div
        aria-hidden
        data-slot="data-table-drop-line"
        className="pointer-events-none absolute z-20 flex h-0 items-center"
        style={{
          top: lineY,
          insetInlineStart: startOffset,
          insetInlineEnd: 8,
        }}
      >
        <span className="size-[7px] shrink-0 rounded-full border-2 border-(--liquid-blue) bg-background" />
        <span className="h-[2px] flex-1 rounded-full bg-(--liquid-blue)" />
      </div>
    )
  }, [dropIndicator, wrapperRef, isTree, layout, rtl])

  const activeDescendantCount = Math.max(0, draggedSubtreeIds.size - 1)
  const overlayPortal =
    activeDragId && renderOverlay && typeof document !== "undefined"
      ? createPortal(
          <DragOverlay dropAnimation={null} zIndex={60}>
            <div {...portalProps}>
              {renderOverlay(activeDragId, activeDescendantCount)}
            </div>
          </DragOverlay>,
          document.body
        )
      : null

  return (
    <DndContext
      id={dndId}
      // Always the same list, also while nothing can be dragged (each row is disabled then): dnd-kit
      // uses it as the dependencies of an effect, whose length must not change
      sensors={sensors}
      collisionDetection={tableCollisionDetection}
      measuring={TABLE_DND_MEASURING}
      accessibility={{
        announcements,
        screenReaderInstructions: { draggable: messages.dragInstructions },
      }}
      onDragStart={onDragStart}
      onDragMove={updateFromEvent}
      onDragOver={updateFromEvent}
      onDragEnd={onDragEnd}
      onDragCancel={resetDrag}
    >
      <TableDragStateContext.Provider value={dragState}>
        <div ref={wrapperRef} className="relative flex min-h-0 flex-col">
          {children}
          {indicatorOverlay}
        </div>
        {overlayPortal}
      </TableDragStateContext.Provider>
    </DndContext>
  )
}

/** Sortable table row that registers as both draggable (via its handle) and a drop target. */
export function SortableTableRow({
  id,
  disabled = false,
  className,
  children,
  ...props
}: React.ComponentProps<typeof TableRow> & {
  id: string
  disabled?: boolean
}) {
  const {
    setNodeRef: setDragRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    isDragging,
  } = useDraggable({ id, disabled })
  const { setNodeRef: setDropRef } = useDroppable({ id })
  const { draggedSubtreeIds, insideRowId } = React.useContext(
    TableDragStateContext
  )

  const setRowRef = React.useCallback(
    (node: HTMLTableRowElement | null) => {
      setDragRef(node)
      setDropRef(node)
    },
    [setDragRef, setDropRef]
  )

  const inDraggedSubtree = isDragging || draggedSubtreeIds.has(id)
  const isDropInside = insideRowId === id

  const dragValue = React.useMemo<RowDrag>(
    () => ({ setActivatorNodeRef, attributes, listeners, disabled }),
    [setActivatorNodeRef, attributes, listeners, disabled]
  )

  return (
    <RowDragContext.Provider value={dragValue}>
      <TableRow
        ref={setRowRef}
        data-dragging={inDraggedSubtree ? "" : undefined}
        data-drop-inside={isDropInside ? "" : undefined}
        className={cn(
          inDraggedSubtree && "opacity-45",
          isDropInside &&
            "bg-(--liquid-blue)/14 hover:bg-(--liquid-blue)/14 dark:bg-(--liquid-blue)/22 dark:hover:bg-(--liquid-blue)/22",
          className
        )}
        {...props}
      >
        {children}
      </TableRow>
    </RowDragContext.Provider>
  )
}

/** Sortable grid card wrapper registering as both draggable (via its handle) and a drop target. */
export function SortableGridItem({
  id,
  disabled = false,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  id: string
  disabled?: boolean
}) {
  const {
    setNodeRef: setDragRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    isDragging,
  } = useDraggable({ id, disabled })
  const { setNodeRef: setDropRef } = useDroppable({ id })
  const { draggedSubtreeIds, insideRowId } = React.useContext(
    TableDragStateContext
  )

  const setItemRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      setDragRef(node)
      setDropRef(node)
    },
    [setDragRef, setDropRef]
  )

  const inDraggedSubtree = isDragging || draggedSubtreeIds.has(id)
  const isDropInside = insideRowId === id

  const dragValue = React.useMemo<RowDrag>(
    () => ({ setActivatorNodeRef, attributes, listeners, disabled }),
    [setActivatorNodeRef, attributes, listeners, disabled]
  )

  return (
    <RowDragContext.Provider value={dragValue}>
      <div
        ref={setItemRef}
        data-slot="data-table-grid-item"
        data-dragging={inDraggedSubtree ? "" : undefined}
        data-drop-inside={isDropInside ? "" : undefined}
        className={cn(
          "flex min-w-0 flex-col",
          inDraggedSubtree && "opacity-45",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </RowDragContext.Provider>
  )
}

/** Drag handle rendered in the leading column when `DataTable` is sortable. */
export function RowDragHandle({ label }: { label: string }) {
  const drag = React.useContext(RowDragContext)
  if (!drag) return null
  if (drag.disabled) {
    return <span aria-hidden className="block size-7 md:size-6" />
  }

  return (
    <button
      type="button"
      ref={drag.setActivatorNodeRef}
      {...drag.attributes}
      {...drag.listeners}
      // Omit dnd-kit's hardcoded English "sortable" roledescription
      aria-roledescription={undefined}
      aria-label={label}
      className={cn(
        "flex size-7 touch-none items-center justify-center rounded-full text-muted-foreground outline-none md:size-6",
        "cursor-grab hover:bg-black/[0.06] hover:text-foreground active:cursor-grabbing dark:hover:bg-white/[0.1]",
        "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40"
      )}
    >
      <GripVerticalIcon className="size-4" />
    </button>
  )
}
