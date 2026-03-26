import { useState, type FormEvent } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useCreateTaskComment } from "@/features/kanban/hooks/useCreateTaskComment";
import { useTaskComments } from "@/features/kanban/hooks/useTaskComments";

import type { TaskComment } from "@/features/kanban/types/taskComment.types";

type TaskCommentsPanelProps = {
  taskId: string;
  userId: string;
  enabled: boolean;
};

function CommentRow({ comment }: { comment: TaskComment }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <p className="whitespace-pre-wrap text-sm leading-relaxed">{comment.content}</p>
      <p className="mt-2 text-xs text-muted">{format(new Date(comment.created_at), "MMM d, yyyy HH:mm")}</p>
    </div>
  );
}

export function TaskCommentsPanel({ taskId, userId, enabled }: TaskCommentsPanelProps) {
  const [content, setContent] = useState("");
  const [banner, setBanner] = useState<{ type: "error"; message: string } | null>(null);

  const commentsQuery = useTaskComments(userId, taskId, enabled);
  const create = useCreateTaskComment(userId, taskId);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBanner(null);

    const trimmed = content.trim();
    if (!trimmed) {
      setBanner({ type: "error", message: "Write a comment before posting." });
      return;
    }

    create.mutate(
      { content: trimmed },
      {
        onSuccess: () => {
          setContent("");
        },
        onError: (err) => {
          // Supabase errors are not always `instanceof Error`, so surface what we can.
          if (err instanceof Error) {
            setBanner({ type: "error", message: err.message });
            return;
          }

          const maybeMessage =
            err && typeof err === "object" && "message" in err
              ? String((err as { message?: unknown }).message ?? "")
              : "";

          setBanner({
            type: "error",
            message: maybeMessage || String(err) || "Couldn’t post the comment.",
          });
        },
      }
    );
  }

  const pending = create.isPending;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-display text-sm font-semibold tracking-tight">Comments</h4>
        <span className="text-xs text-muted">
          {commentsQuery.data?.length ?? 0}
        </span>
      </div>

      {enabled ? (
        <>
          {commentsQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-20" />
              <Skeleton className="h-16" />
              <Skeleton className="h-20" />
            </div>
          ) : null}

          {commentsQuery.isSuccess && commentsQuery.data.length === 0 && !commentsQuery.isLoading ? (
            <p className="text-sm text-muted">No comments yet. Add the first one.</p>
          ) : null}

          {commentsQuery.isSuccess && commentsQuery.data.length > 0 ? (
            <div className="space-y-2">
              {commentsQuery.data.map((comment) => (
                <CommentRow key={comment.id} comment={comment} />
              ))}
            </div>
          ) : null}
        </>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-2">
        {banner ? (
          <p className="text-sm text-danger" role="alert">
            {banner.message}
          </p>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="task-comment">Add a comment</Label>
          <Textarea
            id="task-comment"
            name="content"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setBanner(null);
            }}
            placeholder="Write something helpful…"
            maxLength={5000}
            rows={4}
            disabled={pending}
          />
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted">{content.length} / 5000</p>
            <Button type="submit" variant="outline" disabled={pending} aria-busy={pending}>
              {pending ? "Posting…" : "Post comment"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

