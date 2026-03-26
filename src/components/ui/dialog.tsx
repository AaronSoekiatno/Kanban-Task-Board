import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** Outer `<dialog>` panel */
  className?: string;
  /** Scrollable body area around `children` */
  contentClassName?: string;
};

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  className,
  contentClassName,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open) {
      if (!el.open) el.showModal();
    } else {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    el.addEventListener("cancel", onCancel);
    return () => el.removeEventListener("cancel", onCancel);
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        "fixed inset-0 m-auto max-h-[min(90dvh,720px)] w-[min(calc(100vw-2rem),440px)] overflow-hidden rounded-2xl border border-border-strong bg-surface-elevated p-0 text-foreground shadow-[0_24px_48px_rgba(15,23,42,0.12)] backdrop:bg-slate-900/30",
        className
      )}
    >
      <div className="flex max-h-[min(90dvh,720px)] flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-lg font-semibold tracking-tight">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="mt-1 text-sm text-muted">
                {description}
              </p>
            ) : null}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="shrink-0"
            onClick={onClose}
            aria-label="Close dialog"
          >
            Close
          </Button>
        </header>
        <div
          className={cn("min-h-0 flex-1 overflow-y-auto px-5 py-4", contentClassName)}
        >
          {children}
        </div>
      </div>
    </dialog>,
    document.body
  );
}
