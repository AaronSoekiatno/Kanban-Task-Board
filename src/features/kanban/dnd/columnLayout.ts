import { COLUMN_ORDER, isTaskStatus } from "@/features/kanban/constants";
import type { Task, TaskStatus } from "@/features/kanban/types/task.types";

/** Task id lists per column — drives `SortableContext` and drag-over previews */
export type ColumnLayout = Record<TaskStatus, string[]>;

const BOARD_COL_PREFIX = "board-col:" as const;

/** Droppable id for the column shell (must differ from `SortableContext` ids). */
export function boardColumnDropId(status: TaskStatus): string {
  return `${BOARD_COL_PREFIX}${status}`;
}

export function parseBoardColumnDropId(id: string): TaskStatus | null {
  if (!id.startsWith(BOARD_COL_PREFIX)) return null;
  const s = id.slice(BOARD_COL_PREFIX.length);
  return isTaskStatus(s) ? s : null;
}

export function buildColumnLayoutFromTasks(tasks: Task[]): ColumnLayout {
  const map: Record<TaskStatus, Task[]> = {
    todo: [],
    in_progress: [],
    in_review: [],
    done: [],
  };
  for (const t of tasks) {
    map[t.status].push(t);
  }
  for (const k of COLUMN_ORDER) {
    map[k].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }
  return COLUMN_ORDER.reduce(
    (acc, k) => {
      acc[k] = map[k].map((t) => t.id);
      return acc;
    },
    {} as ColumnLayout
  );
}

/** Which column currently contains this task id (after drag-over mutations) */
export function findColumnForTaskId(taskId: string, layout: ColumnLayout): TaskStatus | null {
  for (const s of COLUMN_ORDER) {
    if (layout[s].includes(taskId)) return s;
  }
  return null;
}

/** Column hit by pointer: column droppable, or a task id (resolve its column). */
export function resolvePointerColumn(overId: string, layout: ColumnLayout): TaskStatus | null {
  return parseBoardColumnDropId(overId) ?? findColumnForTaskId(overId, layout);
}

/**
 * Flat task list ordered as columns left→right, top→bottom; `status` follows column placement.
 * Used after drop to align React Query cache with the board without waiting for refetch.
 */
export function rebuildTasksFromLayout(tasks: Task[], layout: ColumnLayout): Task[] {
  const byId = new Map(tasks.map((t) => [t.id, t] as const));
  const out: Task[] = [];
  for (const status of COLUMN_ORDER) {
    for (const id of layout[status]) {
      const row = byId.get(id);
      if (!row) continue;
      out.push(row.status === status ? row : { ...row, status });
    }
  }
  return out;
}

function layoutsEqual(a: ColumnLayout, b: ColumnLayout): boolean {
  for (const k of COLUMN_ORDER) {
    const x = a[k];
    const y = b[k];
    if (x.length !== y.length) return false;
    for (let i = 0; i < x.length; i++) {
      if (x[i] !== y[i]) return false;
    }
  }
  return true;
}

export function cloneLayout(layout: ColumnLayout): ColumnLayout {
  return COLUMN_ORDER.reduce(
    (acc, k) => {
      acc[k] = [...layout[k]];
      return acc;
    },
    {} as ColumnLayout
  );
}

export function maybeNextLayout(prev: ColumnLayout, next: ColumnLayout): ColumnLayout | null {
  return layoutsEqual(prev, next) ? null : next;
}
