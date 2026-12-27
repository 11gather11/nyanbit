import { readFileSync } from "node:fs";

import { cloudflare } from "@cloudflare/vite-plugin";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { zipSync } from "fflate";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig } from "vite-plus";

const manuscripts = new URL("../../docs/curriculum/", import.meta.url);
/** 学ぶ人に渡す練習用のファイル。from の中の files を、folder に入れてまとめる */
const kits = [
  {
    name: "part-1.zip",
    from: "part-1/",
    folder: "Nyanbit-第1部/",
    files: ["見本/持ち物.txt", "練習/相談.txt", "ユイさん役.txt"],
  },
  {
    name: "part-2.zip",
    from: "part-2/nyanbit-memo/",
    folder: "nyanbit-memo/",
    files: ["package.json", "server.js", "index.html", "style.css", "memo.js"],
  },
  {
    name: "chapter-7.zip",
    from: "part-2/nyanbit-bug/",
    folder: "nyanbit-bug/",
    files: [
      "package.json",
      "server.js",
      "index.html",
      "style.css",
      "memo.js",
      "toggle.js",
      "test.js",
    ],
  },
  {
    name: "part-3.zip",
    from: "part-3/nyanbit-return/",
    folder: "nyanbit-return/",
    files: ["package.json", "server.js", "index.html", "style.css", "memo.js", "完成見本/memo.js"],
  },
];

function pack({ from, folder, files }: (typeof kits)[number]) {
  const entries = files.map((file) => [
    folder + file,
    readFileSync(new URL(from + file, manuscripts)),
  ]);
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
              server.middlewares.use("/" + kit.name, (_request, response) => {
                response.setHeader("Content-Type", "application/zip");
                response.end(pack(kit));
              });
            }
          },
          generateBundle() {
            if (this.environment.name !== "client") return;
            for (const kit of kits) {
              this.emitFile({ type: "asset", fileName: kit.name, source: pack(kit) });
            }
          },
        },
      ],
  test: { include: ["src/**/*.test.ts", "worker/**/*.test.ts"] },
});
