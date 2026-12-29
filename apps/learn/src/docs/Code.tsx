import { m } from "$paraglide/messages";
import { CheckIcon, ClipboardIcon } from "lucide-react";
import { useRef, useState, type ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** 本文のコード。右上のボタンで、1回で全部をコピーできる */
export function Code({ title, className, children }: ComponentProps<"pre">) {
  const code = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code.current?.textContent ?? "");
    } catch {
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <figure className="not-prose relative my-6 border border-border bg-card">
      {title && (
        <figcaption className="flex min-h-11 items-center border-b border-border ps-4 pe-12 text-caption text-muted-foreground">
          {title}
        </figcaption>
      )}
      <span aria-live="polite" className="absolute end-0 top-0 z-10 bg-card">
        <Button
          aria-label={copied ? m.frame_copied() : m.frame_copy()}
          size="icon"
          variant="ghost"
          onClick={() => void copy()}
        >
          {copied ? <CheckIcon className="size-4" /> : <ClipboardIcon className="size-4" />}
        </Button>
      </span>
      <div
        className="max-h-[38rem] overflow-auto py-3 -outline-offset-2 outline-ring focus-visible:outline-2"
        // 横に長いコードを、キーボードでも動かせるようにする
        tabIndex={0}
      >
        <pre
          className={cn("w-max min-w-full ps-4 text-caption", title ? "pe-4" : "pe-12", className)}
          ref={code}
        >
          {children}
        </pre>
      </div>
    </figure>
  );
}
