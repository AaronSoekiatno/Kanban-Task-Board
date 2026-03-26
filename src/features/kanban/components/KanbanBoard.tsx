import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { COLUMN_LABELS, COLUMN_ORDER } from "@/features/kanban/constants";
import { findColumnForTaskId, rebuildTasksFromLayout } from "@/features/kanban/dnd/columnLayout";
import { KanbanColumn } from "@/features/kanban/components/KanbanColumn";
import { useKanbanDragLayout } from "@/features/kanban/hooks/useKanbanDragLayout";
import { taskQueryKeys } from "@/features/kanban/hooks/taskQueryKeys";
import { useMoveTask } from "@/features/kanban/hooks/useMoveTask";
import { useDeleteTask } from "@/features/kanban/hooks/useDeleteTask";
import type { Task, TaskStatus } from "@/features/kanban/types/task.types";
import { TaskDetailsModal } from "./TaskDetailsModal";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";

// Tutorial trigger keys:
// - set on task creation
// - consumed by showing the overlay when that task is visible in "To Do"
const TUTORIAL_TARGET_TASK_ID_KEY = "kandan:tutorial:targetTaskId";
const TUTORIAL_DURATION_MS = 3000;
const TUTORIAL_START_DELAY_MS = 650;

const dropAnimation = {
  duration: 200,
  easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
};

const TRASH_DROP_ID = "kandan:trash";

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M3 6h18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M8 6V4h8v2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 6l1 16h10l1-16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 11v6m4-6v6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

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
  onNewTask: () => void;
};

export function KanbanBoard({ userId, tasks, onNewTask }: KanbanBoardProps) {
  const queryClient = useQueryClient();
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [poppedStatus, setPoppedStatus] = useState<TaskStatus | null>(null);
  const [tutorialTaskId, setTutorialTaskId] = useState<string | null>(null);
  const [tutorialPos, setTutorialPos] = useState<{ x: number; y: number } | null>(null);
  const [detailsTaskId, setDetailsTaskId] = useState<string | null>(null);
  const popTimeoutRef = useRef<number | null>(null);
  const tutorialTimeoutRef = useRef<number | null>(null);
  const tutorialStartTimeoutRef = useRef<number | null>(null);
  const lastTutorialTargetIdRef = useRef<string | null>(null);
  const moveTask = useMoveTask(userId);
  const deleteTask = useDeleteTask(userId);

  const { setNodeRef: setTrashNodeRef, isOver: isTrashOver } = useDroppable({ id: TRASH_DROP_ID });

  const { columnLayout, getLayoutAtDrop, beginDrag, endDrag, onDragOver } = useKanbanDragLayout(tasks);

  const taskById = useMemo(() => new Map(tasks.map((t) => [t.id, t] as const)), [tasks]);
  const detailsTask = detailsTaskId ? taskById.get(detailsTaskId) ?? null : null;

  const openTaskDetails = useCallback((taskId: string) => {
    setDetailsTaskId(taskId);
  }, []);

  const closeTaskDetails = useCallback(() => {
    setDetailsTaskId(null);
  }, []);

  // Tutorial finger hint measurement + completion timers.
  useEffect(() => {
    if (!tutorialTaskId) return;

    let rafId: number | null = null;
    let attempts = 0;

    const measure = () => {
      attempts += 1;
      const escaped = typeof window !== "undefined" && "CSS" in window ? window.CSS.escape(tutorialTaskId) : tutorialTaskId;
      const el = document.querySelector(`[data-task-id="${escaped}"]`) as HTMLElement | null;
      if (el) {
        const rect = el.getBoundingClientRect();
        setTutorialPos({
          x: rect.left + rect.width / 2,
          // Place pointer closer to the visual center of the task card.
          y: rect.top + rect.height * 0.56,
        });
        return;
      }

      if (attempts < 6) {
        rafId = window.requestAnimationFrame(measure);
      }
    };

    rafId = window.requestAnimationFrame(measure);
    return () => {
      if (rafId != null) window.cancelAnimationFrame(rafId);
    };
  }, [tutorialTaskId]);

  useEffect(() => {
    if (!tutorialTaskId) return;

    if (tutorialTimeoutRef.current) window.clearTimeout(tutorialTimeoutRef.current);

    tutorialTimeoutRef.current = window.setTimeout(() => {
      setTutorialTaskId(null);
      setTutorialPos(null);
    }, TUTORIAL_DURATION_MS);

    return () => {
      if (tutorialTimeoutRef.current) window.clearTimeout(tutorialTimeoutRef.current);
    };
  }, [tutorialTaskId]);

  // Tutorial trigger: show after the first-ever created task appears in the "todo" column.
  useEffect(() => {
    if (tutorialTaskId) return;
    if (detailsTaskId) return; // avoid competing overlays while details are open

    let pendingTaskId: string | null = null;
    try {
      pendingTaskId = window.localStorage.getItem(TUTORIAL_TARGET_TASK_ID_KEY);
    } catch {
      return;
    }

    if (!pendingTaskId) return;

    const targetTask = tasks.find((t) => t.id === pendingTaskId) ?? null;
    if (!targetTask) return;
    if (targetTask.status !== "todo") return; // show after default placement in To Do

    // Prevent re-triggering within the same page load.
    // Still allows it to re-run after refresh because this ref resets.
    if (lastTutorialTargetIdRef.current === pendingTaskId) return;
    lastTutorialTargetIdRef.current = pendingTaskId;

    if (tutorialStartTimeoutRef.current) window.clearTimeout(tutorialStartTimeoutRef.current);

    setTutorialPos(null);
    tutorialStartTimeoutRef.current = window.setTimeout(() => {
      setTutorialTaskId(pendingTaskId);
    }, TUTORIAL_START_DELAY_MS);

    return () => {
      if (tutorialStartTimeoutRef.current) window.clearTimeout(tutorialStartTimeoutRef.current);
    };
  }, [tasks, tutorialTaskId, detailsTaskId]);

  useEffect(() => {
    return () => {
      if (tutorialStartTimeoutRef.current) window.clearTimeout(tutorialStartTimeoutRef.current);
      if (tutorialTimeoutRef.current) window.clearTimeout(tutorialTimeoutRef.current);
    };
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

      if (String(over.id) === TRASH_DROP_ID) {
        deleteTask.mutate(activeId, {
          onSuccess: () => {
            if (detailsTaskId === activeId) closeTaskDetails();
          },
        });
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
    [endDrag, getLayoutAtDrop, moveTask, queryClient, userId, deleteTask, detailsTaskId, closeTaskDetails]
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
        <div className="space-y-8">
          <PageHeader
            onNewTask={onNewTask}
            rightExtra={
              <Button
                ref={setTrashNodeRef}
                type="button"
                variant="ghost"
                className={cn(
                  "h-14 w-14 p-0 text-foreground",
                  isTrashOver && "bg-danger/10 text-danger"
                )}
                aria-label="Drop to delete task"
              >
                <TrashIcon />
              </Button>
            }
          />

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
        </div>
        <DragOverlay dropAnimation={dropAnimation} style={{ cursor: "grabbing" }}>
          {activeTask ? <BoardOverlayCard task={activeTask} /> : null}
        </DragOverlay>
      </DndContext>

      {tutorialTaskId && tutorialPos ? (
        <div
          className="pointer-events-none fixed left-0 top-0 z-[9999]"
          style={{ left: tutorialPos.x, top: tutorialPos.y, transform: "translate(-50%, -65%)" }}
          aria-hidden
        >
          <div className="tutorialFingerIcon">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
            >
              <path d="M12.586 12.586 19 19" />
              <path d="M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z" />
            </svg>
          </div>
          <div className="tutorialFingerLabel">Double-click to edit</div>
        </div>
      ) : null}

      {detailsTask ? (
        <TaskDetailsModal open={true} task={detailsTask} userId={userId} onClose={closeTaskDetails} />
      ) : null}
    </>
  );
}
