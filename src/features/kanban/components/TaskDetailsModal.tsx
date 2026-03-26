import { format, isPast, isToday } from "date-fns";
import type { Task } from "@/features/kanban/types/task.types";
import { COLUMN_LABELS } from "@/features/kanban/constants";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { TaskCommentsPanel } from "@/features/kanban/components/TaskCommentsPanel";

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
  if (!task) return null;

  const due = task.due_date ? new Date(task.due_date) : null;
  const dueOverdue = task.status !== "done" && due && !isToday(due) && isPast(due);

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

            {due ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                  "border-slate-200/90 bg-slate-50/80 text-foreground",
                  dueOverdue && "border-rose-200/90 bg-rose-50/90 text-rose-950"
                )}
                title={due.toISOString()}
              >
                Due {format(due, "MMM d, yyyy")}
              </span>
            ) : null}
          </div>
        </section>

        <TaskCommentsPanel taskId={task.id} userId={userId} enabled={open} />
      </div>
    </Dialog>
  );
}

