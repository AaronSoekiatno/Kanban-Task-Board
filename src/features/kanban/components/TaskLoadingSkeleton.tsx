import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { COLUMN_ORDER } from "@/features/kanban/constants";
import { cn } from "@/lib/utils";

export function TaskLoadingSkeleton() {
  return (
    <div
      className={cn(
        "flex gap-5 overflow-x-auto pb-3 [-ms-overflow-style:none] [scrollbar-width:thin]",
        "[&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/85",
        "lg:grid lg:min-h-[min(520px,calc(100dvh-16rem))] lg:grid-cols-4 lg:overflow-visible"
      )}
    >
      {COLUMN_ORDER.map((col) => (
        <Card
          key={col}
          className="flex min-w-[min(100%,300px)] flex-1 snap-start flex-col rounded-2xl p-4 lg:min-w-0"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <Skeleton className="h-3 w-28 rounded-md" />
            <Skeleton className="h-7 w-8 rounded-lg" />
          </div>
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-[5.5rem] w-full rounded-xl" />
            <Skeleton className="h-[5.5rem] w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        </Card>
      ))}
    </div>
  );
}
