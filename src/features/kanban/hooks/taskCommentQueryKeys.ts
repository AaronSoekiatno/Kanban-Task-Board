import type { QueryClient } from "@tanstack/react-query";

export const taskCommentQueryKeys = {
  all: ["task-comments"] as const,
  forTask: (userId: string, taskId: string) => [...taskCommentQueryKeys.all, userId, taskId] as const,
};

export function invalidateTaskCommentsForTask(
  qc: QueryClient,
  userId: string | undefined,
  taskId: string | undefined
) {
  if (!userId || !taskId) return;
  return qc.invalidateQueries({ queryKey: taskCommentQueryKeys.forTask(userId, taskId) });
}

