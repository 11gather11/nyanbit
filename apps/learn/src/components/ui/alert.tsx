import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps } from "react";

const alertVariants = cva(
  "my-6 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border border-s-4 border-border bg-card p-4 *:[svg]:row-span-2 *:[svg]:mt-1 *:[svg]:size-5",
  {
    variants: {
      variant: {
        default: "border-s-primary *:[svg]:text-primary",
        warning: "border-s-mark *:[svg]:text-warning",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

/** 本文に初めからある注意書き。出てきたことを知らせる物ではないので、role は note にする */
export function Alert({
  className,
  variant,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="note"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

export function AlertTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-2 font-semibold", className)}
      {...props}
    />
  );
}

export function AlertDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("col-start-2 min-w-0 [&>:first-child]:mt-0 [&>:last-child]:mb-0", className)}
      {...props}
    />
  );
}
