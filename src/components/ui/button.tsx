import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "ghost" | "destructive" | "outline";
  size?: "sm" | "md" | "lg";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", disabled, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-[background,box-shadow,transform,opacity] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-none disabled:opacity-45",
          variant === "default" &&
            "bg-accent text-white shadow-[0_1px_0_rgba(255,255,255,0.2)_inset] hover:brightness-[1.06] active:scale-[0.98]",
          variant === "ghost" &&
            "bg-transparent text-foreground hover:bg-black/[0.04] active:bg-black/[0.07]",
          variant === "outline" &&
            "border border-border-strong bg-surface hover:bg-surface-elevated text-foreground",
          variant === "destructive" && "bg-danger text-white hover:brightness-110",
          size === "sm" && "h-8 px-3 text-sm",
          size === "md" && "h-10 px-4 text-sm",
          size === "lg" && "h-11 px-5 text-base",
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
