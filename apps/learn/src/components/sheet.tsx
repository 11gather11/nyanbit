import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function SheetTitle({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 phone:[&+p]:-mt-[0.23rem]">
      {children}
    </div>
  );
}

/** 同じ重さの選択肢を横に並べる。even は二つの幅をそろえる */
export function Choices({ children, even = false }: { children: ReactNode; even?: boolean }) {
  return (
    <div
      className={cn(
        "gap-choice",
        even
          ? "grid grid-cols-[1fr_1fr] squeezed:grid-cols-[1fr]"
          : "flex flex-wrap *:flex-[1_1_max-content]",
      )}
    >
      {children}
    </div>
  );
}
