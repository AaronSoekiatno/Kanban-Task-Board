import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

type PageHeaderProps = {
  onNewTask: () => void;
  rightExtra?: ReactNode;
};

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M10 4v12M4 10h12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PageHeader({ onNewTask, rightExtra }: PageHeaderProps) {
  return (
    <header className="border-b border-border pb-6">
      <div className="flex items-start justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Kandan</h1>
        <div className="flex items-start gap-2">
          <div className="group relative shrink-0 pt-0.5">
            <Button
              type="button"
              variant="outline"
              onClick={onNewTask}
              className="h-11 w-11 shrink-0 rounded-full p-0 text-foreground"
              aria-label="Create new task"
            >
              <PlusIcon />
            </Button>
            <span
              className="pointer-events-none absolute right-0 top-full z-10 mt-2 whitespace-nowrap rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground shadow-md opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
              role="tooltip"
            >
              Create new task
            </span>
          </div>
          {rightExtra ? rightExtra : null}
        </div>
      </div>
      <p className="mt-3 max-w-xl text-sm text-muted">
        Your calm workspace to manage your work.
      </p>
    </header>
  );
}
