import { Link } from "@tanstack/react-router";

import { stages } from "./route";
import { StageArt } from "./StageArt";

/** 段階の一覧。1本の道に、番号の付いた場所が並ぶ */
export function Stages() {
  return (
    <ol className="not-prose my-6 grid">
      {stages.map(({ slug, number, name, description }) => (
        <li
          className="relative pb-3 before:absolute before:inset-y-6 before:start-6 before:w-2 before:bg-primary last:pb-0 last:before:hidden not-last:before:-bottom-6"
          key={slug}
        >
          <Link
            className="group relative flex items-start gap-4 rounded-panel p-2 hover:bg-secondary-hover"
            to="/docs/$"
            params={{ _splat: slug }}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full border-4 border-primary bg-background font-bold text-primary">
              {number}
            </span>
            <span className="grid grow gap-1">
              <span className="font-semibold group-hover:underline">{name}</span>
              <span className="text-caption text-muted-foreground">{description}</span>
            </span>
            <StageArt number={number} />
          </Link>
        </li>
      ))}
    </ol>
  );
}
