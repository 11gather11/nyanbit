import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { Callout } from "fumadocs-ui/components/callout";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import defaultComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";

import { Cat } from "./Cat";
import { Playground } from "./playground/Playground";
import { Glossary, Term } from "./Term";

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

/** コツや注意は、猫からのひとこととして出す */
function CatSays(props: ComponentProps<typeof Callout>) {
  return <Callout icon={<Cat mood={props.type === "warn" ? "troubled" : "calm"} />} {...props} />;
}

export const components = {
  ...defaultComponents,
  Accordion,
  Accordions,
  Callout: CatSays,
  Diagram,
  Glossary,
  Playground,
  Tab,
  Tabs,
  Term,
} satisfies MDXComponents;
