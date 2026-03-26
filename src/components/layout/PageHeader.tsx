import { Button } from "@/components/ui/button";

type PageHeaderProps = {
  onNewTask: () => void;
};

export function PageHeader({ onNewTask }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">Guest board</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Kandan</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          A calm Kanban workspace. Drag cards across columns; your work is scoped to this browser session.
        </p>
      </div>
      <Button type="button" onClick={onNewTask} className="shrink-0 self-start sm:self-auto">
        New task
      </Button>
    </header>
  );
}
