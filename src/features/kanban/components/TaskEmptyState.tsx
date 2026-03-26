import { Card } from "@/components/ui/card";

export function TaskEmptyState() {
  return (
    <Card className="border-dashed border-border-strong bg-slate-50/80 p-10 text-center">
      <p className="font-display text-lg font-semibold tracking-tight">No tasks yet</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        Create your first task to populate the board. Everything stays in your guest session until you
        clear site data.
      </p>
    </Card>
  );
}
