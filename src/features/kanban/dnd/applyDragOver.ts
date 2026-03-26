import type { DragOverEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import {
  cloneLayout,
  findColumnForTaskId,
  maybeNextLayout,
  parseBoardColumnDropId,
  type ColumnLayout,
} from "@/features/kanban/dnd/columnLayout";
/**
 * Updates a multi-column layout while dragging (sortable + cross-container moves).
 * Mirrors dnd-kit “multiple sortable containers” behaviour.
 */
export function applyDragOverToLayout(event: DragOverEvent, layout: ColumnLayout): ColumnLayout {
  const { active, over } = event;
  if (!over) return layout;

  const activeId = String(active.id);
  const overId = String(over.id);
  if (activeId === overId) return layout;

  const next = cloneLayout(layout);

  const activeContainer = findColumnForTaskId(activeId, next);
  const overColumn =
    parseBoardColumnDropId(overId) ?? findColumnForTaskId(overId, next);

  if (!activeContainer || !overColumn) return layout;

  if (activeContainer === overColumn) {
    const col = next[activeContainer];
    const oldIndex = col.indexOf(activeId);
    const newIndex = col.indexOf(overId);
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return layout;
    next[activeContainer] = arrayMove(col, oldIndex, newIndex);
    return maybeNextLayout(layout, next) ?? layout;
  }

  const from = [...next[activeContainer]];
  const to = [...next[overColumn]];
  const fromIndex = from.indexOf(activeId);
  if (fromIndex === -1) return layout;

  from.splice(fromIndex, 1);
  next[activeContainer] = from;

  const overIndexInTarget = parseBoardColumnDropId(overId) != null ? -1 : to.indexOf(overId);
  const insertAt = overIndexInTarget === -1 ? to.length : overIndexInTarget;
  to.splice(insertAt, 0, activeId);
  next[overColumn] = to;

  return maybeNextLayout(layout, next) ?? layout;
}
