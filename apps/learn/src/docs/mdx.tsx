import defaultComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";

import { Glossary, Term } from "./Term";
import { TryCondition } from "./TryCondition";

function Diagram({ svg, label }: { svg: string; label: string }) {
  return (
    <div
      className="diagram"
      role="img"
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export const components = {
  ...defaultComponents,
  Diagram,
  Glossary,
  Term,
  TryCondition,
} satisfies MDXComponents;
