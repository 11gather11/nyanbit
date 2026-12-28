import { Link } from "@tanstack/react-router";

import { Road } from "./Road";
import { stages } from "./route";

/** 段階の一覧。段階を進むごとに、道が1本ずつ増える */
export function Stages() {
  return (
    <ol className="not-prose my-6 divide-y divide-sign-line bg-sign text-white">
      {stages.map(({ slug, number, name, description }) => (
        <li key={slug}>
          <Link
            className="group grid min-h-28 grid-cols-[3rem_1fr_22%] hover:bg-sign-hover sm:grid-cols-[4rem_1fr_30%]"
            to="/docs/$"
            params={{ _splat: slug }}
          >
            <span className="border-e border-sign-line py-4 text-center text-title leading-snug font-bold">
              {number}
            </span>
            <span className="grid content-start gap-1 p-4">
              <span className="text-title leading-snug font-bold group-hover:underline">
                {name}
              </span>
              <span className="text-caption">{description}</span>
            </span>
            <span className="relative">
              <Road
                className="absolute inset-0 h-full stroke-5 sm:stroke-8"
                lanes={number}
                rows={7}
              />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
