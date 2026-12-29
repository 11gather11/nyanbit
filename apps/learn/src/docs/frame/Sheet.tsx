import { m } from "$paraglide/messages";
import { getBreadcrumbItems } from "fumadocs-core/breadcrumb";
import { Link } from "fumadocs-core/link";
import { findNeighbour, type Item } from "fumadocs-core/page-tree";
import type { TableOfContents } from "fumadocs-core/toc";
import type { ReactNode } from "react";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

import { Headings } from "./Headings";
import { useTree } from "./tree";

/** 1ページ分の紙。wide のページでは見出しの一覧を右に置かず、本文を広く使う */
export function Sheet({
  url,
  toc,
  wide,
  trail,
  top,
  children,
}: {
  url: string;
  toc: TableOfContents;
  wide: boolean;
  /** どの章のページかを、題名の上に出す */
  trail: boolean;
  /** 題名の板。見出しの一覧より上に置く */
  top: ReactNode;
  children: ReactNode;
}) {
  return (
    <main
      className={cn(
        "min-w-0 px-4 py-6 outline-none md:px-8",
        !wide && "xl:grid xl:grid-cols-[minmax(0,1fr)_15rem] xl:gap-10",
      )}
      id="main"
      tabIndex={-1}
    >
      <article className={cn("mx-auto w-full min-w-0", wide ? "max-w-[72rem]" : "max-w-[56rem]")}>
        {trail && <Trail url={url} />}
        {top}
        {toc.length > 0 && (
          <div className={cn("mb-4 border-b border-border", !wide && "xl:hidden")}>
            <Collapsible>
              <CollapsibleTrigger>{m.frame_here()}</CollapsibleTrigger>
              <CollapsibleContent>
                <div className="pb-4">
                  <Headings toc={toc} />
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        )}
        {children}
        <Neighbours url={url} />
      </article>
      {!wide && toc.length > 0 && (
        <div className="sticky top-6 hidden max-h-[calc(100dvh-3rem)] self-start overflow-y-auto xl:block">
          <p className="mb-2 text-caption font-semibold">{m.frame_here()}</p>
          <Headings toc={toc} />
        </div>
      )}
    </main>
  );
}

function Trail({ url }: { url: string }) {
  const items = getBreadcrumbItems(url, useTree(), { includeSeparator: true });
  if (items.length === 0) return null;
  return (
    <ol
      aria-label={m.frame_trail()}
      className="mb-3 flex flex-wrap gap-x-2 text-caption text-muted-foreground"
    >
      {items.map(({ name, url: to }, index) => (
        <li className="flex gap-x-2 before:content-['›'] first:before:hidden" key={to ?? index}>
          {to ? (
            <Link className="underline" href={to}>
              {name}
            </Link>
          ) : (
            name
          )}
        </li>
      ))}
    </ol>
  );
}

function Neighbours({ url }: { url: string }) {
  const { previous, next } = findNeighbour(useTree(), url);
  return (
    <div className="mt-12 grid gap-3 sm:grid-cols-2">
      {previous && <Neighbour label={m.frame_previous()} page={previous} />}
      {next && (
        <div className="grid sm:col-start-2 sm:text-end">
          <Neighbour label={m.frame_next()} page={next} />
        </div>
      )}
    </div>
  );
}

function Neighbour({ label, page }: { label: string; page: Item }) {
  return (
    <Link
      className="grid content-start gap-1 border border-border bg-card p-4 outline-offset-2 outline-ring hover:bg-accent focus-visible:outline-2"
      href={page.url}
    >
      <span className="text-caption text-muted-foreground">{label}</span>
      <span className="font-semibold">{page.name}</span>
    </Link>
  );
}
