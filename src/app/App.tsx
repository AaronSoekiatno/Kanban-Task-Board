import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CreateTaskModal } from "@/features/kanban/components/CreateTaskModal";
import { KanbanBoard } from "@/features/kanban/components/KanbanBoard";
import { TaskEmptyState } from "@/features/kanban/components/TaskEmptyState";
import { TaskErrorState } from "@/features/kanban/components/TaskErrorState";
import { TaskLoadingSkeleton } from "@/features/kanban/components/TaskLoadingSkeleton";
import { useEnsureGuestSession } from "@/features/kanban/hooks/useEnsureGuestSession";
import { useTasks } from "@/features/kanban/hooks/useTasks";

function MissingEnv() {
  return (
    <AppShell>
      <Card className="max-w-lg border-amber-500/35 bg-amber-50 p-6">
        <h1 className="font-display text-xl font-semibold">Configure Supabase</h1>
        <p className="mt-2 text-sm text-muted">
          Add <code className="rounded bg-slate-100 px-1.5 py-0.5 text-foreground">VITE_SUPABASE_URL</code>{" "}
          and{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-foreground">VITE_SUPABASE_ANON_KEY</code>{" "}
          to <code className="rounded bg-slate-100 px-1.5 py-0.5">.env</code>. See{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5">README.md</code> for migrations and anonymous
          auth.
        </p>
      </Card>
    </AppShell>
  );
}

export function App() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const hasEnv = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);

  const auth = useEnsureGuestSession();
  const userId = auth.status === "ready" ? auth.session.user.id : undefined;
  const tasksQuery = useTasks(userId, auth.status === "ready");

  if (!hasEnv) {
    return <MissingEnv />;
  }

  if (auth.status === "loading") {
    return (
      <AppShell>
        <div className="space-y-6">
          <div className="h-28 animate-pulse rounded-xl bg-slate-200/80" />
          <TaskLoadingSkeleton />
        </div>
      </AppShell>
    );
  }

  if (auth.status === "error") {
    return (
      <AppShell>
        <Card className="max-w-lg border-danger/35 bg-red-50 p-6">
          <h1 className="font-display text-xl font-semibold text-danger">Session error</h1>
          <p className="mt-2 text-sm text-muted">{auth.error.message}</p>
          <p className="mt-3 text-sm text-muted">
            Enable anonymous sign-in in the Supabase dashboard (Authentication → Providers → Anonymous).
          </p>
          <Button
            type="button"
            className="mt-4"
            variant="outline"
            onClick={() => window.location.reload()}
          >
            Reload
          </Button>
        </Card>
      </AppShell>
    );
  }

  const userIdReady = auth.session.user.id;

  return (
    <AppShell>
      <div className="space-y-8">
        <PageHeader onNewTask={() => setDialogOpen(true)} />

        {tasksQuery.isLoading ? <TaskLoadingSkeleton /> : null}

        {tasksQuery.isError ? (
          <TaskErrorState
            message={
              tasksQuery.error instanceof Error
                ? tasksQuery.error.message
                : "Something went wrong loading your board."
            }
            onRetry={() => void tasksQuery.refetch()}
          />
        ) : null}

        {tasksQuery.isSuccess && tasksQuery.data.length === 0 ? <TaskEmptyState /> : null}

        {tasksQuery.isSuccess ? <KanbanBoard userId={userIdReady} tasks={tasksQuery.data} /> : null}
      </div>

      <CreateTaskModal open={dialogOpen} userId={userIdReady} onClose={() => setDialogOpen(false)} />
    </AppShell>
  );
}
