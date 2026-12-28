import { m } from "$paraglide/messages";
import { Link } from "@tanstack/react-router";

import type { Entry, Origin as Story } from "./origins";

/** remark-origins.ts が確かめて文字にしたもの */
const read = (stories: string): Entry[] => JSON.parse(stories);
const readWithPages = (stories: string): Story[] => JSON.parse(stories);

/** 段階と解説のページに置く、技術の歴史のページへの入口 */
export function Origin({ stories }: { stories: string }) {
  return read(stories).map(({ id, name, year, hook }) => (
    <Link
      className="not-prose my-6 flex items-center gap-4 rounded-panel border border-border bg-card p-4 hover:bg-secondary-hover"
      key={id}
      to="/docs/$"
      params={{ _splat: `history/${id}` }}
    >
      <Year year={year} />
      <span className="grid gap-1">
        <span className="text-caption text-muted-foreground">{m.origin_label({ name })}</span>
        <span className="font-semibold">{hook}</span>
      </span>
    </Link>
  ));
}

/** 技術を古い順に、1本の道に並べる */
export function Origins({ stories }: { stories: string }) {
  return (
    <ol className="not-prose my-6 grid">
      {read(stories).map(({ id, name, year, hook }) => (
        <li
          className="relative scroll-mt-32 pb-3 before:absolute before:start-6 before:top-6 before:-bottom-6 before:w-2 before:bg-primary last:before:hidden"
          id={id}
          key={id}
        >
          <Link
            className="group relative flex items-start gap-4 rounded-panel hover:bg-secondary-hover"
            to="/docs/$"
            params={{ _splat: `history/${id}` }}
          >
            <Year year={year} />
            <span className="grid py-1">
              <span className="font-semibold group-hover:underline">{name}</span>
              <span className="text-caption text-muted-foreground">{hook}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** 技術のページの先頭に置く、生まれた年と、教材で出てくるページ */
export function Milestone({ stories }: { stories: string }) {
  return readWithPages(stories).map(({ id, year, usedIn }) => (
    <div className="not-prose my-6 flex items-start gap-4 text-caption" key={id}>
      <Year year={year} />
      <p className="py-1">
        {m.origin_used()}{" "}
        {usedIn.map(({ path, title }) => (
          <Link
            className="me-4 inline-block text-primary underline"
            key={path}
            to="/docs/$"
            params={{ _splat: path }}
          >
            {title}
          </Link>
        ))}
      </p>
    </div>
  ));
}

function Year({ year }: { year: number }) {
  return (
    <span className="w-14 shrink-0 rounded-button bg-sign py-1 text-center text-caption font-bold text-white">
      {year}
    </span>
  );
}
