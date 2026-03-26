import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getTaskComments } from "@/features/kanban/api/taskComments";
import type { TaskComment } from "@/features/kanban/types/taskComment.types";
import { taskCommentQueryKeys } from "@/features/kanban/hooks/taskCommentQueryKeys";

/**
 * Loads comments for a task only when `enabled` is true.
 * This is what keeps the board lightweight until the task detail modal opens.
 */
export function useTaskComments(
  userId: string | undefined,
  taskId: string | undefined,
  enabled: boolean
) {
  const queryKey = useMemo(() => {
    if (!userId || !taskId) return ["task-comments", "pending"] as const;
    return taskCommentQueryKeys.forTask(userId, taskId);
  }, [userId, taskId]);

  return useQuery<TaskComment[]>({
    queryKey,
    queryFn: () => getTaskComments(String(taskId)),
    enabled: Boolean(userId && taskId && enabled),
    staleTime: 15_000,
  });
}

