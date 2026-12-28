import { createCsrfMiddleware, createMiddleware, createStart } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";

const csrf = createCsrfMiddleware({
  filter: ({ handlerType, request }) => handlerType === "serverFn" || request.method === "POST",
});

const headers = createMiddleware().server(({ request, next }) => {
  const revision = import.meta.env.VITE_BUILD_REVISION;
  if (revision) setResponseHeader("X-Tsukurimichi-Revision", revision);
  setResponseHeader("X-Content-Type-Options", "nosniff");
  setResponseHeader("Referrer-Policy", "no-referrer");
  setResponseHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  setResponseHeader("Cache-Control", "no-store");
  if (new URL(request.url).hostname !== "tsukurimichi.11gather11.workers.dev") {
    setResponseHeader("X-Robots-Tag", "noindex, nofollow");
  }
  return next();
});

export const startInstance = createStart(() => ({ requestMiddleware: [headers, csrf] }));
