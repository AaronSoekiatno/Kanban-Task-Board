import { useQuery } from "@tanstack/react-query";
import { getAssigneeTagsForCurrentUser } from "@/features/kanban/api/assigneeTags";
import type { AssigneeTag } from "@/features/kanban/types/assigneeTag.types";

const TAG_QUERY_KEY = ["assignee-tags"] as const;

export function useAssigneeTags(userId: string | undefined, enabled: boolean) {
  return useQuery<AssigneeTag[]>({
    queryKey: userId ? [...TAG_QUERY_KEY, userId] : [...TAG_QUERY_KEY, "pending"],
    queryFn: () => getAssigneeTagsForCurrentUser(),
    enabled: Boolean(userId) && enabled,
    staleTime: 60_000,
  });
}

