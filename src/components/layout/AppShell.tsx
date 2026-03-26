import { type ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-80"
        aria-hidden
        style={{
          background:
            "radial-gradient(900px 500px at 15% -10%, rgba(124,156,255,0.18), transparent 55%), radial-gradient(700px 420px at 100% 0%, rgba(99,102,241,0.12), transparent 50%)",
        }}
      />
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-10">{children}</div>
    </div>
  );
}
