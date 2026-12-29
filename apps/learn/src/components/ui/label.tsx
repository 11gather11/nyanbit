import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps } from "react";

const labelVariants = cva("cursor-pointer", {
  variants: {
    /** 名前を、欄の横に置くか、上に置くか */
    layout: { beside: "flex min-h-11 items-center gap-2", above: "grid gap-1" },
  },
  defaultVariants: { layout: "beside" },
});

export function Label({
  className,
  layout,
  ...props
}: ComponentProps<"label"> & VariantProps<typeof labelVariants>) {
  return (
    <label data-slot="label" className={cn(labelVariants({ layout }), className)} {...props} />
  );
}
