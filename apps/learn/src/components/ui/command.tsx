import { Command as CommandPrimitive } from "cmdk";
import { cn } from "cn";
import { SearchIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export function Command({ className, ...props }: ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn("flex min-h-0 flex-col", className)}
      {...props}
    />
  );
}

/** children は、欄の右の端に置くボタン */
export function CommandInput({
  className,
  children,
  ...props
}: ComponentProps<typeof CommandPrimitive.Input> & { children?: ReactNode }) {
  return (
    <div
      data-slot="command-input-wrapper"
      className="flex items-center gap-3 border-b border-border ps-4 pe-1"
    >
      <SearchIcon className="size-5 shrink-0 text-muted-foreground" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "min-h-13 min-w-0 grow bg-transparent outline-none placeholder:text-muted-foreground",
          className,
        )}
        {...props}
      />
      {children}
    </div>
  );
}

export function CommandList({ className, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn("min-h-0 overflow-y-auto empty:hidden", className)}
      {...props}
    />
  );
}

export function CommandItem({ className, ...props }: ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "cursor-pointer border-s-4 border-transparent px-4 py-2 data-[selected=true]:border-primary data-[selected=true]:bg-accent",
        className,
      )}
      {...props}
    />
  );
}
