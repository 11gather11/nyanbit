import { File, Files, Folder } from "fumadocs-ui/components/files";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import defaultComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";

import { Glossary, Term } from "./Term";
import { TryCondition } from "./TryCondition";
import { TryDesk } from "./TryDesk";
import { TryFiles } from "./TryFiles";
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

/** 練習用のファイル。普通のリンクにすると、教材のページとして開こうとしてしまう */
function Download({
  href,
  saveAs,
  children,
}: {
  href: string;
  saveAs: string;
  children: ReactNode;
}) {
  return (
    <a href={href} download={saveAs}>
      {children}
    </a>
  );
}

export const components = {
  ...defaultComponents,
  Diagram,
  Download,
  File,
  Files,
  Folder,
  Glossary,
  Tab,
  Tabs,
  Term,
  TryCondition,
  TryDesk,
  TryFiles,
  TryUmbrella,
} satisfies MDXComponents;
