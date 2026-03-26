import type { TaskPriority } from "@/features/kanban/types/task.types";

const PRIORITIES: TaskPriority[] = ["low", "normal", "high"];

export type CreateTaskFormValues = {
  title: string;
  description: string;
  priority: TaskPriority;
  /** `YYYY-MM-DD` from `<input type="date">`, or "" */
  dueDate: string;
};

export type CreateTaskFormErrors = Partial<Record<"title" | "description" | "dueDate" | "priority", string>>;

export const CREATE_TASK_LIMITS = {
  titleMax: 200,
  descriptionMax: 5000,
} as const;

export function isValidTaskPriority(value: string): value is TaskPriority {
  return (PRIORITIES as string[]).includes(value);
}

/**
 * Client-side validation for the create-task form. Call on submit (and optionally for live hints).
 */
export function validateCreateTaskForm(values: CreateTaskFormValues): CreateTaskFormErrors {
  const errors: CreateTaskFormErrors = {};

  const titleTrimmed = values.title.trim();
  if (!titleTrimmed) {
    errors.title = "Add a title so you can find this task later.";
  } else if (titleTrimmed.length > CREATE_TASK_LIMITS.titleMax) {
    errors.title = `Title must be at most ${CREATE_TASK_LIMITS.titleMax} characters.`;
  }

  const descriptionTrimmed = values.description.trim();
  if (descriptionTrimmed.length > CREATE_TASK_LIMITS.descriptionMax) {
    errors.description = `Description must be at most ${CREATE_TASK_LIMITS.descriptionMax} characters.`;
  }

  if (values.dueDate) {
    const parsed = new Date(`${values.dueDate}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) {
      errors.dueDate = "That date isn’t valid.";
    }
  }

  if (!isValidTaskPriority(values.priority)) {
    errors.priority = "Pick a priority.";
  }

  return errors;
}

export function hasValidationErrors(errors: CreateTaskFormErrors): boolean {
  return Object.keys(errors).length > 0;
}
