import { supabase } from "@/lib/supabaseClient";
import type { TaskInsert, TaskPriority, TaskRow, TaskStatus } from "@/types/database.types";

export async function fetchTasksForUser(userId: string): Promise<TaskRow[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as TaskRow[];
}

export type CreateTaskInput = {
  title: string;
  description?: string | null;
  priority?: TaskPriority;
  due_date?: string | null;
  status?: TaskStatus;
};

export async function createTask(
  userId: string,
  input: CreateTaskInput
): Promise<TaskRow> {
  const row: TaskInsert = {
    user_id: userId,
    title: input.title.trim(),
    description: input.description?.trim() || null,
    priority: input.priority ?? "normal",
    due_date: input.due_date ?? null,
    status: input.status ?? "todo",
  };

  const { data, error } = await supabase.from("tasks").insert(row).select().single();

  if (error) throw error;
  return data as TaskRow;
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus
): Promise<TaskRow> {
  const { data, error } = await supabase
    .from("tasks")
    .update({ status })
    .eq("id", taskId)
    .select()
    .single();

  if (error) throw error;
  return data as TaskRow;
}
