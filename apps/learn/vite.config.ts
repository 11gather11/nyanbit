import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { zipSync } from "fflate";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig } from "vite-plus";

/** 学ぶ人に渡すフォルダ。名前がそのまま、展開したときのフォルダの名前になる */
const kits = [
  { name: "nyanbit-files", from: "files" },
  { name: "nyanbit-memo", from: "memo" },
  { name: "nyanbit-bug", from: "bug" },
  { name: "nyanbit-return", from: "return" },
];

function pack({ name, from }: (typeof kits)[number]) {
  const root = new URL(`../../kits/${from}/`, import.meta.url);
  const files = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(fileURLToPath(root), join(entry.parentPath, entry.name)));
  const entries = files.map((file) => [`${name}/${file}`, readFileSync(new URL(file, root))]);
  // コピーを入れる空のフォルダ
  if (from === "files") entries.push([`${name}/練習/`, Buffer.alloc(0)]);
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
          name: "practice-kits",
          configureServer(server) {
            for (const kit of kits) {
              server.middlewares.use(`/${kit.name}.zip`, (_request, response) => {
                response.setHeader("Content-Type", "application/zip");
                response.end(pack(kit));
              });
            }
          },
          generateBundle() {
            if (this.environment.name !== "client") return;
            for (const kit of kits) {
              this.emitFile({ type: "asset", fileName: `${kit.name}.zip`, source: pack(kit) });
            }
          },
        },
      ],
  test: { include: ["src/**/*.test.ts", "worker/**/*.test.ts"] },
});
