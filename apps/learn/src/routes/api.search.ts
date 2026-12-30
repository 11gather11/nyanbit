import { createFileRoute } from "@tanstack/react-router";
import { env } from "cloudflare:workers";
import { createSearchAPI, type SearchAPI } from "fumadocs-core/search/server";
import * as v from "valibot";
import { load } from "zbsearch";

import { built, sort } from "../docs/search-index";

const Index = v.object({
  internalDocumentIDStore: v.unknown(),
  index: v.unknown(),
  docs: v.unknown(),
  sorting: v.unknown(),
  pinning: v.unknown(),
  language: v.literal("multilingual"),
});

async function open(request: Request) {
  const response = await env.ASSETS.fetch(new URL("/search-index.json", request.url));
  if (!response.ok) throw new Error(`検索の索引を読めません: ${response.status}`);
  const index = v.parse(Index, await response.json());
  return createSearchAPI("advanced", {
    indexes: [],
    sort,
    plugins: [{ name: "search-index", afterCreate: (db) => load(db, index) }],
  });
}

// 開発中のサーバーには、ビルドで作る索引がない
let opened: SearchAPI | undefined = import.meta.env.DEV ? built : undefined;

export const Route = createFileRoute("/api/search")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        // 読んでいる途中の Promise は、Worker では別のリクエストと分け合えない
        opened ??= await open(request);
        return opened.GET(request);
      },
    },
  },
});
