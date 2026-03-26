import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { getTasksForCurrentUser } from "@/features/kanban/api/tasks";
import { taskQueryKeys } from "@/features/kanban/hooks/taskQueryKeys";
import { supabase } from "@/lib/supabase";
import type { Task } from "@/features/kanban/types/task.types";
import { removeTaskFromList, prependTaskUnique, replaceTaskInList } from "@/features/kanban/hooks/taskQueryUtils";

/**
 * Loads all tasks for the signed-in user. `userId` gates the query until auth is ready;
 * the API still resolves the user via `getUser()` so data always matches the session.
 */
export function useTasks(userId: string | undefined, enabled: boolean) {
  const qc = useQueryClient();

  const queryKey = useMemo(
    () => (userId ? taskQueryKeys.list(userId) : ["tasks", "list", "pending"]),
    [userId]
  );

  useEffect(() => {
    if (!userId || !enabled) return;

    const channel = supabase
      .channel(`realtime:tasks:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tasks",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const eventType = payload.eventType as string | undefined;
          const next = payload.new as Task | undefined;
          const prevRow = payload.old as Task | undefined;

          // Defensive: ensure we only mutate current user's cache even if filters ever change.
          const rowUserId = (next ?? prevRow)?.user_id;
          if (!rowUserId || rowUserId !== userId) return;

          qc.setQueryData<Task[]>(queryKey, (current) => {
            const cur = current ?? [];
            if (eventType === "INSERT" && next) {
              return prependTaskUnique(cur, next);
            }
            if (eventType === "UPDATE" && next) {
              return replaceTaskInList(cur, next);
            }
            if (eventType === "DELETE" && prevRow) {
              return removeTaskFromList(cur, prevRow.id);
            }
            return cur;
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [enabled, qc, queryKey, userId]);

  return useQuery({
    queryKey,
    queryFn: () => getTasksForCurrentUser(),
    enabled: Boolean(userId) && enabled,
    staleTime: 15_000,
  });
}
