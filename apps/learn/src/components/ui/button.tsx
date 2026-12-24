import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const filled =
  "justify-center gap-button-icon text-center leading-button font-bold no-underline phone:min-h-[3.16rem] squeezed:tracking-normal";
const outlined =
  "border border-secondary-border bg-secondary text-secondary-foreground shadow-secondary";
const textual =
  "justify-center gap-link-icon font-semibold text-primary hover:text-primary-strong hover:underline";

const variants = cva("flex items-center", {
  variants: {
    variant: {
      default: [
        filled,
        "min-h-[3.52rem] rounded-control bg-primary px-primary-x py-primary-y text-button tracking-primary text-primary-foreground shadow-primary last:mt-[0.15rem]",
        "hover:not-disabled:bg-primary-strong hover:not-disabled:-translate-y-px motion-safe:active:enabled:translate-y-[2px] motion-reduce:enabled:hover:translate-none",
      ],
      secondary: [
        filled,
        outlined,
        "min-h-[3.22rem] rounded-control px-secondary-x py-secondary-y phone:text-button-secondary",
        "enabled:hover:border-primary enabled:hover:bg-secondary-hover aria-pressed:border-primary aria-pressed:bg-secondary-pressed aria-pressed:shadow-pressed",
      ],
      mini: [
        outlined,
        "mx-auto min-w-[44px] justify-center px-mini-x py-mini-y text-center leading-button font-bold hover:border-primary hover:bg-secondary-hover",
      ],
      text: [textual, "text-button-text underline underline-offset-text"],
      inline: [textual, "inline-flex underline underline-offset-text"],
      back: [
        textual,
        "min-h-[44px] px-back-x text-button-text no-underline underline-offset-text decoration-auto",
      ],
      close:
        "min-w-[44px] justify-center self-start rounded-full bg-close hover:bg-secondary-hover",
    },
    align: {
      center: "",
      start: "justify-start text-left",
      between: "justify-between gap-paired [&_b]:text-paired [&_b]:text-muted-foreground",
    },
  },
  defaultVariants: { variant: "default", align: "center" },
});

type Look = VariantProps<typeof variants>;

/** ボタンと同じ見た目のリンクに使う */
export const buttonVariants = (look: Look = {}) => cn(variants(look));

export function Button({
  className,
  variant = "default",
  align,
  ...props
}: ButtonPrimitive.Props & Look) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      className={cn(variants({ variant, align }), className)}
      {...props}
    />
  );
}
