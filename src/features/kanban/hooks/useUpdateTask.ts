import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTask } from "@/features/kanban/api/tasks";
import { invalidateTasksForUser, taskQueryKeys } from "@/features/kanban/hooks/taskQueryKeys";
import { patchTaskInList, replaceTaskInList } from "@/features/kanban/hooks/taskQueryUtils";
import type { Task, UpdateTaskPayload } from "@/features/kanban/types/task.types";

type Vars = { taskId: string; updates: UpdateTaskPayload };

/**
 * General-purpose field updates. Optimistic patch + rollback; server row replaces the task on success.
 */
export function useUpdateTask(userId: string | undefined) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, updates }: Vars) => {
      if (!userId) throw new Error("Not signed in");
      return updateTask(taskId, updates);
    },
    onMutate: async ({ taskId, updates }) => {
      if (!userId) return;
      await qc.cancelQueries({ queryKey: taskQueryKeys.list(userId) });
      const previous = qc.getQueryData<Task[]>(taskQueryKeys.list(userId));
      qc.setQueryData<Task[]>(taskQueryKeys.list(userId), (old) =>
        patchTaskInList(old, taskId, updates)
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
