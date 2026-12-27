import { m } from "$paraglide/messages";
import { createRootRoute, HeadContent, Link, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";

import stylesheet from "../styles/app.css?url";
import docsStylesheet from "../styles/docs.css?url";

export const Route = createRootRoute({
  head: ({ matches }) => ({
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
      {
        rel: "stylesheet",
        href: matches.some((match) => match.fullPath.startsWith("/docs"))
          ? docsStylesheet
          : stylesheet,
      },
    ],
  }),
  shellComponent: Document,
  notFoundComponent: () => (
    <main className="mx-auto my-[16vh] max-w-[34rem] p-6 [&_a]:text-entry-link [&_a]:decoration-auto">
      <h1>{m.route_not_found_title()}</h1>
      <Link to="/">{m.route_not_found_link()}</Link>
    </main>
  ),
  errorComponent: () => (
    <main className="mx-auto my-[16vh] max-w-[34rem] p-6 [&_a]:text-entry-link [&_a]:decoration-auto">
      <h1>{m.route_error_title()}</h1>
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
