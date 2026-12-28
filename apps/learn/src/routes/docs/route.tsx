import { m } from "$paraglide/messages";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/docs";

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
    <DocsLayout
      tree={pageTree}
      nav={{
        title: (
          <>
            <img src="/logo.svg" alt="" width="28" height="28" />
            {m.site_name()}
          </>
        ),
        url: "/",
      }}
    >
      <Outlet />
    </DocsLayout>
  );
}
