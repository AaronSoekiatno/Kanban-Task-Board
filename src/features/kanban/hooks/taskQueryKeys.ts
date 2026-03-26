import type { QueryClient } from "@tanstack/react-query";

/**
 * Hierarchical keys for task queries — use for lookups, invalidation, and prefetch.
 *
 * - `taskQueryKeys.all` — every task-related query
 * - `taskQueryKeys.list(userId)` — the current user’s task list (used by `useTasks`)
 */
export const taskQueryKeys = {
  all: ["tasks"] as const,
  lists: () => [...taskQueryKeys.all, "list"] as const,
  list: (userId: string) => [...taskQueryKeys.lists(), userId] as const,
  details: () => [...taskQueryKeys.all, "detail"] as const,
  detail: (userId: string, taskId: string) => [...taskQueryKeys.details(), userId, taskId] as const,
};

/** Marks the user’s list stale and refetches active observers (server truth after mutations). */
export function invalidateTasksForUser(qc: QueryClient, userId: string | undefined) {
  if (!userId) return;
  return qc.invalidateQueries({ queryKey: taskQueryKeys.list(userId) });
}
