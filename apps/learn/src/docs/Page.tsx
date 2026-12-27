import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import { Suspense, use } from "react";
import * as v from "valibot";

import { components } from "./mdx";
import { docsClient, source } from "./source";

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
      title: page.data.title ?? "",
      description: page.data.description ?? "",
    };
  });

type PageData = Record<"path" | "title" | "description", string>;

export const pageHead = (title: string | undefined) => ({
  meta: [{ title: title ? `${title} · Nyanbit` : "Nyanbit" }],
});

function Content({ path, title, description }: PageData) {
  const page = docsClient.getPage(path);
  if (!page) throw new Error(`ページがありません: ${path}`);
  const { toc } = use(page.load());
  const Body = page.body;
  return (
    <DocsPage toc={toc}>
      <DocsTitle>{title}</DocsTitle>
      <DocsDescription>{description}</DocsDescription>
      <DocsBody>
        <Body components={components} />
      </DocsBody>
    </DocsPage>
  );
}

export function Page(data: PageData) {
  return (
    <Suspense>
      <Content {...data} />
    </Suspense>
  );
}
