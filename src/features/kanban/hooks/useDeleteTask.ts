import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteTask } from "@/features/kanban/api/tasks";
import { invalidateTasksForUser, taskQueryKeys } from "@/features/kanban/hooks/taskQueryKeys";
import { removeTaskFromList } from "@/features/kanban/hooks/taskQueryUtils";
import type { Task } from "@/features/kanban/types/task.types";

/**
 * Removes a task optimistically; restores the list if the delete fails.
 */
export function useDeleteTask(userId: string | undefined) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => {
      if (!userId) throw new Error("Not signed in");
      return deleteTask(taskId);
    },
    onMutate: async (taskId) => {
      if (!userId) return;
      await qc.cancelQueries({ queryKey: taskQueryKeys.list(userId) });
      const previous = qc.getQueryData<Task[]>(taskQueryKeys.list(userId));
      qc.setQueryData<Task[]>(taskQueryKeys.list(userId), (old) =>
        removeTaskFromList(old, taskId)
      );
      return { previous };
    },
    onError: (_err, _taskId, ctx) => {
      if (userId && ctx?.previous !== undefined) {
        qc.setQueryData(taskQueryKeys.list(userId), ctx.previous);
      }
    },
    onSettled: () => {
      void invalidateTasksForUser(qc, userId);
    },
  });
}
