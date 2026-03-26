import type { DragOverEvent } from "@dnd-kit/core";
import { useCallback, useMemo, useRef } from "react";
import { applyDragOverToLayout } from "@/features/kanban/dnd/applyDragOver";
import {
  buildColumnLayoutFromTasks,
  type ColumnLayout,
} from "@/features/kanban/dnd/columnLayout";
import type { Task } from "@/features/kanban/types/task.types";

/**
 * Controlled column item ids while dragging (multi-container sortable).
 * Keeps a ref in sync for reliable `onDragEnd` reads before React commits.
 */
export function useKanbanDragLayout(tasks: Task[]) {
  const baseline = useMemo(() => buildColumnLayoutFromTasks(tasks), [tasks]);
  const layoutRef = useRef<ColumnLayout>(baseline);

  const beginDrag = useCallback(() => {
    layoutRef.current = baseline;
  }, [baseline]);

  const endDrag = useCallback(() => {
    layoutRef.current = baseline;
  }, [baseline]);

  const onDragOver = useCallback(
    (event: DragOverEvent) => {
      const base = layoutRef.current;
      const next = applyDragOverToLayout(event, base);
      if (next !== base) layoutRef.current = next;
    },
    []
  );

  const getLayoutAtDrop = useCallback(() => layoutRef.current, []);

  return {
    /** Ids per column for `SortableContext` */
    // Important: keep rendering stable during hover to avoid "dropping" before release.
    // We only update `layoutRef.current` for reliable `onDragEnd` computations.
    columnLayout: baseline,
    /** Last layout during drag — prefer in `onDragEnd` */
    getLayoutAtDrop,
    beginDrag,
    endDrag,
    onDragOver,
  };
}
