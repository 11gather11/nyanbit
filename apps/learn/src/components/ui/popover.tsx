import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "cn";

export function Popover(props: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

/** 本文の言葉に付ける。見た目は docs-parts.css の term */
export function PopoverTrigger(props: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" className="term" {...props} />;
}

export function PopoverContent({ className, ...props }: PopoverPrimitive.Popup.Props) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner sideOffset={6} collisionPadding={12} className="z-50">
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            "w-72 max-w-[calc(100vw-24px)] border border-border bg-popover p-4 text-hint-size leading-relaxed text-popover-foreground shadow-dialog",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("mb-1 font-semibold", className)}
      {...props}
    />
  );
}

export function PopoverDescription(props: PopoverPrimitive.Description.Props) {
  return <PopoverPrimitive.Description data-slot="popover-description" {...props} />;
}
