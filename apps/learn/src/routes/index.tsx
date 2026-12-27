import { m } from "$paraglide/messages";
import { createFileRoute, Link } from "@tanstack/react-router";

import { firstStage, Stages } from "../docs/Stages";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main className="mx-auto grid max-w-[46rem] gap-8 px-6 py-10">
      <p className="flex items-center gap-2 font-semibold">
        <img src="/cat.svg" alt="" width="36" height="36" />
        {m.site_name()}
      </p>
      <div className="grid gap-5">
        <h1 className="text-heading leading-snug font-bold">
          {m.home_title1()}
          <br />
          {m.home_title2()}
        </h1>
        <p>{m.home_intro()}</p>
        <Link
          className="w-fit rounded-button bg-primary px-6 py-3 font-semibold text-primary-foreground hover:opacity-90"
          to="/docs/$"
          params={{ _splat: firstStage }}
        >
          {m.home_start()}
        </Link>
        <p className="text-caption text-muted-foreground">{m.home_note()}</p>
      </div>
      <section>
        <h2 className="text-title font-bold">{m.home_stages()}</h2>
        <Stages />
        <p>
          {m.home_drills()}{" "}
          <Link className="text-primary underline" to="/docs/$" params={{ _splat: "drills" }}>
            {m.home_drills_link()}
          </Link>
        </p>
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
