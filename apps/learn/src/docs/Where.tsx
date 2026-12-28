import { m } from "$paraglide/messages";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Cat } from "./Cat";
import { stages, whereIs } from "./route";

type Place = NonNullable<ReturnType<typeof whereIs>>;

/** 段階のページの先頭に出す、道のどこにいるか */
export function Where({ place: { stage, page, pages } }: { place: Place }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-caption">
      <span className="flex items-center" aria-hidden="true">
        {stages.map(({ slug, number }) => (
          <span className="flex items-center" key={slug}>
            {number > 1 && (
              <span
                className={cn("h-1 w-3", number <= stage.number ? "bg-primary" : "bg-border")}
              />
            )}
            <span
              className={cn(
                "grid size-6 place-items-center rounded-full border-2 font-bold",
                number === stage.number
                  ? "border-primary bg-primary text-primary-foreground"
                  : number < stage.number
                    ? "border-primary text-primary"
                    : "border-border text-muted-foreground",
              )}
            >
              {number}
            </span>
          </span>
        ))}
      </span>
      <span>
        <b className="me-2">{m.where_stage({ number: stage.number, name: stage.name })}</b>
        {m.where_page({ page, pages })}
      </span>
    </div>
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
    <div className="flex items-center gap-4 rounded-panel bg-object p-4">
      <span className="size-12 shrink-0">
        <Cat mood={mood} />
      </span>
      <p>{children}</p>
    </div>
  );
}
