import { m } from "$paraglide/messages";
import { Link } from "fumadocs-core/link";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps, ReactNode } from "react";

import { About } from "./About";
import { Code } from "./Code";
import { Desk } from "./desk/Desk";
import { Drill } from "./drill/Drill";
import { Fill } from "./first/Fill";
import { Finder } from "./first/Finder";
import { Fingers } from "./first/Fingers";
import { KeyboardChoice, Keys } from "./first/keyboard";
import { Mac } from "./first/Mac";
import { PressTicket, Reached } from "./first/Press";
import { Screen } from "./first/Screen";
import { Accordion, Accordions, Callout } from "./notes";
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

/** 狭い画面では、表だけを横に動かして読む */
function Table(props: ComponentProps<"table">) {
  return (
    <div className="my-6 overflow-x-auto" role="group" aria-label={m.frame_table()} tabIndex={0}>
      <table {...props} />
    </div>
  );
}

/** 確かめることの一覧に付く四角。押せない物なので、入力欄にせず印だけを見せる */
function Box() {
  return <span aria-hidden="true">{m.desk_goal_no()}</span>;
}

export const components = {
  a: Link,
  input: Box,
  pre: Code,
  table: Table,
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
  Term,
  Try,
} satisfies MDXComponents;
