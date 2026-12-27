import { useHydrated } from "@tanstack/react-router";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** 本文の途中に置く練習の枠。画面の準備ができる前の操作は消えてしまうので、それまで止める */
export function Practice({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section
      className="not-prose my-6 overflow-hidden rounded-panel border border-border bg-card"
      aria-label={label}
    >
      <fieldset className="min-w-0 divide-y divide-border" disabled={!useHydrated()}>
        {children}
      </fieldset>
    </section>
  );
}

export function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-3 p-4">
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  );
}

export function Choices<T extends string>({
  title,
  options,
  value,
  choose,
}: {
  title: string;
  options: readonly { value: T; label: string }[];
  value: T;
  choose: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="float-left mb-1 w-full font-semibold">{title}</legend>
      <div className="clear-both flex flex-wrap gap-x-6">
        {options.map((option) => (
          <label className="flex min-h-11 cursor-pointer items-center gap-2" key={option.value}>
            <input
              className="size-4 accent-primary"
              type="radio"
              name={title}
              checked={option.value === value}
              onChange={() => choose(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** main は、その練習で次に押してほしいボタン */
export function Press({
  main = false,
  ...props
}: Omit<ComponentProps<"button">, "className" | "type"> & { main?: boolean }) {
  return (
    <button
      className={cn(
        "min-h-11 cursor-pointer rounded-button border px-3 disabled:cursor-default disabled:opacity-50",
        main
          ? "border-primary bg-primary font-semibold text-primary-foreground hover:opacity-90"
          : "border-input-border bg-background hover:bg-secondary-hover",
      )}
      type="button"
      {...props}
    />
  );
}

export function Output({ children }: { children: ReactNode }) {
  return (
    <pre className="overflow-x-auto rounded-button bg-object p-3 text-caption whitespace-pre-wrap">
      {children}
    </pre>
  );
}
