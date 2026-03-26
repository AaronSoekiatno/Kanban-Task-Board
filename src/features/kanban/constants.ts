import type { TaskStatus } from "@/types/database.types";

export const COLUMN_ORDER: TaskStatus[] = [
  "todo",
  "in_progress",
  "in_review",
  "done",
];

export const COLUMN_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  in_review: "In Review",
  done: "Done",
};

export function isTaskStatus(value: string): value is TaskStatus {
  return (COLUMN_ORDER as string[]).includes(value);
}
