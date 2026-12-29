import { m } from "$paraglide/messages";
import { Children, isValidElement, type ReactElement, type ReactNode, type Ref } from "react";

import { Button } from "@/components/ui/button";

import type { Files } from "./examples";

type TryProps = {
  title: string;
  /** この手順で見るファイル。書かなければ、開いているファイルのまま進む */
  file?: keyof Files;
  children: ReactNode;
};

/** Playground の中に書く、1つ分の手順。コードの隣に1つずつ出す */
export function Try({ children }: TryProps) {
  return children;
}

export const stepsIn = (children: ReactNode) =>
  Children.toArray(children).filter(
    (child): child is ReactElement<TryProps> => isValidElement(child) && child.type === Try,
  );

/** 今の手順。広い画面ではコードの左に、狭い画面では上に出す */
export function Guide({
  steps,
  now,
  title,
}: {
  steps: readonly ReactElement<TryProps>[];
  now: number;
  title: Ref<HTMLParagraphElement>;
}) {
  return (
    <div className="p-4">
      <p
        className="not-prose mb-3 scroll-mt-28 font-semibold outline-none"
        ref={title}
        tabIndex={-1}
      >
        <span className="block text-caption text-muted-foreground">
          {m.docs_play_step({ number: now + 1, total: steps.length })}
        </span>
        <span>{steps[now]?.props.title}</span>
      </p>
      {steps.map((step, index) => (
        <div
          className="[&_pre]:w-full [&_pre]:min-w-0 [&_pre]:wrap-anywhere [&_pre]:whitespace-pre-wrap [&>:first-child]:mt-0 [&>:last-child]:mb-0"
          hidden={index !== now}
          key={step.key}
        >
          {step}
        </div>
      ))}
    </div>
  );
}

/** 手順の移動。狭い画面では、結果を見たあとに押せるように、いちばん下に出す */
export function Moves({
  now,
  last,
  go,
}: {
  now: number;
  last: number;
  go: (step: number) => void;
}) {
  return (
    <div className="not-prose flex items-start gap-2 p-4 @3xl:col-start-1 @3xl:row-start-2 @3xl:pt-0">
      <Button variant="outline" disabled={now === 0} onClick={() => go(now - 1)}>
        {m.docs_play_back()}
      </Button>
      <Button variant="outline" disabled={now === last} onClick={() => go(now + 1)}>
        {m.docs_play_next()}
      </Button>
    </div>
  );
}
