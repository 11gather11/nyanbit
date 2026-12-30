import { cloudflare } from "@cloudflare/vite-plugin";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { zipSync } from "fflate";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig } from "vite-plus";

import { breakApp } from "../../scripts/broken-app.ts";
import { assemble, kit, starter, type Files } from "../../scripts/lesson-app.ts";

/** 段階の終わりで受け取れる、本文どおりに組み立てたアプリ */
const finished = ["screen", "server", "team", "release"];

function kits(): { name: string; files: Files }[] {
  const steps = [...assemble()];
  const endOf = (stage: string) => {
    const last = steps.findLast(([page]) => page.startsWith(`${stage}/`));
    if (!last) throw new Error(`${stage} のページがありません`);
    return last[1];
  };
  return [
    { name: "uketsuke-start", files: starter() },
    ...finished.map((stage) => ({ name: `uketsuke-${stage}`, files: endOf(stage) })),
    { name: "uketsuke-broken", files: breakApp(endOf("release")) },
    { name: "sql-drills", files: kit("sql") },
    { name: "api-drills", files: kit("api") },
    { name: "react-drills", files: kit("react") },
  ];
}

function pack({ name, files }: { name: string; files: Files }) {
  const entries = [...files].map(([path, text]) => [`${name}/${path}`, Buffer.from(text)]);
  return zipSync(Object.fromEntries(entries), { mtime: new Date(2026, 0, 1) });
}

const paraglide = paraglideVitePlugin({
  project: "./project.inlang",
  outdir: "./.paraglide",
  emitTsDeclarations: true,
});

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: process.env.VITEST
    ? [paraglide]
    : [
        paraglide,
        fumadocsMdx(),
        cloudflare({ viteEnvironment: { name: "ssr" }, remoteBindings: false }),
        tanstackStart({
          router: { generatedRouteTree: "./.tanstack/routeTree.gen.ts", routeTreeFileHeader: [] },
          pages: [{ path: "/search-index.json" }],
          prerender: { enabled: true, autoStaticPathsDiscovery: false, crawlLinks: false },
        }),
        react({ compiler: true }),
        tailwindcss(),
        {
          name: "lesson-kits",
          configureServer(server) {
            server.middlewares.use((request, response, next) => {
              const asked = kits().find(({ name }) => request.url === `/${name}.zip`);
              if (asked) {
                response.setHeader("Content-Type", "application/zip");
                response.end(pack(asked));
              } else next();
            });
          },
          generateBundle() {
            if (this.environment.name !== "client") return;
            for (const folder of kits()) {
              this.emitFile({
                type: "asset",
                fileName: `${folder.name}.zip`,
                source: pack(folder),
              });
            }
          },
        },
      ],
  test: { include: ["src/**/*.test.ts"] },
});
