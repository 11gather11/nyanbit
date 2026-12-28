import { createRouter } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";

import { routeTree } from "./.tanstack/routeTree.gen";

const pagePolicy = createIsomorphicFn().server(() => {
  if (import.meta.env.DEV) return undefined;
  const nonce = crypto.randomUUID();
  setResponseHeader(
    "Content-Security-Policy",
    [
      "default-src 'none'",
      "script-src 'self' 'nonce-" + nonce + "'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "connect-src 'self'",
      "frame-src 'self'",
      "base-uri 'none'",
      "form-action 'none'",
      "frame-ancestors 'none'",
    ].join("; "),
  );
  return nonce;
});

export function getRouter() {
  const nonce = pagePolicy();
  let opened = false;
  return createRouter({
    routeTree,
    // 開いた直後にも動かすと、準備を待たずに読み進めた人が先頭へ戻される
    scrollRestoration: () => {
      const moved = opened;
      opened = true;
      return moved;
    },
    ...(nonce ? { ssr: { nonce } } : {}),
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
