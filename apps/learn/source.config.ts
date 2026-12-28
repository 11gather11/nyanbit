import { remarkMdxMermaid } from "fumadocs-core/mdx-plugins";
import { defineConfig } from "fumadocs-mdx/config";

import { remarkDiagrams } from "./src/docs/remark-diagrams";
import { remarkOrigins } from "./src/docs/remark-origins";
import { remarkTerms } from "./src/docs/remark-terms";

export default defineConfig({
  mdxOptions: {
    remarkPlugins: (defaults) => [
      ...defaults,
      remarkMdxMermaid,
      remarkDiagrams,
      remarkOrigins,
      remarkTerms,
    ],
  },
});
