import { m } from "$paraglide/messages";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Cat } from "../docs/Cat";
import { useLast } from "../docs/last";
import { Branch, Road } from "../docs/Road";
import { stages } from "../docs/route";
import { Stages } from "../docs/Stages";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main className="@container mx-auto max-w-[90rem] bg-sign text-white">
      <nav className="flex divide-x divide-sign-line border-b border-sign-line text-caption font-semibold">
        <span className="grow p-3">
          <img src="/logo.svg" alt="" width="28" height="28" />
        </span>
        <NavLink to="">{m.home_nav_docs()}</NavLink>
        <NavLink to="drills">{m.home_nav_drills()}</NavLink>
      </nav>
      <p className="border-b border-sign-line py-2 text-center text-wordmark leading-tight font-bold whitespace-nowrap">
        {m.site_name()}
      </p>
      <div className="grid border-b border-sign-line sm:grid-cols-2">
        <h1 className="p-5 text-heading leading-snug font-bold">
          {m.home_title_from()}
          <br />
          {m.home_title_to()}
        </h1>
        <p className="border-sign-line p-5 max-sm:border-t sm:border-s">{m.home_intro()}</p>
      </div>
      <Entrances />
      <div className="relative pt-14">
        <span className="absolute end-[6%] top-1 size-14 sm:top-0 sm:size-16">
          <Cat />
        </span>
        <Road
          className="h-28 stroke-6 sm:h-44 sm:stroke-10 lg:h-56 lg:stroke-14"
          lanes={5}
          own={3}
          steps={3}
          rows={8}
        />
      </div>
      <section className="bg-sign-dark pt-10">
        <h2 className="px-5 text-heading font-bold">{m.home_stages()}</h2>
        <Stages />
        <p className="px-5 pb-10">
          {m.home_drills()}{" "}
          <Link className="underline" to="/docs/$" params={{ _splat: "drills" }}>
            {m.home_drills_link()}
          </Link>
        </p>
      </section>
      <section className="bg-muted pt-10 text-foreground">
        <h2 className="px-5 text-heading font-bold">{m.home_detours()}</h2>
        <p className="px-5 pt-2 pb-6">{m.home_detours_intro()}</p>
        <Branch className="h-20 stroke-10" />
        <ul className="grid divide-border border-y border-border max-sm:divide-y sm:grid-cols-2 sm:divide-x">
          <Detour to="history" name={m.home_detour_history()}>
            {m.home_detour_history_about()}
          </Detour>
          <Detour to="guide" name={m.home_detour_guide()}>
            {m.home_detour_guide_about()}
          </Detour>
        </ul>
      </section>
      <footer className="flex flex-wrap gap-x-6 bg-sign-dark p-5 text-caption">
        <Link className="underline" to="/docs/$" params={{ _splat: "playground" }}>
          {m.home_playground()}
        </Link>
        <a className="underline" href="https://github.com/11gather11/tsukurimichi">
          {m.home_source()}
        </a>
      </footer>
    </main>
  );
}

/** 歩き始める入口。前に来た人には「続きから」のほうを目立たせる。押す直前に動かないように、場所は変えない */
function Entrances() {
  const last = useLast();
  const entrance =
    "flex items-center justify-between gap-4 p-5 text-title leading-snug font-bold hover:underline";
  const main = "bg-mark text-mark-foreground";
  return (
    <div className="grid sm:grid-cols-2">
      <Link
        className={cn(entrance, !last && main)}
        to="/docs/$"
        params={{ _splat: stages[0]?.slug }}
      >
        {m.home_start()}
        <span aria-hidden="true">→</span>
      </Link>
      {last ? (
        <Link
          className={cn(entrance, main)}
          to="/docs/$"
          params={{ _splat: last.url.replace("/docs/", "") }}
        >
          <span>
            {m.home_continue()}
            <span className="block text-caption">{last.title}</span>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <p className="p-5 text-caption">{m.home_note()}</p>
      )}
    </div>
  );
}

function NavLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      className="grid place-items-center px-5 hover:bg-sign-hover"
      to="/docs/$"
      params={{ _splat: to }}
    >
      {children}
    </Link>
  );
}

/** 道から脇へそれる入口 */
function Detour({ to, name, children }: { to: string; name: string; children: ReactNode }) {
  return (
    <li className="grid">
      <Link
        className="group grid content-start gap-1 p-5 hover:bg-accent"
        to="/docs/$"
        params={{ _splat: to }}
      >
        <span className="text-title font-bold group-hover:underline">{name}</span>
        <span className="text-caption text-muted-foreground">{children}</span>
      </Link>
    </li>
  );
}
