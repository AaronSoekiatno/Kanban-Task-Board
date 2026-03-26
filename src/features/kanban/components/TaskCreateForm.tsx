import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_TASK_PRIORITY } from "@/features/kanban/constants";
import { useCreateTask } from "@/features/kanban/hooks/useCreateTask";
import { useAssigneeTags } from "@/features/kanban/hooks/useAssigneeTags";
import { ensureAssigneeTag } from "@/features/kanban/api/assigneeTags";
import { AssigneeTagPickerInput } from "@/features/kanban/components/AssigneeTagPickerInput";
import type { TaskPriority } from "@/features/kanban/types/task.types";
import {
  hasValidationErrors,
  validateCreateTaskForm,
  type CreateTaskFormErrors,
  type CreateTaskFormValues,
} from "@/features/kanban/validation/createTaskForm.validation";
import { cn } from "@/lib/utils";

// Tutorial trigger key:
// - set on task creation
// - consumed by showing the overlay when that task is visible in "To Do".
const TUTORIAL_TARGET_TASK_ID_KEY = "kandan:tutorial:targetTaskId";

function setTutorialTargetTaskId(createdTaskId: string) {
  if (typeof window === "undefined") return;

  try {
    // Always keep the latest created task id as the tutorial target.
    // This allows the tutorial overlay to reappear after refresh.
    window.localStorage.setItem(TUTORIAL_TARGET_TASK_ID_KEY, createdTaskId);
  } catch {
    // No-op (e.g. localStorage blocked in some privacy modes)
  }
}

export type TaskCreateFormProps = {
  /** When true, the modal is visible — form resets each time it opens */
  open: boolean;
  userId: string;
  onSuccess: () => void;
  onCancel: () => void;
};

export function TaskCreateForm({ open, userId, onSuccess, onCancel }: TaskCreateFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>(DEFAULT_TASK_PRIORITY);
  const [dueDate, setDueDate] = useState("");
  const [assigneeRaw, setAssigneeRaw] = useState("");

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitErrors, setSubmitErrors] = useState<CreateTaskFormErrors>({});
  const [banner, setBanner] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [ensuringAssignee, setEnsuringAssignee] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const create = useCreateTask(userId);
  const assigneeTags = useAssigneeTags(userId, open);

  const presetAssignees = ["Bob", "Aaron", "Nick"] as const;

  const values = useMemo<CreateTaskFormValues>(
    () => ({ title, description, priority, dueDate }),
    [title, description, priority, dueDate]
  );

  const liveErrors = useMemo(() => validateCreateTaskForm(values), [values]);
  const displayedErrors = useMemo(() => {
    const out: CreateTaskFormErrors = { ...submitErrors };
    if (touched.title && liveErrors.title) out.title = liveErrors.title;
    if (touched.description && liveErrors.description) out.description = liveErrors.description;
    if (touched.dueDate && liveErrors.dueDate) out.dueDate = liveErrors.dueDate;
    if (touched.priority && liveErrors.priority) out.priority = liveErrors.priority;
    return out;
  }, [submitErrors, touched, liveErrors]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current != null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setDescription("");
    setPriority(DEFAULT_TASK_PRIORITY);
    setDueDate("");
    setAssigneeRaw("");
    setTouched({});
    setSubmitErrors({});
    setBanner(null);
    setEnsuringAssignee(false);
    create.reset();
    const id = window.requestAnimationFrame(() => titleRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
    // Only re-run when the dialog opens; create.reset is stable from React Query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const clearServerBannerOnEdit = useCallback(() => {
    if (create.isError) create.reset();
    setBanner((b) => (b?.type === "error" ? null : b));
  }, [create]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBanner(null);
    if (create.isError) create.reset();

    setTouched({ title: true, description: true, priority: true, dueDate: true });
    const errors = validateCreateTaskForm(values);
    setSubmitErrors(errors);
    if (hasValidationErrors(errors)) {
      if (errors.title) titleRef.current?.focus();
      return;
    }

    const titleTrimmed = title.trim();
    const descriptionTrimmed = description.trim();
    let assignee_tag_id: string | null = null;

    try {
      setEnsuringAssignee(true);
      const tag = await ensureAssigneeTag(assigneeRaw);
      assignee_tag_id = tag?.id ?? null;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Couldn’t prepare assignee tag.";
      setBanner({ type: "error", message });
      return;
    } finally {
      setEnsuringAssignee(false);
    }

    create.mutate(
      {
        title: titleTrimmed,
        description: descriptionTrimmed ? descriptionTrimmed : null,
        priority,
        due_date: dueDate ? new Date(`${dueDate}T12:00:00`).toISOString() : null,
        status: "todo",
        assignee_tag_id,
      },
      {
        onSuccess: (created) => {
          setTutorialTargetTaskId(created.id);
          setBanner({ type: "success", message: "Task created." });
          setSubmitErrors({});
          if (closeTimerRef.current != null) window.clearTimeout(closeTimerRef.current);
          closeTimerRef.current = window.setTimeout(() => {
            closeTimerRef.current = null;
            onSuccess();
          }, 550);
        },
        onError: (err) => {
          const message = err instanceof Error ? err.message : "Couldn’t create the task.";
          setBanner({ type: "error", message });
        },
      }
    );
  }

  const pending = create.isPending || ensuringAssignee;

  return (
    <form className="flex flex-col gap-0" onSubmit={handleSubmit} noValidate>
      {banner ? (
        <div
          role={banner.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={cn(
            "-mx-5 -mt-4 mb-4 border-b px-5 py-3 text-sm font-medium",
            banner.type === "success" &&
              "border-emerald-200/80 bg-emerald-50/90 text-emerald-950",
            banner.type === "error" && "border-rose-200/80 bg-rose-50/90 text-rose-950"
          )}
        >
          {banner.message}
        </div>
      ) : null}

      <div className="flex flex-col gap-5">
        <div className="space-y-2">
          <Label htmlFor="create-task-title">
            Title <span className="font-normal text-muted">(required)</span>
          </Label>
          <Input
            ref={titleRef}
            id="create-task-title"
            name="title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              clearServerBannerOnEdit();
              setSubmitErrors((s) => ({ ...s, title: undefined }));
            }}
            onBlur={() => setTouched((t) => ({ ...t, title: true }))}
            placeholder="e.g. Ship onboarding polish"
            maxLength={200}
            autoComplete="off"
            aria-invalid={Boolean(displayedErrors.title)}
            aria-describedby={displayedErrors.title ? "create-task-title-err" : undefined}
            disabled={pending}
          />
          {displayedErrors.title ? (
            <p id="create-task-title-err" className="text-sm text-danger">
              {displayedErrors.title}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="create-task-description">Description</Label>
          <Textarea
            id="create-task-description"
            name="description"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              clearServerBannerOnEdit();
              setSubmitErrors((s) => ({ ...s, description: undefined }));
            }}
            onBlur={() => setTouched((t) => ({ ...t, description: true }))}
            placeholder="Optional — context, links, acceptance criteria"
            maxLength={5000}
            rows={4}
            aria-invalid={Boolean(displayedErrors.description)}
            aria-describedby={displayedErrors.description ? "create-task-desc-err" : undefined}
            disabled={pending}
          />
          {displayedErrors.description ? (
            <p id="create-task-desc-err" className="text-sm text-danger">
              {displayedErrors.description}
            </p>
          ) : (
            <p className="text-xs text-muted">{description.length} / 5000</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="create-task-priority">Priority</Label>
            <select
              id="create-task-priority"
              name="priority"
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value as TaskPriority);
                clearServerBannerOnEdit();
                setSubmitErrors((s) => ({ ...s, priority: undefined }));
              }}
              onBlur={() => setTouched((t) => ({ ...t, priority: true }))}
              className="flex h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground shadow-inner shadow-black/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-50"
              aria-invalid={Boolean(displayedErrors.priority)}
              disabled={pending}
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
            {displayedErrors.priority ? (
              <p className="text-sm text-danger">{displayedErrors.priority}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-task-due">Due date</Label>
            <Input
              id="create-task-due"
              name="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                clearServerBannerOnEdit();
                setSubmitErrors((s) => ({ ...s, dueDate: undefined }));
              }}
              onBlur={() => setTouched((t) => ({ ...t, dueDate: true }))}
              aria-invalid={Boolean(displayedErrors.dueDate)}
              aria-describedby={displayedErrors.dueDate ? "create-task-due-err" : undefined}
              disabled={pending}
            />
            {displayedErrors.dueDate ? (
              <p id="create-task-due-err" className="text-sm text-danger">
                {displayedErrors.dueDate}
              </p>
            ) : (
              <p className="text-xs text-muted">Optional. New tasks start in To Do.</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="create-task-assignee">Assignee (optional)</Label>
          <AssigneeTagPickerInput
            value={assigneeRaw}
            onChange={(next) => {
              setAssigneeRaw(next);
              clearServerBannerOnEdit();
            }}
            disabled={pending}
            presets={presetAssignees}
            tags={assigneeTags.data ?? []}
            placeholder="e.g. @Bob"
          />
          <p className="text-xs text-muted">
            Type a name starting with <code>@</code> to create or assign.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end sm:gap-3">
        <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="min-w-[7.5rem] sm:shrink-0"
        >
          {pending ? "Creating…" : "Create task"}
        </Button>
      </div>
    </form>
  );
}
