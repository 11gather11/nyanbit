import { cloudflare } from "@cloudflare/vite-plugin";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { zipSync } from "fflate";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig } from "vite-plus";

import { assemble, starter, type Files } from "../../scripts/lesson-app.ts";

/** 段階の終わりで受け取れる、本文どおりに組み立てたアプリ */
const finished = ["screen", "server", "team", "release"];

function kits(): { name: string; files: Files }[] {
  const steps = assemble();
  return [
    { name: "uketsuke-start", files: starter() },
    ...finished.map((stage) => {
      const last = [...steps].findLast(([page]) => page.startsWith(`${stage}/`));
      if (!last) throw new Error(`${stage} のページがありません`);
      return { name: `uketsuke-${stage}`, files: last[1] };
    }),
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
        }),
        react({ compiler: true }),
        tailwindcss(),
        {
          name: "lesson-kits",
          configureServer(server) {
            server.middlewares.use((request, response, next) => {
              const kit = kits().find(({ name }) => request.url === `/${name}.zip`);
              if (kit) {
                response.setHeader("Content-Type", "application/zip");
                response.end(pack(kit));
              } else next();
            });
          },
          generateBundle() {
            if (this.environment.name !== "client") return;
            for (const kit of kits()) {
              this.emitFile({ type: "asset", fileName: `${kit.name}.zip`, source: pack(kit) });
            }
          },
        },
      ],
  test: { include: ["src/**/*.test.ts"] },
});
