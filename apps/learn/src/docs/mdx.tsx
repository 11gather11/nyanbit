import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { Callout } from "fumadocs-ui/components/callout";
import { File, Files, Folder } from "fumadocs-ui/components/files";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import defaultComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps, ReactNode } from "react";

import { Illustration } from "../Illustration";
import { Cat } from "./Cat";
import { Chapters } from "./ChapterList";
import { Playground } from "./playground/Playground";
import { Glossary, Term } from "./Term";
import { TryAI } from "./TryAI";
import { TryCondition } from "./TryCondition";
import { TryDesk } from "./TryDesk";
import { TryFiles } from "./TryFiles";
import { TryHistory } from "./TryHistory";
import { TryUmbrella } from "./TryUmbrella";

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

/** 練習用のファイル。普通のリンクにすると、教材のページとして開こうとしてしまう */
function Download({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} download>
      {children}
    </a>
  );
}

export const components = {
  ...defaultComponents,
  Accordion,
  Accordions,
  Callout: CatSays,
  Chapters,
  Diagram,
  Download,
  File,
  Files,
  Folder,
  Glossary,
  Illustration,
  Playground,
  Tab,
  Tabs,
  Term,
  TryAI,
  TryCondition,
  TryDesk,
  TryFiles,
  TryHistory,
  TryUmbrella,
} satisfies MDXComponents;
