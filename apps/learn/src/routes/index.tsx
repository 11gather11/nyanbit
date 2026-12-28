import { m } from "$paraglide/messages";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Cat } from "../docs/Cat";
import { stages } from "../docs/route";
import { Stages } from "../docs/Stages";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main className="mx-auto grid max-w-[46rem] gap-8 px-6 py-8">
      <p className="flex items-center gap-2 text-xl font-bold">
        <img src="/logo.svg" alt="" width="32" height="32" />
        {m.site_name()}
      </p>
      <div className="grid gap-5">
        <Sign />
        <p>{m.home_intro()}</p>
        <Link
          className="w-fit rounded-button bg-mark px-6 py-3 font-bold text-mark-foreground hover:opacity-90"
          to="/docs/$"
          params={{ _splat: stages[0]?.slug }}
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
      <section className="grid gap-4">
        <h2 className="text-title font-bold">{m.home_detours()}</h2>
        <p>{m.home_detours_intro()}</p>
        <ul className="grid gap-4 sm:grid-cols-2">
          <Detour to="history" name={m.home_detour_history()}>
            {m.home_detour_history_about()}
          </Detour>
          <Detour to="guide" name={m.home_detour_guide()}>
            {m.home_detour_guide_about()}
          </Detour>
        </ul>
      </section>
      <footer className="flex flex-wrap gap-x-6 border-t border-border pt-6 text-caption">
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

/** 道から脇へそれる入口 */
function Detour({ to, name, children }: { to: string; name: string; children: ReactNode }) {
  return (
    <li className="grid">
      <Link
        className="detour grid content-start gap-1 rounded-panel bg-card p-4 hover:bg-secondary-hover"
        to="/docs/$"
        params={{ _splat: to }}
      >
        <span className="font-semibold">{name}</span>
        <span className="text-caption text-muted-foreground">{children}</span>
      </Link>
    </li>
  );
}

/** 道路の案内板。後ろから、道案内の猫がのぞく */
function Sign() {
  return (
    <div className="relative pt-12">
      <span className="absolute end-8 top-0 size-16">
        <Cat />
      </span>
      <div className="relative rounded-panel bg-sign p-1.5 text-white">
        <h1 className="flex flex-col items-center justify-center gap-x-8 gap-y-3 rounded-button border-3 border-white px-4 py-6 text-center text-heading leading-snug font-bold sm:flex-row sm:text-start">
          <Place label={m.home_from()}>{m.home_from_place()}</Place>
          <svg
            className="my-5 w-16 rotate-90 stroke-white sm:my-0 sm:w-20 sm:rotate-0"
            viewBox="0 0 90 40"
            fill="none"
            strokeWidth="8"
            role="img"
            aria-label={m.home_way()}
          >
            <path d="M2 20h76M62 5l17 15-17 15" />
          </svg>
          <Place label={m.home_to()}>{m.home_to_place()}</Place>
        </h1>
      </div>
    </div>
  );
}

function Place({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span>
      <span className="block text-caption font-semibold text-mark">{label}</span>
      {children}
    </span>
  );
}
