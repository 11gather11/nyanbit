import { m } from "$paraglide/messages";
import type { ReactNode } from "react";

/** 解説の先頭に出す、深さと、先に知っておくとよいこと、確かめた版 */
export function About({
  depth,
  checked,
  children,
}: {
  depth: "知る" | "使う" | "掘る";
  checked?: string;
  children: ReactNode;
}) {
  const rows = [
    { name: m.guide_depth(), value: depth },
    { name: m.guide_before(), value: children },
    ...(checked ? [{ name: m.guide_checked(), value: checked }] : []),
  ];
  return (
    <dl className="not-prose my-6 grid gap-1 rounded-panel border border-border bg-card p-4 text-caption">
      {rows.map(({ name, value }) => (
        <div className="flex flex-wrap gap-x-3" key={name}>
          <dt className="font-semibold">{name}</dt>
          <dd className="[&_a]:text-primary [&_a]:underline [&_p]:inline">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
