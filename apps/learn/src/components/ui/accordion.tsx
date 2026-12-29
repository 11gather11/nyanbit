import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { cn } from "cn";
import { ChevronRightIcon } from "lucide-react";

export function Accordion({ className, ...props }: AccordionPrimitive.Root.Props) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn("my-6 divide-y divide-border border border-border bg-card", className)}
      {...props}
    />
  );
}

export function AccordionItem(props: AccordionPrimitive.Item.Props) {
  return <AccordionPrimitive.Item data-slot="accordion-item" {...props} />;
}

/** 本文の途中の答え合わせに使うので、ページの見出しや目印には数えない */
export function AccordionTrigger({
  className,
  children,
  ...props
}: AccordionPrimitive.Trigger.Props) {
  return (
    <AccordionPrimitive.Header className="not-prose flex" render={<div />}>
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group flex min-h-11 flex-1 cursor-pointer items-center gap-2 px-3 py-2 text-start font-semibold -outline-offset-2 outline-ring hover:bg-accent focus-visible:outline-2",
          className,
        )}
        {...props}
      >
        <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground group-data-panel-open:rotate-90" />
        {children}
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

/** ページの中を探したときに、閉じたままでも見つかる */
export function AccordionContent({
  className,
  children,
  ...props
}: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      role="group"
      hiddenUntilFound
      {...props}
    >
      <div className={cn("px-4 pb-4 [&>:first-child]:mt-1 [&>:last-child]:mb-0", className)}>
        {children}
      </div>
    </AccordionPrimitive.Panel>
  );
}
