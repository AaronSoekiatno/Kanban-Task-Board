import type { TaskPriority, TaskStatus } from "@/features/kanban/types/task.types";

/** Column order left → right on the board */
export const COLUMN_ORDER: readonly TaskStatus[] = [
  "todo",
  "in_progress",
  "in_review",
  "done",
] as const;

export const COLUMN_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  in_review: "In Review",
  done: "Done",
};

/** Header accent (column identity at a glance) */
export const COLUMN_ACCENT: Record<TaskStatus, string> = {
  todo: "bg-slate-400",
  in_progress: "bg-blue-500",
  in_review: "bg-violet-500",
  done: "bg-emerald-500",
};

/** Thoughtful empty states — one per workflow stage */
export const COLUMN_EMPTY_COPY: Record<TaskStatus, {body: string }> = {
  todo: {
    body: "Plan tasks here!",
  },
  in_progress: {
    body: "Drag active cards here!",
  },
  in_review: {
    body: "Drop and review tasks here!",
  },
  done: {
    body: "Ship tasks here! Reopen anytime!",
  },
};

/** `{ id, label }` pairs for rendering column headers / mobile selectors */
export const BOARD_COLUMNS: readonly { id: TaskStatus; label: string }[] = COLUMN_ORDER.map((status) => ({
  id: status,
  label: COLUMN_LABELS[status],
}));

export const DEFAULT_TASK_STATUS: TaskStatus = "todo";
export const DEFAULT_TASK_PRIORITY: TaskPriority = "normal";

export function isTaskStatus(value: string): value is TaskStatus {
  return (COLUMN_ORDER as readonly string[]).includes(value);
}
