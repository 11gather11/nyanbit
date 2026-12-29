import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";

export function Input({ className, ...props }: InputPrimitive.Props) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(
        "min-h-11 w-full min-w-0 border border-input bg-background px-3 outline-offset-2 outline-ring placeholder:text-muted-foreground focus-visible:outline-2 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
