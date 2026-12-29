import { createFileRoute, Outlet } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useFumadocsLoader } from "fumadocs-core/source/client";

import { Frame } from "../../docs/frame/Frame";
import { source } from "../../docs/source";

export const Route = createFileRoute("/docs")({
  component: Layout,
  loader: () => loadTree(),
  staleTime: Infinity,
});

const loadTree = createServerFn({ method: "GET" }).handler(async () => ({
  pageTree: await source.serializePageTree(source.getPageTree()),
}));

function Layout() {
  const { pageTree } = useFumadocsLoader(Route.useLoaderData());
  return (
    <Frame tree={pageTree}>
      <Outlet />
    </Frame>
  );
}
