import { m } from "$paraglide/messages";
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import { RootProvider } from "fumadocs-ui/provider/tanstack";
import type { ReactNode } from "react";

import { translations } from "../docs/translations";

import stylesheet from "../styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#f8f7f0" },
      { title: m.route_root_title() },
      {
        name: "description",
        content: m.route_root_description(),
      },
    ],
    links: [
      { rel: "icon", href: "/cat.svg" },
      { rel: "stylesheet", href: stylesheet },
    ],
  }),
  shellComponent: Document,
  component: Site,
  notFoundComponent: () => (
    <main className="mx-auto my-[16vh] grid max-w-[34rem] gap-4 p-6 [&_a]:text-primary [&_a]:underline">
      <h1 className="text-title font-bold">{m.route_not_found_title()}</h1>
      <Link to="/">{m.route_not_found_link()}</Link>
    </main>
  ),
  errorComponent: () => (
    <main className="mx-auto my-[16vh] grid max-w-[34rem] gap-4 p-6 [&_a]:text-primary [&_a]:underline">
      <h1 className="text-title font-bold">{m.route_error_title()}</h1>
      <p>{m.route_error_body()}</p>
      <a href="/">{m.route_error_link()}</a>
    </main>
  ),
});

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <noscript>{m.route_noscript()}</noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Site() {
  const nonce = useRouter().options.ssr?.nonce;
  return (
    <RootProvider
      i18n={{ locale: "ja", translations }}
      theme={{ hotKey: false, ...(nonce && { nonce }) }}
    >
      <Outlet />
    </RootProvider>
  );
}
