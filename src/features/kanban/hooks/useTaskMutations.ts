import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createTask,
  updateTaskStatus,
  type CreateTaskInput,
} from "@/features/kanban/api/tasks";
import { tasksQueryKey } from "@/features/kanban/hooks/useTasks";
import type { TaskRow, TaskStatus } from "@/types/database.types";

export function useCreateTask(userId: string | undefined) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskInput) => {
      if (!userId) throw new Error("Not signed in");
      return createTask(userId, input);
    },
    onSuccess: () => {
      if (userId) void qc.invalidateQueries({ queryKey: tasksQueryKey(userId) });
    },
  });
}

export function useUpdateTaskStatus(userId: string | undefined) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      updateTaskStatus(taskId, status),
    onMutate: async ({ taskId, status }) => {
      if (!userId) return;
      await qc.cancelQueries({ queryKey: tasksQueryKey(userId) });
      const previous = qc.getQueryData<TaskRow[]>(tasksQueryKey(userId));
      qc.setQueryData<TaskRow[]>(tasksQueryKey(userId), (old) =>
        (old ?? []).map((t) => (t.id === taskId ? { ...t, status } : t))
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (userId && ctx?.previous) {
        qc.setQueryData(tasksQueryKey(userId), ctx.previous);
      }
    },
    onSettled: () => {
      if (userId) void qc.invalidateQueries({ queryKey: tasksQueryKey(userId) });
    },
  });
}
