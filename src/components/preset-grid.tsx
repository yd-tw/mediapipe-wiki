import type { ReactNode } from "react";

export function PresetGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
  );
}

export function PageFallback() {
  return <p className="text-muted-foreground py-12 text-center">載入中…</p>;
}
