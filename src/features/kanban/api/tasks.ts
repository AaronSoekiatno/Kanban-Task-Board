import { supabase } from "@/lib/supabase";
import { getCurrentUserIdOrThrow } from "@/features/kanban/api/taskAuth";
import type { CreateTaskPayload, Task, TaskStatus, UpdateTaskPayload } from "@/features/kanban/types/task.types";
import type { TaskInsert } from "@/types/database.types";

/**
 * Task data access (Supabase + RLS).
 * All reads/writes are scoped to `getCurrentUserIdOrThrow()` so callers can pair with React Query
 * optimistic updates: each mutator returns the authoritative row (or void for delete) after the request.
 */

export async function getTasksForCurrentUser(): Promise<Task[]> {
  const userId = await getCurrentUserIdOrThrow();

  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .returns<Task[]>();

  if (error) throw error;
  return data ?? [];
}

function toInsertRow(userId: string, input: CreateTaskPayload): TaskInsert {
  return {
    user_id: userId,
    title: input.title.trim(),
    description: input.description?.trim() || null,
    priority: input.priority ?? "normal",
    due_date: input.due_date ?? null,
    status: input.status ?? "todo",
    assignee_tag_id: input.assignee_tag_id ?? null,
  };
}

export async function createTask(input: CreateTaskPayload): Promise<Task> {
  const userId = await getCurrentUserIdOrThrow();
  const row = toInsertRow(userId, input);

  const { data, error } = await supabase
    .from("tasks")
    .insert(row)
    .select()
    .single()
    .returns<Task>();

  if (error) throw error;
  return data;
}

export async function updateTask(taskId: string, updates: UpdateTaskPayload): Promise<Task> {
  const userId = await getCurrentUserIdOrThrow();

  if (Object.keys(updates).length === 0) {
    throw new Error("updateTask: no fields to update");
  }

  const { data, error } = await supabase
    .from("tasks")
    .update(updates)
    .eq("id", taskId)
    .eq("user_id", userId)
    .select()
    .single()
    .returns<Task>();

  if (error) throw error;
  return data;
}

export async function deleteTask(taskId: string): Promise<void> {
  const userId = await getCurrentUserIdOrThrow();

  const { error } = await supabase.from("tasks").delete().eq("id", taskId).eq("user_id", userId);

  if (error) throw error;
}

export async function moveTaskToStatus(taskId: string, status: TaskStatus): Promise<Task> {
  return updateTask(taskId, { status });
}
