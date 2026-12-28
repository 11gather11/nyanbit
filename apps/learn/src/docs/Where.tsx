import { m } from "$paraglide/messages";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Cat } from "./Cat";
import { Branch, Road } from "./Road";
import type { whereIs } from "./route";

type Place = NonNullable<ReturnType<typeof whereIs>>;

/** ページの先頭の案内板。段階のページでは、道の本数が段階、黄色の長さがどこまで進んだかを表す */
export function Masthead({
  title,
  description,
  place,
  detour,
}: {
  title: string;
  description: string;
  place: Place | undefined;
  detour: boolean;
}) {
  return (
    <header
      className={cn(
        "mb-4",
        detour
          ? "border border-border bg-object"
          : "bg-sign text-white sm:grid sm:grid-cols-[1fr_32%]",
      )}
    >
      <div>
        {place && (
          <p className="flex flex-wrap justify-between gap-x-4 border-b border-sign-line px-5 py-2 text-caption font-semibold">
            <span>{m.where_stage({ number: place.stage.number, name: place.stage.name })}</span>
            <span>{m.where_page({ page: place.page, pages: place.pages })}</span>
          </p>
        )}
        <div className="grid gap-2 px-5 py-6">
          <h1 className="text-heading leading-snug font-bold">{title}</h1>
          <p>{description}</p>
        </div>
      </div>
      {place && (
        <div className="relative h-20 border-sign-line max-sm:border-t sm:h-auto sm:border-s">
          <Road
            className="absolute inset-0 h-full stroke-6 sm:stroke-10"
            lanes={place.stage.number}
            rows={7}
            progress={place.page / place.pages}
          />
        </div>
      )}
      {detour && <Branch className="h-12 stroke-6" />}
    </header>
  );
}

/** 段階の始まりで、道案内の猫がこれからの道のりを伝える */
export function Departure({ place: { stage, page, pages } }: { place: Place }) {
  if (page !== 1) return null;
  return (
    <Guide mood="calm">
      {m.where_departure({ number: stage.number, name: stage.name, pages })}
    </Guide>
  );
}

/** 段階の終わりで、道案内の猫が次の行き先を伝える */
export function Arrival({ place: { stage, page, pages, next } }: { place: Place }) {
  if (page !== pages) return null;
  return (
    <Guide mood="happy">
      {next ? m.where_arrival({ number: stage.number, name: stage.name }) : m.where_goal()}{" "}
      {next && (
        <Link className="text-primary underline" to="/docs/$" params={{ _splat: next.slug }}>
          {m.where_next({ number: next.number, name: next.name })}
        </Link>
      )}
    </Guide>
  );
}

function Guide({ mood, children }: { mood: "calm" | "happy"; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 bg-object p-4">
      <span className="size-12 shrink-0">
        <Cat mood={mood} />
      </span>
      <p>{children}</p>
    </div>
  );
}
