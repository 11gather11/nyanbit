import { useHydrated } from "@tanstack/react-router";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** 本文の途中に置く練習の枠。画面の準備ができる前の操作は消えてしまうので、それまで止める */
export function Practice({
  label,
  guide,
  moves,
  children,
}: {
  label: string;
  /** 練習の隣に出す手順。狭い画面では上に出す */
  guide?: ReactNode;
  /** 手順を進むボタン。狭い画面では練習の下に出す */
  moves?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      className="@container my-6 overflow-clip border border-border bg-card"
      aria-label={label}
    >
      <fieldset
        className={cn(
          "min-w-0",
          guide &&
            "@3xl:grid @3xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @3xl:grid-rows-[auto_1fr]",
        )}
        data-guided={guide ? "" : undefined}
        disabled={!useHydrated()}
      >
        {guide}
        <div
          className={cn(
            "not-prose min-w-0",
            guide &&
              "border-y border-border @3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1 @3xl:border-y-0 @3xl:border-s",
          )}
        >
          {/* 手順が長くても、隣のコードが画面から消えないように付いてくる */}
          <div className={cn("divide-y divide-border", guide && "@3xl:sticky @3xl:top-12")}>
            {children}
          </div>
        </div>
        {moves}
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
        "min-h-11 cursor-pointer border px-3 disabled:cursor-default disabled:opacity-50",
        main
          ? "border-primary bg-primary font-semibold text-primary-foreground hover:opacity-90"
          : "border-input-border bg-background hover:bg-secondary-hover",
      )}
      type="button"
      {...props}
    />
  );
}
