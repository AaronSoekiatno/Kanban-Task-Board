import { supabase } from "@/lib/supabase";

/** Resolves the JWT-backed user id; use at the start of each task API call. */
export async function getCurrentUserIdOrThrow(): Promise<string> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) throw error;
  if (!user?.id) {
    throw new Error("Not authenticated");
  }

  return user.id;
}
