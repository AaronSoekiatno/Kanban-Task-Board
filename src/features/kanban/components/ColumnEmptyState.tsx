import type { TaskStatus } from "@/features/kanban/types/task.types";
import { COLUMN_EMPTY_COPY, COLUMN_LABELS } from "@/features/kanban/constants";
import { cn } from "@/lib/utils";

function EmptyGlyph({ status }: { status: TaskStatus }) {
  const stroke = "stroke-current";
  const common = "h-5 w-5 text-muted";
  switch (status) {
    case "todo":
      return (
        <svg className={cn(common)} viewBox="0 0 20 20" fill="none" aria-hidden>
          <path
            className={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
            d="M4 6h12M4 10h8M4 14h10"
          />
        </svg>
      );
    case "in_progress":
      return (
        <svg className={cn(common)} viewBox="0 0 20 20" fill="none" aria-hidden>
          <circle className={stroke} cx="10" cy="10" r="6.5" strokeWidth="1.5" />
          <path className={stroke} strokeWidth="1.5" strokeLinecap="round" d="M10 7v3.5l2 1.5" />
        </svg>
      );
    case "in_review":
      return (
        <svg className={cn(common)} viewBox="0 0 20 20" fill="none" aria-hidden>
          <path
            className={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10 4C6 4 3.5 7 3.5 10s2.5 6 6.5 6 6.5-3 6.5-6-2.5-6-6.5-6Z"
          />
          <circle className={stroke} cx="10" cy="10" r="2" strokeWidth="1.5" />
        </svg>
      );
    case "done":
      return (
        <svg className={cn(common)} viewBox="0 0 20 20" fill="none" aria-hidden>
          <path
            className={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5.5 10.5 8.5 13.5 14.5 7.5"
          />
        </svg>
      );
  }
}

type ColumnEmptyStateProps = {
  status: TaskStatus;
  isDropTarget?: boolean;
};

export function ColumnEmptyState({ status, isDropTarget }: ColumnEmptyStateProps) {
  const { body } = COLUMN_EMPTY_COPY[status];
  const title = COLUMN_LABELS[status];

  return (
    <div
      className={cn(
        "flex min-h-[168px] flex-1 flex-col items-center justify-center rounded-xl px-4 py-8 text-center transition-colors",
        "border border-dashed border-border bg-slate-50/60",
        isDropTarget && "border-accent/45 bg-accent-muted/50"
      )}
    >
      <div
        className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.05)]"
        aria-hidden
      >
        <EmptyGlyph status={status} />
      </div>
      <p className="text-sm font-semibold tracking-tight text-foreground">{title}</p>
      <p className="mt-1.5 max-w-[15rem] text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}
