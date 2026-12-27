import { m } from "$paraglide/messages";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main className="mx-auto grid max-w-[40rem] gap-6 px-6 py-10">
      <p className="flex items-center gap-2 font-semibold">
        <img src="/cat.svg" alt="" width="36" height="36" />
        {m.site_name()}
      </p>
      <h1 className="text-heading leading-snug font-bold">{m.home_title()}</h1>
      <p>{m.home_intro()}</p>
      <p className="flex flex-wrap gap-x-6">
        <Link className="underline" to="/docs/$" params={{ _splat: "playground" }}>
          {m.home_playground()}
        </Link>
        <a className="underline" href="https://github.com/11gather11/nyanbit">
          {m.home_source()}
        </a>
      </p>
    </main>
  );
}
