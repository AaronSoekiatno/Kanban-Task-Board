import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type TaskErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export function TaskErrorState({ message, onRetry }: TaskErrorStateProps) {
  return (
    <Card className="border-danger/40 bg-danger/5 p-6">
      <p className="font-display text-base font-semibold text-danger">Couldn&apos;t load tasks</p>
      <p className="mt-2 text-sm text-muted">{message}</p>
      <Button type="button" className="mt-4" variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </Card>
  );
}
