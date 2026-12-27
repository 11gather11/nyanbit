import { Link } from "@tanstack/react-router";

import contents from "../../content/docs/meta.json" with { type: "json" };

type Meta = { title: string; description: string; pages: string[] };
const metas = import.meta.glob<Meta>("../../content/docs/*/meta.json", {
  eager: true,
  import: "default",
});
const stages = contents.pages.flatMap((slug) => {
  const meta = metas[`../../content/docs/${slug}/meta.json`];
  return meta ? [{ slug, ...meta }] : [];
});
export const firstStage = stages[0]?.slug ?? "";

/** 段階の一覧。並びは content/docs/meta.json で決まる */
export function Stages() {
  return (
    <ol className="not-prose my-6 grid gap-3">
      {stages.map(({ slug, title, description }) => (
        <li className="grid" key={slug}>
          <Link
            className="grid gap-1 rounded-panel border border-border bg-card p-4 hover:bg-secondary-hover"
            to="/docs/$"
            params={{ _splat: slug }}
          >
            <span className="font-semibold">{title}</span>
            <span className="text-caption text-muted-foreground">{description}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
