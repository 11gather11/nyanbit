import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { Callout } from "fumadocs-ui/components/callout";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import defaultComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";

import { About } from "./About";
import { Desk } from "./desk/Desk";
import { Drill } from "./drill/Drill";
import { Fill } from "./first/Fill";
import { Finder } from "./first/Finder";
import { Fingers } from "./first/Fingers";
import { KeyboardChoice, Keys } from "./first/keyboard";
import { Mac } from "./first/Mac";
import { PressTicket, Reached } from "./first/Press";
import { Screen } from "./first/Screen";
import { Milestone, Origin, Origins } from "./Origin";
import { Ask, Plan } from "./playground/Ask";
import { Playground } from "./playground/Playground";
import { Try } from "./playground/Try";
import { Stages } from "./Stages";
import { Glossary, Term } from "./Term";

function Diagram({ svg, label }: { svg: string; label: string }) {
  return (
    <div
      className="diagram"
      // 狭い画面で横にはみ出す図を、キーボードでも動かせるようにする
      tabIndex={svg.includes('data-kind="erDiagram"') ? 0 : undefined}
      role="img"
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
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
  Ask,
  Callout,
  Desk,
  Diagram,
  Download,
  Drill,
  Fill,
  Finder,
  Fingers,
  Glossary,
  KeyboardChoice,
  Keys,
  Mac,
  Milestone,
  Origin,
  Origins,
  Plan,
  Playground,
  PressTicket,
  Reached,
  Screen,
  Stages,
  Tab,
  Tabs,
  Term,
  Try,
} satisfies MDXComponents;
