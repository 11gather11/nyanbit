import { useHydrated } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
    <RadioGroup aria-label={title} value={value} onValueChange={choose}>
      <p className="w-full font-semibold">{title}</p>
      {options.map((option) => (
        <Label key={option.value}>
          <RadioGroupItem value={option.value} />
          {option.label}
        </Label>
      ))}
    </RadioGroup>
  );
}
