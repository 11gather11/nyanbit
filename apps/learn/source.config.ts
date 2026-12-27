import { remarkMdxMermaid } from "fumadocs-core/mdx-plugins";
import { defineConfig } from "fumadocs-mdx/config";

import { remarkChapters } from "./src/docs/remark-chapters";
import { remarkDiagrams } from "./src/docs/remark-diagrams";
import { remarkTerms } from "./src/docs/remark-terms";

export default defineConfig({
  mdxOptions: {
    remarkPlugins: (defaults) => [
      remarkChapters,
      ...defaults,
      remarkMdxMermaid,
      remarkDiagrams,
      remarkTerms,
    ],
  },
});
