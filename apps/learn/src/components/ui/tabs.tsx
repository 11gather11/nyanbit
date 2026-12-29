import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cn } from "cn";

export function Tabs(props: TabsPrimitive.Root.Props) {
  return <TabsPrimitive.Root data-slot="tabs" {...props} />;
}

export function TabsList({ className, ...props }: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn("flex flex-wrap border border-b-0 border-input bg-muted", className)}
      {...props}
    />
  );
}

/** VS Code と同じように、開いているファイルを白い札で見せる */
export function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "min-h-11 cursor-pointer border-e border-t-3 border-e-input border-t-transparent px-3 -outline-offset-2 outline-ring hover:bg-accent focus-visible:outline-2 disabled:cursor-default disabled:opacity-50 data-active:border-t-primary data-active:bg-background data-active:font-semibold",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("outline-offset-2 outline-ring focus-visible:outline-2", className)}
      {...props}
    />
  );
}
