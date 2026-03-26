import { useDroppable } from "@dnd-kit/core";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { COLUMN_LABELS } from "@/features/kanban/constants";
import { TaskCard } from "@/features/kanban/components/TaskCard";
import type { TaskRow, TaskStatus } from "@/types/database.types";

type KanbanColumnProps = {
  status: TaskStatus;
  tasks: TaskRow[];
  updatingTaskId?: string | null;
};

export function KanbanColumn({ status, tasks, updatingTaskId }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <Card
      ref={setNodeRef}
      className={cn(
        "flex min-h-[200px] min-w-[min(100%,280px)] flex-1 flex-col border-dashed p-3 transition-colors md:min-w-0",
        isOver ? "border-accent/50 bg-accent-muted/30" : "border-border bg-surface/40"
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-display text-sm font-semibold tracking-tight text-foreground">
          {COLUMN_LABELS[status]}
        </h3>
        <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs tabular-nums text-muted">
          {tasks.length}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        {tasks.length === 0 ? (
          <p className="rounded-lg border border-border border-dashed py-8 text-center text-xs text-muted">
            Drop tasks here
          </p>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isUpdating={updatingTaskId === task.id}
            />
          ))
        )}
      </div>
    </Card>
  );
}
