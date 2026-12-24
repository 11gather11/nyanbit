import type { ReactNode } from "react";

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-tag bg-badge px-badge-x py-badge-y text-badge-size font-semibold text-badge-foreground">
      {children}
    </span>
  );
}
