import { m } from "$paraglide/messages";
import { Link } from "@tanstack/react-router";

import type { Origin as Story } from "./origins";

/** 話は remark-origins.ts が確かめて文字にしたもの */
const read = (stories: string): Story[] => JSON.parse(stories);

/** 本文の途中に置く、1つの技術の生まれた話。読まなくても先へ進めるように、閉じておく */
export function Origin({ stories }: { stories: string }) {
  return read(stories).map((story) => (
    <details
      className="not-prose my-6 rounded-panel border border-border bg-card open:pb-4"
      key={story.id}
    >
      <summary className="cursor-pointer rounded-panel p-4 hover:bg-secondary-hover">
        <span className="text-caption text-muted-foreground">
          {m.origin_label({ year: story.year })}
        </span>
        <span className="block font-semibold">
          {m.origin_title({ name: story.name, hook: story.hook })}
        </span>
      </summary>
      <div className="px-4 pt-2">
        <Telling story={story} />
        <p className="mt-4 text-caption">
          <Link
            className="text-primary underline"
            to="/docs/$"
            params={{ _splat: "history" }}
            hash={story.id}
          >
            {m.origin_all()}
          </Link>
        </p>
      </div>
    </details>
  ));
}

/** 技術の生まれた話を、古い順に1本の道に並べる */
export function Origins({ stories }: { stories: string }) {
  return (
    <ol className="not-prose my-6 grid">
      {read(stories).map((story) => (
        <li
          className="relative grid scroll-mt-32 grid-cols-[3.5rem_minmax(0,1fr)] gap-4 pb-4 before:absolute before:start-6 before:top-6 before:-bottom-6 before:w-2 before:bg-primary last:before:hidden"
          id={story.id}
          key={story.id}
        >
          <span className="relative mt-3 h-fit rounded-button bg-sign py-1 text-center text-caption font-bold text-white">
            {story.year}
          </span>
          <details className="rounded-panel border border-border bg-card open:pb-4">
            <summary className="cursor-pointer rounded-panel p-3 hover:bg-secondary-hover">
              <b>{story.name}</b>
              <span className="block text-caption text-muted-foreground">{story.hook}</span>
            </summary>
            <div className="px-4 pt-2">
              <Telling story={story} />
              {story.page && (
                <p className="mt-4 text-caption">
                  <Link
                    className="text-primary underline"
                    to="/docs/$"
                    params={{ _splat: story.page.path }}
                  >
                    {m.origin_page({ title: story.page.title })}
                  </Link>
                </p>
              )}
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}

function Telling({ story }: { story: Story }) {
  const steps = [
    { name: m.origin_before(), text: story.before },
    { name: m.origin_trouble(), text: story.trouble },
    { name: m.origin_answer(), text: story.answer },
    { name: m.origin_spread(), text: story.spread },
    ...(story.next ? [{ name: m.origin_next(), text: story.next }] : []),
  ];
  return (
    <>
      <dl className="grid gap-3">
        {steps.map(({ name, text }) => (
          <div key={name}>
            <dt className="text-caption font-bold text-primary">{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-caption text-muted-foreground">{m.origin_sources()}</p>
      <ul className="text-caption">
        {story.sources.map(({ title, url }) => (
          <li key={url}>
            <a className="text-primary underline" href={url}>
              {title}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
