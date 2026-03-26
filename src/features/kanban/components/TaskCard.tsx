import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { TaskRow } from "@/types/database.types";

const priorityDot: Record<TaskRow["priority"], string> = {
  low: "bg-emerald-400/80",
  normal: "bg-amber-400/80",
  high: "bg-rose-400/80",
};

const priorityLabel: Record<TaskRow["priority"], string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
};

type TaskCardProps = {
  task: TaskRow;
  isUpdating?: boolean;
};

export function TaskCard({ task, isUpdating }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { type: "task", task },
    disabled: isUpdating,
  });

  const style = transform ? { transform: CSS.Transform.toString(transform) } : undefined;

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        "cursor-grab touch-none border-border-strong bg-surface-elevated p-3 shadow-none transition-[box-shadow,opacity,transform] active:cursor-grabbing",
        isDragging && "z-10 opacity-60 ring-2 ring-accent/50",
        isUpdating && "pointer-events-none opacity-70"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 flex-1 text-sm font-semibold leading-snug text-foreground">
          {task.title}
        </p>
        <span
          className={cn("mt-1 h-2 w-2 shrink-0 rounded-full", priorityDot[task.priority])}
          title={priorityLabel[task.priority]}
          aria-hidden
        />
      </div>
      {task.description ? (
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{task.description}</p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge className="border-transparent bg-white/5 text-[11px] text-muted">
          <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-current opacity-60" />
          {priorityLabel[task.priority]}
        </Badge>
        {task.due_date ? (
          <span className="text-[11px] tabular-nums text-muted">
            Due {format(new Date(task.due_date), "MMM d")}
          </span>
        ) : null}
      </div>
      {isUpdating ? (
        <p className="mt-2 text-[11px] text-muted">Updating…</p>
      ) : null}
    </Card>
  );
}
