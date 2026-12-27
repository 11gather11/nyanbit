import { cloudflare } from "@cloudflare/vite-plugin";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig } from "vite-plus";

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
      ],
  test: { include: ["src/**/*.test.ts"] },
});
