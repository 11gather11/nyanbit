import { m } from "$paraglide/messages";
import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Suspense, use } from "react";
import * as v from "valibot";

import { Sheet } from "./frame/Sheet";
import { useRememberLast } from "./last";
import { components } from "./mdx";
import { PageUrl } from "./playground/Playground";
import { isDetour, whereIs } from "./route";
import { docsClient, source } from "./source";
import { Arrival, Departure, Masthead } from "./Where";

export async function openPage(slugs: string[]) {
  const data = await loadPage({ data: slugs });
  if (!data) return missing();
  await docsClient.getPage(data.path)?.preload();
  return data;
}

function missing(): never {
  notFound({ throw: true });
  // 上の行が必ず投げることを、型は知らない
  throw new Error("ページがありません");
}

const loadPage = createServerFn({ method: "GET" })
  .validator(v.array(v.string()))
  .handler(async ({ data: slugs }) => {
    const page = source.getPage(slugs);
    if (!page) return null;
    return {
      path: page.path,
      url: page.url,
      title: page.data.title ?? "",
      description: page.data.description ?? "",
      full: page.data.full ?? false,
    };
  });

type PageData = Record<"path" | "url" | "title" | "description", string> & { full: boolean };

export const pageHead = (title: string | undefined) => ({
  meta: [{ title: title ? `${title} · ${m.site_name()}` : m.site_name() }],
});

function Content({ path, url, title, description, full }: PageData) {
  const page = docsClient.getPage(path);
  if (!page) throw new Error(`ページがありません: ${path}`);
  useRememberLast(url, title);
  const { toc } = use(page.load());
  const Body = page.body;
  const place = whereIs(url);
  return (
    <Sheet
      url={url}
      toc={toc}
      wide={full}
      trail={!place}
      top={
        <Masthead title={title} description={description} place={place} detour={isDetour(url)} />
      }
    >
      {place && <Departure place={place} />}
      <div className="prose mt-6">
        <PageUrl value={url}>
          <Body components={components} />
        </PageUrl>
      </div>
      {place && <Arrival place={place} />}
    </Sheet>
  );
}

export function Page(data: PageData) {
  return (
    <Suspense>
      <Content {...data} />
    </Suspense>
  );
}
