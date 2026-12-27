import { m } from "$paraglide/messages";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Chapters } from "../docs/ChapterList";
import { chapters } from "../docs/chapters";
import { Illustration } from "../Illustration";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main className="mx-auto grid max-w-[60rem] gap-10 px-6 py-10">
      <p className="flex items-center gap-2 font-semibold">
        <img src="/cat.svg" alt="" width="36" height="36" />
        {m.site_name()}
      </p>
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div className="grid gap-5">
          <h1 className="text-heading leading-snug font-bold">
            {m.route_home_hero_line1()}
            <br />
            {m.route_home_hero_line2()}
          </h1>
          <p>{m.route_home_hero_intro()}</p>
          <Link
            className="w-fit rounded-button bg-primary px-6 py-3 font-semibold text-primary-foreground hover:opacity-90"
            to="/docs/$"
            params={{ _splat: chapters[0]?.slug ?? "" }}
          >
            {m.home_start()}
          </Link>
          <p className="text-caption text-muted-foreground">{m.home_note()}</p>
        </div>
        <Illustration chapter="suggestions" />
      </div>
      <section className="grid gap-4">
        <h2 className="text-title font-bold">{m.home_chapters()}</h2>
        <Chapters />
      </section>
      <footer className="flex flex-wrap gap-x-6 border-t border-border pt-6 text-caption">
        <Link className="underline" to="/docs/$" params={{ _splat: "playground" }}>
          {m.home_playground()}
        </Link>
        <a className="underline" href="https://github.com/11gather11/nyanbit">
          {m.home_source()}
        </a>
      </footer>
    </main>
  );
}
