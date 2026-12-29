import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 border outline-offset-2 outline-ring focus-visible:outline-2 disabled:cursor-default disabled:opacity-50",
  {
    variants: {
      variant: {
        /** その場面で、次に押してほしいボタン */
        default:
          "border-primary bg-primary font-semibold text-primary-foreground hover:bg-primary/90",
        outline: "border-input bg-background hover:bg-accent",
        ghost: "border-transparent hover:bg-accent",
      },
      size: { default: "min-h-11 px-3", icon: "size-11 shrink-0" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
