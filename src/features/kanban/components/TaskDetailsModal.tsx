import { format, isPast, isToday } from "date-fns";
import type { Task } from "@/features/kanban/types/task.types";
import { COLUMN_LABELS } from "@/features/kanban/constants";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TaskCommentsPanel } from "@/features/kanban/components/TaskCommentsPanel";
import { AssigneeTagPickerInput } from "@/features/kanban/components/AssigneeTagPickerInput";
import { useUpdateTask } from "@/features/kanban/hooks/useUpdateTask";
import { useDeleteTask } from "@/features/kanban/hooks/useDeleteTask";
import { useAssigneeTags } from "@/features/kanban/hooks/useAssigneeTags";
import { ensureAssigneeTag } from "@/features/kanban/api/assigneeTags";
import { useEffect, useMemo, useRef, useState } from "react";

const priorityLabel: Record<Task["priority"], string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
};

const priorityBadgeClass: Record<Task["priority"], string> = {
  low: "border-emerald-200/90 bg-emerald-50/90 text-emerald-900",
  normal: "border-amber-200/90 bg-amber-50/90 text-amber-950",
  high: "border-rose-200/90 bg-rose-50/90 text-rose-950",
};

type TaskDetailsModalProps = {
  open: boolean;
  task: Task | null;
  userId: string;
  onClose: () => void;
};

export function TaskDetailsModal({ open, task, userId, onClose }: TaskDetailsModalProps) {
  const update = useUpdateTask(userId);
  const removeTask = useDeleteTask(userId);
  const assigneeTags = useAssigneeTags(userId, open);

  const presetAssignees = ["Bob", "Aaron", "Nick"] as const;

  const currentTagName = useMemo(() => {
    if (!task?.assignee_tag_id) return "";
    const t = assigneeTags.data?.find((x) => x.id === task.assignee_tag_id);
    return t?.name ?? "";
  }, [assigneeTags.data, task?.assignee_tag_id]);

  const [assigneeRaw, setAssigneeRaw] = useState("");
  const [dueDateRaw, setDueDateRaw] = useState("");
  const [banner, setBanner] = useState<string | null>(null);
  const [ensuringAssignee, setEnsuringAssignee] = useState(false);
  const lastCommittedRawRef = useRef<string>("");
  const lastCommittedDueRawRef = useRef<string>("");

  useEffect(() => {
    if (!open) return;
    const canonical = currentTagName ? `@${currentTagName}` : "";
    setAssigneeRaw(canonical);
    lastCommittedRawRef.current = canonical;
    setDueDateRaw(task?.due_date ? format(new Date(task.due_date), "yyyy-MM-dd") : "");
    lastCommittedDueRawRef.current = task?.due_date ? format(new Date(task.due_date), "yyyy-MM-dd") : "";
    setBanner(null);
    setEnsuringAssignee(false);
  }, [open, task?.id, task?.due_date, currentTagName]);

  const saving = update.isPending || ensuringAssignee;
  const deleting = removeTask.isPending;

  function normalizeRawToTagName(raw: string): string | null {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const withoutAt = trimmed.startsWith("@") ? trimmed.slice(1).trim() : trimmed;
    return withoutAt || null;
  }

  const nextCanonicalAssignee = useMemo(() => {
    const nextTagName = normalizeRawToTagName(assigneeRaw);
    return nextTagName ? `@${nextTagName}` : "";
  }, [assigneeRaw]);

  const isAssigneeDirty = nextCanonicalAssignee !== lastCommittedRawRef.current;
  const isDueDirty = dueDateRaw !== lastCommittedDueRawRef.current;
  const isDirty = isAssigneeDirty || isDueDirty;

  async function persistChanges() {
    if (!task) return;
    setBanner(null);

    try {
      // Build only the fields that changed. `updateTask` throws if we send an empty object.
      const updates: { due_date?: string | null; assignee_tag_id?: string | null } = {};

      if (isDueDirty) {
        const due_date = dueDateRaw
          ? new Date(`${dueDateRaw}T12:00:00`).toISOString()
          : null;
        updates.due_date = due_date;
      }

      if (isAssigneeDirty) {
        const nextTagName = normalizeRawToTagName(assigneeRaw);
        const isEmpty = nextTagName == null;
        const canonical = isEmpty ? "" : `@${nextTagName}`;

        // No-op guard.
        if (canonical === lastCommittedRawRef.current) return;

        setEnsuringAssignee(!isEmpty);
        const tag = isEmpty ? null : await ensureAssigneeTag(assigneeRaw);
        updates.assignee_tag_id = tag?.id ?? null;
      }

      if (Object.keys(updates).length === 0) return;

      update.mutate(
        { taskId: task.id, updates },
        {
          onError: (err) => {
            const message = err instanceof Error ? err.message : "Couldn’t update task.";
            setBanner(message);
          },
          onSuccess: () => {
            if (isAssigneeDirty) {
              lastCommittedRawRef.current = nextCanonicalAssignee;
              setAssigneeRaw(nextCanonicalAssignee);
            }
            if (isDueDirty) {
              lastCommittedDueRawRef.current = dueDateRaw;
            }
          },
        }
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Couldn’t update task.";
      setBanner(message);
    } finally {
      setEnsuringAssignee(false);
    }
  }

  if (!task) return null;

  // Prefer the edit-state due date (so the badge/overdue logic reflects what the user picked).
  const dueEffective = dueDateRaw ? new Date(`${dueDateRaw}T12:00:00`) : null;
  const dueOverdue = task.status !== "done" && dueEffective && !isToday(dueEffective) && isPast(dueEffective);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Task details"
      className="w-[min(calc(100vw-2rem),720px)]"
    >
      <div className="space-y-6">
        <section className="space-y-3">
          <h3 className="font-display text-xl font-semibold tracking-tight">{task.title}</h3>
          {task.description ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted">{task.description}</p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2 border-t border-border/80 pt-3">
            <Badge>{COLUMN_LABELS[task.status]}</Badge>
            <Badge
              className={cn(
                "border px-2 py-0.5 text-[11px] font-semibold tracking-wide",
                priorityBadgeClass[task.priority]
              )}
            >
              {priorityLabel[task.priority]}
            </Badge>

            {dueEffective ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                  "border-slate-200/90 bg-slate-50/80 text-foreground",
                  dueOverdue && "border-rose-200/90 bg-rose-50/90 text-rose-950"
                )}
                title={dueEffective.toISOString()}
              >
                Due {format(dueEffective, "MMM d, yyyy")}
              </span>
            ) : null}
          </div>
        </section>

        <section className="space-y-3">
          <h4 className="font-display text-sm font-semibold tracking-tight">Due date</h4>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Label htmlFor="edit-task-due" className="sr-only">
                Due date
              </Label>
              <Input
                id="edit-task-due"
                type="date"
                value={dueDateRaw}
                onChange={(e) => {
                  setDueDateRaw(e.target.value);
                  setBanner(null);
                }}
                disabled={saving}
                aria-invalid={false}
              />
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h4 className="font-display text-sm font-semibold tracking-tight">Assign Task</h4>

          {banner ? (
            <p className="text-sm text-danger" role="alert">
              {banner}
            </p>
          ) : null}

          <AssigneeTagPickerInput
            value={assigneeRaw}
            onChange={(next) => {
              setAssigneeRaw(next);
              setBanner(null);
            }}
            disabled={saving}
            presets={presetAssignees}
            tags={assigneeTags.data ?? []}
            placeholder="e.g. @Bob"
          />
        </section>

        <TaskCommentsPanel taskId={task.id} userId={userId} enabled={open} />

        <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
          <Button
            type="button"
            variant="destructive"
            disabled={saving || deleting}
            onClick={() => {
              if (deleting) return;
              const ok = window.confirm("Delete this task?");
              if (!ok) return;

              setBanner(null);
              removeTask.mutate(task.id, {
                onError: (err) => {
                  const message = err instanceof Error ? err.message : "Couldn’t delete the task.";
                  setBanner(message);
                },
                onSuccess: () => {
                  onClose();
                },
              });
            }}
          >
            {deleting ? "Deleting…" : "Delete task"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={saving || deleting || !isDirty}
            onClick={() => void persistChanges()}
          >
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

