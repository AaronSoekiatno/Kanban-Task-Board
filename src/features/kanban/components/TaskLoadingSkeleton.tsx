import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { COLUMN_ORDER } from "@/features/kanban/constants";

export function TaskLoadingSkeleton() {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2 md:grid md:min-h-[420px] md:grid-cols-4 md:overflow-visible">
      {COLUMN_ORDER.map((col) => (
        <Card key={col} className="flex min-w-[min(100%,280px)] flex-1 flex-col p-3 md:min-w-0">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-8 rounded-full" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        </Card>
      ))}
    </div>
  );
}
