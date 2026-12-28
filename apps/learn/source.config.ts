import { remarkMdxMermaid } from "fumadocs-core/mdx-plugins";
import { defineConfig } from "fumadocs-mdx/config";

import { highlighting } from "./src/docs/highlight";
import { remarkDiagrams } from "./src/docs/remark-diagrams";
import { remarkOrigins } from "./src/docs/remark-origins";
import { remarkTerms } from "./src/docs/remark-terms";

export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: highlighting,
    remarkPlugins: (defaults) => [
      ...defaults,
      remarkMdxMermaid,
      remarkDiagrams,
      remarkOrigins,
      remarkTerms,
    ],
  },
});
