import { useQuery } from "@tanstack/react-query";
import { fetchTasksForUser } from "@/features/kanban/api/tasks";

export const tasksQueryKey = (userId: string | undefined) =>
  ["tasks", userId] as const;

export function useTasks(userId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: tasksQueryKey(userId),
    queryFn: () => fetchTasksForUser(userId!),
    enabled: Boolean(userId) && enabled,
  });
}
