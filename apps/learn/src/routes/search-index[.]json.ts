import { createFileRoute } from "@tanstack/react-router";

import { built } from "../docs/search-index";

/** ビルドのときに1度だけ呼ばれ、答えが同じURLの静的なファイルになる */
export const Route = createFileRoute("/search-index.json")({
  server: { handlers: { GET: () => built.staticGET() } },
});
