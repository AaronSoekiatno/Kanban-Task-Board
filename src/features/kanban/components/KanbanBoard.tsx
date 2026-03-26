import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { COLUMN_ORDER, isTaskStatus } from "@/features/kanban/constants";
import { KanbanColumn } from "@/features/kanban/components/KanbanColumn";
import { useUpdateTaskStatus } from "@/features/kanban/hooks/useTaskMutations";
import type { TaskRow, TaskStatus } from "@/types/database.types";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function resolveDropStatus(overId: string | number | undefined | null, tasks: TaskRow[]): TaskStatus | null {
  if (overId == null) return null;
  const key = String(overId);
  if (isTaskStatus(key)) return key;
  const task = tasks.find((t) => t.id === key);
  return task?.status ?? null;
}

const priorityLabel = { low: "Low", normal: "Normal", high: "High" } as const;

function BoardOverlayCard({ task }: { task: TaskRow }) {
  return (
    <Card className="w-[280px] cursor-grabbing border-border-strong bg-surface-elevated p-3 shadow-2xl ring-2 ring-accent/40">
      <p className="text-sm font-semibold leading-snug">{task.title}</p>
      {task.description ? (
        <p className="mt-2 line-clamp-2 text-xs text-muted">{task.description}</p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge className="border-transparent bg-white/5 text-[11px] text-muted">
          {priorityLabel[task.priority]}
        </Badge>
        {task.due_date ? (
          <span className="text-[11px] text-muted">Due {format(new Date(task.due_date), "MMM d")}</span>
        ) : null}
      </div>
    </Card>
  );
}

type KanbanBoardProps = {
  userId: string;
  tasks: TaskRow[];
};

export function KanbanBoard({ userId, tasks }: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<TaskRow | null>(null);
  const updateStatus = useUpdateTaskStatus(userId);

  const grouped = useMemo(() => {
    const map: Record<TaskStatus, TaskRow[]> = {
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    };
    for (const t of tasks) {
      map[t.status].push(t);
    }
    for (const k of COLUMN_ORDER) {
      map[k].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    }
    return map;
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  function onDragStart(event: DragStartEvent) {
    const id = String(event.active.id);
    const task = tasks.find((t) => t.id === id);
    setActiveTask(task ?? null);
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;
    const taskId = String(active.id);
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const nextStatus = resolveDropStatus(over.id, tasks);
    if (!nextStatus || nextStatus === task.status) return;
    updateStatus.mutate({ taskId, status: nextStatus });
  }

  const updatingId =
    updateStatus.isPending && updateStatus.variables
      ? updateStatus.variables.taskId
      : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveTask(null)}
    >
      <div
        className={cn(
          "flex gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] md:grid md:min-h-[480px] md:grid-cols-4 md:overflow-visible [&::-webkit-scrollbar]:hidden"
        )}
      >
        {COLUMN_ORDER.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={grouped[status]}
            updatingTaskId={updatingId}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {activeTask ? <BoardOverlayCard task={activeTask} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
