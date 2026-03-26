import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { format, isPast, isToday } from "date-fns";
import { memo, type CSSProperties } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Task } from "@/features/kanban/types/task.types";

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

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M3.5 1v1m5-1v1M1.75 5h8.5M2.75 2.5h6.5c.55 0 1 .45 1 1v6c0 .55-.45 1-1 1h-6.5c-.55 0-1-.45-1-1v-6c0-.55.45-1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type TaskCardProps = {
  task: Task;
  isUpdating?: boolean;
  onOpenTask?: (taskId: string) => void;
};

export const TaskCard = memo(function TaskCard({ task, isUpdating, onOpenTask }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: "task", task },
    disabled: isUpdating,
    // Avoid the "snap back" animation when the drop triggers a render/layout update.
    // We still allow other items to animate as needed.
    animateLayoutChanges: ({ wasDragging }) => !wasDragging,
  });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const due = task.due_date ? new Date(task.due_date) : null;
  const dueOverdue =
    task.status !== "done" && due && !isToday(due) && isPast(due);

  return (
    <Card
      ref={setNodeRef}
      style={style}
      data-task-id={task.id}
      {...listeners}
      {...attributes}
      onDoubleClick={(e) => {
        // Prevent opening while a drag is happening.
        if (isDragging) return;
        e.preventDefault();
        e.stopPropagation();
        onOpenTask?.(task.id);
      }}
      className={cn(
        "cursor-grab touch-none rounded-xl border border-border-strong/90 bg-surface p-4",
        "shadow-[0_1px_3px_rgba(15,23,42,0.06)] transition-[box-shadow,opacity,border-color,ring-color]",
        "hover:border-border-strong hover:shadow-[0_4px_14px_rgba(15,23,42,0.08)]",
        "active:cursor-grabbing",
        isDragging &&
          "z-10 scale-[0.99] cursor-grabbing opacity-50 ring-2 ring-accent/45 ring-offset-2 ring-offset-surface",
        isUpdating && "pointer-events-none opacity-70"
      )}
    >
      <p className="text-[0.9375rem] font-semibold leading-snug tracking-tight text-foreground">
        {task.title}
      </p>
      {task.description ? (
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{task.description}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/80 pt-3">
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
          >
            <CalendarIcon className="shrink-0 opacity-70" />
            {format(due, "MMM d")}
          </span>
        ) : null}
      </div>
      {isUpdating ? (
        <p className="mt-3 text-[11px] font-medium text-muted">Updating…</p>
      ) : null}
    </Card>
  );
}, propsEqual);

function propsEqual(prev: TaskCardProps, next: TaskCardProps) {
  return (
    prev.task === next.task &&
    prev.isUpdating === next.isUpdating &&
    prev.onOpenTask === next.onOpenTask
  );
}
