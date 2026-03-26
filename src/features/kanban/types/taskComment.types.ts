/**
 * Application-level task comment types (aligned with `public.task_comments` / `Database`).
 */

import type { TaskCommentRow } from "@/types/database.types";

/** Persisted comment row */
export type TaskComment = TaskCommentRow;

export type CreateTaskCommentPayload = {
  content: string;
};

