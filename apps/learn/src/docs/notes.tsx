import { InfoIcon, TriangleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
  Accordion as AccordionList,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

/** 本文に書く、折りたたんだ答えの並び */
export function Accordions({ children }: { children: ReactNode }) {
  return <AccordionList>{children}</AccordionList>;
}

export function Accordion({ title, children }: { title: string; children: ReactNode }) {
  return (
    <AccordionItem value={title}>
      <AccordionTrigger>{title}</AccordionTrigger>
      <AccordionContent>{children}</AccordionContent>
    </AccordionItem>
  );
}

/** 本文に書く注意書き */
export function Callout({
  title,
  type,
  children,
}: {
  title: string;
  type?: "warn";
  children: ReactNode;
}) {
  const Icon = type ? TriangleAlertIcon : InfoIcon;
  return (
    <Alert variant={type ? "warning" : "default"}>
      <Icon aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}
