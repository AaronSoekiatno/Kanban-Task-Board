/**
 * Application-level task types (aligned with `public.tasks` / `Database`).
 * Use these in UI and hooks; DB schema aliases live in `@/types/database.types`.
 */

import type { TaskRow, TaskPriority as DbTaskPriority, TaskStatus as DbTaskStatus } from "@/types/database.types";

/** Persisted task row — same shape as Supabase `tasks` row */
export type Task = TaskRow;

export type TaskStatus = DbTaskStatus;
export type TaskPriority = DbTaskPriority;

/** Fields clients may send when creating a task (`user_id` is set server-side from the session) */
export type CreateTaskPayload = {
  title: string;
  description?: string | null;
  priority?: TaskPriority;
  due_date?: string | null;
  status?: TaskStatus;
  assignee_tag_id?: string | null;
};

/** Partial update for editable columns (RLS + API still scope by current user) */
export type UpdateTaskPayload = Partial<
  Pick<Task, "title" | "description" | "status" | "priority" | "due_date" | "assignee_tag_id">
>;
