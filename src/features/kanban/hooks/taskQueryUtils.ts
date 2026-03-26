import type { Task } from "@/features/kanban/types/task.types";

export function patchTaskInList(
  list: Task[] | undefined,
  taskId: string,
  patch: Partial<Task>
): Task[] {
  return (list ?? []).map((t) => (t.id === taskId ? { ...t, ...patch } : t));
}

export function removeTaskFromList(list: Task[] | undefined, taskId: string): Task[] {
  return (list ?? []).filter((t) => t.id !== taskId);
}

export function prependTaskUnique(list: Task[] | undefined, task: Task): Task[] {
  if (list?.some((t) => t.id === task.id)) return list ?? [];
  return [task, ...(list ?? [])];
}

export function replaceTaskInList(list: Task[] | undefined, task: Task): Task[] {
  if (!list?.length) return [task];
  return list.map((t) => (t.id === task.id ? task : t));
}
