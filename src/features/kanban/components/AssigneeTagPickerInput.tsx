import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type FocusEvent } from "react";
import type { AssigneeTag } from "@/features/kanban/types/assigneeTag.types";
import { Input } from "@/components/ui/input";

type AssigneeTagPickerInputProps = {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  placeholder?: string;
  presets: readonly string[];
  tags: AssigneeTag[];
  /**
   * When provided, called after the user picks an option from the dropdown.
   * Useful for auto-saving on selection.
   */
  onPick?: (rawValue: string) => void;
  onBlur?: (e: FocusEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
};

export function AssigneeTagPickerInput({
  value,
  onChange,
  disabled,
  placeholder,
  presets,
  tags,
  onPick,
  onBlur,
  onKeyDown,
}: AssigneeTagPickerInputProps) {
  const [open, setOpen] = useState(false);
  const blurCloseTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (blurCloseTimer.current != null) window.clearTimeout(blurCloseTimer.current);
    };
  }, []);

  const query = value.trim();
  const queryKey = query.startsWith("@") ? query.slice(1).toLowerCase() : query.toLowerCase();

  const suggestions = useMemo(() => {
    const preset = presets.map((n) => ({ id: `preset:${n}`, label: `@${n}`, raw: `@${n}`, key: n.toLowerCase() }));
    const tagSuggestions = tags.map((t) => ({
      id: `tag:${t.id}`,
      label: `@${t.name}`,
      raw: `@${t.name}`,
      key: t.name.toLowerCase(),
    }));

    const merged = [...preset, ...tagSuggestions];
    const dedup = new Map<string, (typeof merged)[number]>();
    for (const s of merged) dedup.set(s.raw, s);

    const out = Array.from(dedup.values());
    if (!queryKey) return out.slice(0, 8);
    return out
      .filter((s) => s.key.includes(queryKey) || s.label.toLowerCase().includes(queryKey))
      .slice(0, 8);
  }, [presets, tags, queryKey]);

  const shouldShow = open && (queryKey.length === 0 || query.trim().startsWith("@"));

  return (
    <div className="relative">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        onFocus={() => {
          if (blurCloseTimer.current != null) window.clearTimeout(blurCloseTimer.current);
          setOpen(true);
        }}
        onBlur={(e) => {
          // Give option clicks time to run.
          blurCloseTimer.current = window.setTimeout(() => setOpen(false), 120);
          onBlur?.(e);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          onKeyDown?.(e);
        }}
      />

      {shouldShow ? (
        <div
          role="listbox"
          aria-label="Assignee suggestions"
          className="absolute left-0 right-0 top-[calc(100%+0.35rem)] z-20 max-h-[220px] overflow-auto rounded-lg border border-border bg-surface-elevated p-1 shadow-[0_18px_45px_rgba(15,23,42,0.12)]"
        >
          {suggestions.length === 0 ? (
            <div className="px-3 py-2 text-xs text-muted">No matching assignees</div>
          ) : (
            suggestions.map((s) => (
              <button
                key={s.id}
                type="button"
                role="option"
                aria-selected={false}
                className="block w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm text-foreground hover:bg-black/[0.04] active:bg-black/[0.07]"
                onMouseDown={(e) => {
                  // Keep focus in the input so parent blur/save doesn't happen mid-selection.
                  e.preventDefault();
                }}
                onClick={() => {
                  onChange(s.raw);
                  setOpen(false);
                  onPick?.(s.raw);
                }}
              >
                {s.label}
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

