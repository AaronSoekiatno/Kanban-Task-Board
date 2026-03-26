import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTask } from "@/features/kanban/api/tasks";
import { invalidateTasksForUser, taskQueryKeys } from "@/features/kanban/hooks/taskQueryKeys";
import { prependTaskUnique } from "@/features/kanban/hooks/taskQueryUtils";
import type { CreateTaskPayload, Task } from "@/features/kanban/types/task.types";

/**
 * Creates a task (server sets `user_id`). On success, prepends the returned row so the UI updates immediately;
 * `onSettled` invalidates to reconcile ordering/`updated_at` with the server.
 */
export function useCreateTask(userId: string | undefined) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskPayload) => {
      if (!userId) throw new Error("Not signed in");
      return createTask(input);
    },
    onSuccess: (created) => {
      if (!userId) return;
      qc.setQueryData<Task[]>(taskQueryKeys.list(userId), (prev) =>
        prependTaskUnique(prev, created)
      );
    },
    onSettled: () => {
      void invalidateTasksForUser(qc, userId);
    },
  });
}
