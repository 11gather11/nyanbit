import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const variants = cva("scroll-m-4 rounded-panel px-4 py-callout-y text-callout", {
  variants: {
    variant: {
      default: "bg-notice",
      success: "bg-success text-success-foreground",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Callout({
  className,
  variant,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof variants>) {
  return <div data-slot="callout" className={cn(variants({ variant }), className)} {...props} />;
}

export function CalloutRow({ children }: Pick<ComponentProps<"div">, "children">) {
  return (
    <div className="mt-2 flex justify-between border-t-1 border-success-border pt-callout-row">
      {children}
    </div>
  );
}
