import { useMutation, useQueryClient } from "@tanstack/react-query";
import { moveTaskToStatus } from "@/features/kanban/api/tasks";
import { invalidateTasksForUser, taskQueryKeys } from "@/features/kanban/hooks/taskQueryKeys";
import { patchTaskInList, replaceTaskInList } from "@/features/kanban/hooks/taskQueryUtils";
import type { Task, TaskStatus } from "@/features/kanban/types/task.types";

type Vars = { taskId: string; status: TaskStatus };

/**
 * Drag-and-drop status changes: optimistic `status` patch for instant column moves, rollback on error,
 * then server row merge + list invalidation so timestamps stay correct.
 */
export function useMoveTask(userId: string | undefined) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, status }: Vars) => {
      if (!userId) throw new Error("Not signed in");
      return moveTaskToStatus(taskId, status);
    },
    onMutate: async ({ taskId, status }) => {
      if (!userId) return;
      await qc.cancelQueries({ queryKey: taskQueryKeys.list(userId) });
      const previous = qc.getQueryData<Task[]>(taskQueryKeys.list(userId));
      qc.setQueryData<Task[]>(taskQueryKeys.list(userId), (old) =>
        patchTaskInList(old, taskId, { status })
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (userId && ctx?.previous !== undefined) {
        qc.setQueryData(taskQueryKeys.list(userId), ctx.previous);
      }
    },
    onSuccess: (serverTask) => {
      if (!userId) return;
      qc.setQueryData<Task[]>(taskQueryKeys.list(userId), (old) =>
        replaceTaskInList(old, serverTask)
      );
    },
    onSettled: () => {
      void invalidateTasksForUser(qc, userId);
    },
  });
}
