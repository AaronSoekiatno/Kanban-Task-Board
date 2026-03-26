import { supabase } from "@/lib/supabase";
import { getCurrentUserIdOrThrow } from "@/features/kanban/api/taskAuth";
import type { CreateTaskCommentPayload, TaskComment } from "@/features/kanban/types/taskComment.types";

/**
 * Task comment data access (Supabase + RLS).
 * RLS ensures users can only select/insert comments on tasks they own.
 */

export async function getTaskComments(taskId: string): Promise<TaskComment[]> {
  // Ensure auth is ready; actual scoping happens in RLS.
  await getCurrentUserIdOrThrow();

  const { data, error } = await supabase
    .from("task_comments")
    .select("*")
    .eq("task_id", taskId)
    .order("created_at", { ascending: true })
    .returns<TaskComment[]>();

  if (error) throw error;
  return data ?? [];
}

export async function createTaskComment(taskId: string, input: CreateTaskCommentPayload): Promise<TaskComment> {
  const userId = await getCurrentUserIdOrThrow();
  const content = input.content.trim();
  if (!content) throw new Error("Comment cannot be empty.");

  const { data, error } = await supabase
    .from("task_comments")
    .insert({
      task_id: taskId,
      user_id: userId,
      content,
    })
    .select("*")
    .single()
    .returns<TaskComment>();

  if (error) throw error;
  if (!data) throw new Error("Comment insert failed: no row returned.");
  return data;
}

