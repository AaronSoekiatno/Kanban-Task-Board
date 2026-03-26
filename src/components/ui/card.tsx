import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-xl border border-border bg-surface shadow-[0_12px_40px_rgba(0,0,0,0.35)]",
        className
      )}
      {...props}
    />
  )
);

Card.displayName = "Card";
