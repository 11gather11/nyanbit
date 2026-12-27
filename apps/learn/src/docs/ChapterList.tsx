import { Link } from "@tanstack/react-router";

import { chapters } from "./chapters";

type Meta = { title: string; description: string };
const metas = import.meta.glob<Meta>("../../content/docs/*/meta.json", {
  eager: true,
  import: "default",
});
const parts = [...new Set(chapters.map(({ part }) => part))];

/** 部ごとの章の一覧 */
export function Chapters() {
  return (
    <div className="not-prose grid gap-8">
      {parts.map((part) => (
        <section className="grid gap-3" key={part}>
          <h3 className="font-semibold">{part}</h3>
          <ol className="grid gap-3 sm:grid-cols-2">
            {chapters
              .filter((chapter) => chapter.part === part)
              .map(({ slug, number }) => {
                const meta = metas[`../../content/docs/${slug}/meta.json`];
                return (
                  <li className="grid" key={slug}>
                    <Link
                      className="grid content-start gap-1 rounded-panel border border-border bg-card p-4 hover:bg-secondary-hover"
                      to="/docs/$"
                      params={{ _splat: slug }}
                    >
                      <span className="font-semibold">
                        {number}. {meta?.title}
                      </span>
                      <span className="text-caption text-muted-foreground">
                        {meta?.description}
                      </span>
                    </Link>
                  </li>
                );
              })}
          </ol>
        </section>
      ))}
    </div>
  );
}
