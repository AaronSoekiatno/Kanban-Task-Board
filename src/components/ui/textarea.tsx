import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[96px] w-full resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground shadow-[inset_0_1px_0_rgba(15,23,42,0.04)] placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/35 focus-visible:border-border-strong disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
);

Textarea.displayName = "Textarea";
