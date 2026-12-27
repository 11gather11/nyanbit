import { parse, type Drill } from "./parse";

const sources = import.meta.glob<string>("../../../content/drills/*/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
});

export const drills: Readonly<Record<string, Drill>> = Object.fromEntries(
  Object.entries(sources).map(([path, source]) => [
    path.replace(/^.*\/drills\/(.+)\.txt$/, "$1"),
    parse(source),
  ]),
);
