import { supabase } from "@/lib/supabase";
import { getCurrentUserIdOrThrow } from "@/features/kanban/api/taskAuth";
import type { AssigneeTag } from "@/features/kanban/types/assigneeTag.types";

function normalizeAssigneeTagName(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Allow users to type "@Bob" (or "Bob").
  const withoutAt = trimmed.startsWith("@") ? trimmed.slice(1).trim() : trimmed;
  return withoutAt || null;
}

export async function getAssigneeTagsForCurrentUser(): Promise<AssigneeTag[]> {
  await getCurrentUserIdOrThrow();
  const { data, error } = await supabase
    .from("assignee_tags")
    .select("*")
    .order("name", { ascending: true })
    .returns<AssigneeTag[]>();

  if (error) throw error;
  return data ?? [];
}

/**
 * Ensures the user has a tag with this name and returns it.
 * If `raw` is empty, returns `null` (no assignee).
 */
export async function ensureAssigneeTag(raw: string): Promise<AssigneeTag | null> {
  const normalized = normalizeAssigneeTagName(raw);
  if (!normalized) return null;

  const userId = await getCurrentUserIdOrThrow();
  const nameNormalized = normalized.toLowerCase();

  const { data: existing, error: existingError } = await supabase
    .from("assignee_tags")
    .select("*")
    .eq("user_id", userId)
    .eq("name_normalized", nameNormalized)
    .order("created_at", { ascending: false })
    .limit(1)
    .returns<AssigneeTag[]>();

  if (existingError) throw existingError;
  if (existing && existing.length > 0) return existing[0];

  const { data, error } = await supabase
    .from("assignee_tags")
    .insert({ user_id: userId, name: normalized })
    .select("*")
    .single()
    .returns<AssigneeTag>();

  if (error) throw error;
  if (!data) throw new Error("Assignee tag insert failed: no row returned.");
  return data;
}

