import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { COLUMN_ACCENT, COLUMN_LABELS } from "@/features/kanban/constants";
import { boardColumnDropId } from "@/features/kanban/dnd/columnLayout";
import { ColumnEmptyState } from "@/features/kanban/components/ColumnEmptyState";
import { TaskCard } from "@/features/kanban/components/TaskCard";
import type { Task, TaskStatus } from "@/features/kanban/types/task.types";

type KanbanColumnProps = {
  status: TaskStatus;
  itemIds: string[];
  taskById: Map<string, Task>;
  updatingTaskId?: string | null;
  poppedStatus?: TaskStatus | null;
  onOpenTask?: (taskId: string) => void;
};

export function KanbanColumn({
  status,
  itemIds,
  taskById,
  updatingTaskId,
  poppedStatus,
  onOpenTask,
}: KanbanColumnProps) {
  // Only treat the task-list area as the drop target.
  // This avoids columns highlighting when the pointer is in the header/padding.
  const { setNodeRef: setDropTargetRef, isOver } = useDroppable({ id: boardColumnDropId(status) });
  const count = itemIds.length;
  const isPopped = poppedStatus === status;

  return (
    <Card
      className={cn(
        "flex min-h-[min(280px,42dvh)] flex-col rounded-2xl border p-4 transition-[transform,border-color,box-shadow,background-color] duration-200",
        "min-w-[min(100%,300px)] flex-1 snap-start shadow-[0_1px_2px_rgba(15,23,42,0.04),0_4px_16px_rgba(15,23,42,0.04)]",
        "lg:min-h-[min(520px,calc(100dvh-16rem))] lg:min-w-0",
        isOver
          ? "border-accent/40 bg-accent-muted/35 ring-2 ring-accent/20"
          : "border-border bg-surface",
        isPopped &&
          "transform-gpu will-change-transform translate-y-[-2px] scale-[1.012] border-accent/70 bg-accent-muted/20 ring-2 ring-accent/25 shadow-[0_0_0_1px_rgba(37,99,235,0.18),0_14px_36px_rgba(37,99,235,0.18)]"
      )}
    >
      <div className="mb-4 flex items-center gap-2.5">
        <span
          className={cn("h-2 w-2 shrink-0 rounded-full ring-2 ring-surface", COLUMN_ACCENT[status])}
          aria-hidden
        />
        <h3 className="min-w-0 flex-1 font-display text-[13px] font-semibold uppercase tracking-[0.12em] text-muted">
          {COLUMN_LABELS[status]}
        </h3>
        <span
          className={cn(
            "min-w-[1.75rem] rounded-lg border px-2 py-0.5 text-center font-mono text-xs font-semibold tabular-nums",
            "border-border bg-slate-50 text-foreground"
          )}
          title={`${count} ${count === 1 ? "task" : "tasks"}`}
        >
          {count}
        </span>
      </div>

      <SortableContext id={status} items={itemIds} strategy={verticalListSortingStrategy}>
        <div ref={setDropTargetRef} className="flex flex-col gap-2.5">
          {count === 0 ? (
            <ColumnEmptyState status={status} isDropTarget={isOver} />
          ) : (
            itemIds.map((id) => {
              const task = taskById.get(id);
              if (!task) return null;
              return (
                <TaskCard
                  key={id}
                  task={task}
                  isUpdating={updatingTaskId === id}
                  onOpenTask={onOpenTask}
                />
              );
            })
          )}
        </div>
      </SortableContext>
    </Card>
  );
}
