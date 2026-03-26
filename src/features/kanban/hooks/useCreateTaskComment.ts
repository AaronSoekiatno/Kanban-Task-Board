import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTaskComment } from "@/features/kanban/api/taskComments";
import type { CreateTaskCommentPayload } from "@/features/kanban/types/taskComment.types";
import {
  invalidateTaskCommentsForTask,
} from "@/features/kanban/hooks/taskCommentQueryKeys";

export function useCreateTaskComment(userId: string | undefined, taskId: string | undefined) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskCommentPayload) => {
      if (!taskId) throw new Error("No task selected.");
      return createTaskComment(taskId, input);
    },
    onSuccess: async () => {
      void invalidateTaskCommentsForTask(qc, userId, taskId);
    },
  });
}

