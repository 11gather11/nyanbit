import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { ChevronRightIcon } from "lucide-react";

export function Collapsible(props: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

const triggerVariants = cva(
  "group flex min-h-11 cursor-pointer items-center gap-2 text-start outline-ring focus-visible:outline-2",
  {
    variants: {
      look: {
        text: "outline-offset-2 hover:underline",
        /** 目次の章。行の全体を押せる */
        contents: "px-3 text-caption font-semibold -outline-offset-2 hover:bg-accent",
      },
    },
    defaultVariants: { look: "text" },
  },
);

export function CollapsibleTrigger({
  className,
  look,
  children,
  ...props
}: CollapsiblePrimitive.Trigger.Props & VariantProps<typeof triggerVariants>) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={cn(triggerVariants({ look }), className)}
      {...props}
    >
      <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground group-data-panel-open:rotate-90" />
      {children}
    </CollapsiblePrimitive.Trigger>
  );
}

/** ページの中を探したときに、閉じたままでも見つかる */
export function CollapsibleContent(props: CollapsiblePrimitive.Panel.Props) {
  return <CollapsiblePrimitive.Panel data-slot="collapsible-content" hiddenUntilFound {...props} />;
}
