import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { Callout } from "fumadocs-ui/components/callout";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import defaultComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps, ReactNode } from "react";

import { About } from "./About";
import { Cat } from "./Cat";
import { Desk } from "./desk/Desk";
import { Drill } from "./drill/Drill";
import { Playground } from "./playground/Playground";
import { Stages } from "./Stages";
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

/** 配るファイル。普通のリンクにすると、教材のページとして開こうとしてしまう */
function Download({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} download>
      {children}
    </a>
  );
}

export const components = {
  ...defaultComponents,
  About,
  Accordion,
  Accordions,
  Callout: CatSays,
  Desk,
  Diagram,
  Download,
  Drill,
  Glossary,
  Playground,
  Stages,
  Tab,
  Tabs,
  Term,
} satisfies MDXComponents;
