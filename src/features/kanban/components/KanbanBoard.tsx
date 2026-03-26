import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { COLUMN_LABELS, COLUMN_ORDER } from "@/features/kanban/constants";
import { findColumnForTaskId, rebuildTasksFromLayout } from "@/features/kanban/dnd/columnLayout";
import { KanbanColumn } from "@/features/kanban/components/KanbanColumn";
import { useKanbanDragLayout } from "@/features/kanban/hooks/useKanbanDragLayout";
import { taskQueryKeys } from "@/features/kanban/hooks/taskQueryKeys";
import { useMoveTask } from "@/features/kanban/hooks/useMoveTask";
import type { Task, TaskStatus } from "@/features/kanban/types/task.types";
import { TaskDetailsModal } from "@/features/kanban/components/TaskDetailsModal";
import { cn } from "@/lib/utils";

const dropAnimation = {
  duration: 200,
  easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
};

function BoardOverlayCard({ task }: { task: Task }) {
  const shortId = task.id.replace(/-/g, "").slice(0, 6).toUpperCase();

  return (
    <Card
      className={cn(
        "max-w-[min(240px,calc(100vw-2rem))] cursor-grabbing select-none",
        "border border-accent/30 bg-surface-elevated/98 px-2.5 py-2 shadow-lg shadow-slate-900/15 backdrop-blur-sm"
      )}
    >
      <div className="flex items-center gap-2">
        <span className="shrink-0 text-muted/80" aria-hidden>
          <svg width="10" height="14" viewBox="0 0 10 14" className="overflow-visible">
            {[0, 4, 8].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y + 0.5}
                x2="10"
                y2={y + 0.5}
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                opacity={0.45}
              />
            ))}
          </svg>
        </span>
        <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted">{shortId}</span>
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full border border-muted-foreground/40 bg-transparent"
          title={COLUMN_LABELS[task.status]}
          aria-hidden
        />
        <p className="min-w-0 flex-1 truncate text-xs font-medium leading-tight text-foreground">
          {task.title}
        </p>
      </div>
    </Card>
  );
}

type KanbanBoardProps = {
  userId: string;
  tasks: Task[];
};

export function KanbanBoard({ userId, tasks }: KanbanBoardProps) {
  const queryClient = useQueryClient();
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [poppedStatus, setPoppedStatus] = useState<TaskStatus | null>(null);
  const [detailsTaskId, setDetailsTaskId] = useState<string | null>(null);
  const popTimeoutRef = useRef<number | null>(null);
  const moveTask = useMoveTask(userId);

  const { columnLayout, getLayoutAtDrop, beginDrag, endDrag, onDragOver } = useKanbanDragLayout(tasks);

  const taskById = useMemo(() => new Map(tasks.map((t) => [t.id, t] as const)), [tasks]);
  const detailsTask = detailsTaskId ? taskById.get(detailsTaskId) ?? null : null;

  const openTaskDetails = useCallback((taskId: string) => {
    setDetailsTaskId(taskId);
  }, []);

  const closeTaskDetails = useCallback(() => {
    setDetailsTaskId(null);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragStart = useCallback(
    (event: DragStartEvent) => {
      beginDrag();
      const id = String(event.active.id);
      const task = tasksRef.current.find((t) => t.id === id);
      setActiveTask(task ?? null);
    },
    [beginDrag]
  );

  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveTask(null);

      const layoutAtDrop = getLayoutAtDrop();
      const activeId = String(active.id);
      const task = tasksRef.current.find((t) => t.id === activeId);

      if (!over || !task) {
        endDrag();
        return;
      }

      const newColumn = findColumnForTaskId(activeId, layoutAtDrop);
      if (!newColumn) {
        endDrag();
        return;
      }

      const didChangeStatus = newColumn !== task.status;
      if (newColumn !== task.status) {
        moveTask.mutate({ taskId: activeId, status: newColumn });
      }

      queryClient.setQueryData<Task[]>(taskQueryKeys.list(userId), (prev) =>
        rebuildTasksFromLayout(prev ?? tasksRef.current, layoutAtDrop)
      );

      if (didChangeStatus) {
        // Optimistic pop: run after release commit (layoutAtDrop -> setQueryData).
        if (popTimeoutRef.current) window.clearTimeout(popTimeoutRef.current);
        setPoppedStatus(null);
        window.requestAnimationFrame(() => setPoppedStatus(newColumn));
        popTimeoutRef.current = window.setTimeout(() => setPoppedStatus(null), 240);
      }

      endDrag();
    },
    [endDrag, getLayoutAtDrop, moveTask, queryClient, userId]
  );

  const onDragCancel = useCallback(() => {
    setActiveTask(null);
    setPoppedStatus(null);
    if (popTimeoutRef.current) window.clearTimeout(popTimeoutRef.current);
    endDrag();
  }, [endDrag]);

  const updatingId =
    moveTask.isPending && moveTask.variables ? moveTask.variables.taskId : null;

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={onDragCancel}
      >
        <div
          className={cn(
            "flex snap-x snap-mandatory gap-5 overflow-x-auto overflow-y-visible scroll-smooth pb-3 pt-0.5",
            "[-ms-overflow-style:none] [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.7)_transparent]",
            "[&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent",
            "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/85",
            "lg:grid lg:min-h-[min(520px,calc(100dvh-16rem))] lg:snap-none lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:pb-0 lg:pt-0"
          )}
        >
          {COLUMN_ORDER.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              itemIds={columnLayout[status]}
              taskById={taskById}
              updatingTaskId={updatingId}
              poppedStatus={poppedStatus}
              onOpenTask={openTaskDetails}
            />
          ))}
        </div>
        <DragOverlay dropAnimation={dropAnimation} style={{ cursor: "grabbing" }}>
          {activeTask ? <BoardOverlayCard task={activeTask} /> : null}
        </DragOverlay>
      </DndContext>

      {detailsTask ? (
        <TaskDetailsModal open={true} task={detailsTask} userId={userId} onClose={closeTaskDetails} />
      ) : null}
    </>
  );
}
