import { m } from "$paraglide/messages";
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useLocation,
  useRouter,
} from "@tanstack/react-router";
import { TanstackProvider } from "fumadocs-core/framework/tanstack";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

import { Cat } from "../docs/Cat";
import { useForgetMissing } from "../docs/last";
import { Road } from "../docs/Road";

import stylesheet from "../styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#ffffff" },
      { title: m.route_root_title() },
      {
        name: "description",
        content: m.route_root_description(),
      },
    ],
    links: [
      { rel: "icon", href: "/logo.svg" },
      { rel: "stylesheet", href: stylesheet },
    ],
  }),
  shellComponent: Document,
  component: Site,
  notFoundComponent: Missing,
  errorComponent: () => (
    <main className="mx-auto my-[16vh] grid max-w-[34rem] gap-4 p-6 [&_a]:text-primary [&_a]:underline">
      <h1 className="text-title font-bold">{m.route_error_title()}</h1>
      <p>{m.route_error_body()}</p>
      <a href="/">{m.route_error_link()}</a>
    </main>
  ),
});

function Missing() {
  useForgetMissing(useLocation().pathname);
  return (
    <main className="mx-auto my-[12vh] max-w-[40rem] bg-sign text-white">
      <div className="flex items-end gap-4 p-6">
        <div className="grid grow gap-4">
          <h1 className="text-title font-bold">{m.route_not_found_title()}</h1>
          <Link className="w-fit bg-mark px-5 py-3 font-bold text-mark-foreground" to="/">
            {m.route_not_found_link()}
          </Link>
        </div>
        <span className="size-20 shrink-0">
          <Cat mood="troubled" />
        </span>
      </div>
      <Road className="h-20 stroke-10" lanes={1} rows={3} progress={0.6} />
    </main>
  );
}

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
    <TanstackProvider>
      <ThemeProvider attribute="class" disableTransitionOnChange {...(nonce && { nonce })}>
        <Outlet />
      </ThemeProvider>
    </TanstackProvider>
  );
}
