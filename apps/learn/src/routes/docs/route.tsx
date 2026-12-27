import { createFileRoute, Outlet, useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { RootProvider } from "fumadocs-ui/provider/tanstack";

import { source } from "../../docs/source";
import { translations } from "../../docs/translations";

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
  const nonce = useRouter().options.ssr?.nonce;
  return (
    <RootProvider
      i18n={{ locale: "ja", translations }}
      theme={{ hotKey: false, ...(nonce && { nonce }) }}
    >
      <DocsLayout
        tree={pageTree}
        nav={{
          title: (
            <>
              <img src="/cat.svg" alt="" width="28" height="28" />
              Nyanbit
            </>
          ),
          url: "/docs",
        }}
      >
        <Outlet />
      </DocsLayout>
    </RootProvider>
  );
}
