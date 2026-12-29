import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

export function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

export function DialogTrigger(props: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

export function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

const dialogVariants = cva(
  "fixed z-50 flex flex-col bg-popover text-popover-foreground shadow-dialog",
  {
    variants: {
      /** 画面の上のほうに出す窓か、右の端から出す板か */
      side: {
        top: "top-[8vh] left-1/2 max-h-[80vh] w-[calc(100vw-24px)] max-w-[40rem] -translate-x-1/2 border border-border",
        right: "inset-y-0 end-0 w-[20rem] max-w-[88vw] border-s border-border",
      },
    },
    defaultVariants: { side: "top" },
  },
);

/** title は画面に出さず、読み上げでだけ伝える */
export function DialogContent({
  className,
  side,
  title,
  children,
  ...props
}: DialogPrimitive.Popup.Props & VariantProps<typeof dialogVariants> & { title: string }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        data-slot="dialog-overlay"
        className="fixed inset-0 z-50 bg-backdrop"
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(dialogVariants({ side }), className)}
        {...props}
      >
        <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}
