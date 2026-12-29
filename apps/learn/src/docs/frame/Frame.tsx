import { m } from "$paraglide/messages";
import { Link } from "@tanstack/react-router";
import { usePathname } from "fumadocs-core/framework";
import type { Root } from "fumadocs-core/page-tree";
import { MenuIcon, MoonIcon, SunIcon, XIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";

import { Contents } from "./Contents";
import { Search, SearchButton } from "./Search";
import { Tree } from "./tree";

/** 教材ページの枠。広い画面では左に目次を置き、狭い画面では上のボタンから開く */
export function Frame({ tree, children }: { tree: Root; children: ReactNode }) {
  const [searching, setSearching] = useState(false);
  const find = () => setSearching(true);
  return (
    <Tree value={tree}>
      <a
        className="sr-only z-50 bg-background p-3 focus:not-sr-only focus:fixed focus:start-2 focus:top-2"
        href="#main"
      >
        {m.frame_skip()}
      </a>
      <div className="mx-auto max-w-[100rem] md:grid md:grid-cols-[17rem_minmax(0,1fr)]">
        <header className="sticky top-0 z-20 flex h-14 items-center border-b border-border bg-background ps-4 pe-1 md:hidden">
          <Home />
          <SearchButton open={find} />
          <Menu tree={tree} />
        </header>
        <div className="sticky top-0 hidden h-dvh flex-col border-e border-border md:flex">
          <header className="grid gap-3 p-4">
            <Home />
            <SearchButton open={find} />
          </header>
          <Scroll tree={tree} />
        </div>
        {children}
      </div>
      <Search open={searching} setOpen={setSearching} />
    </Tree>
  );
}

function Home() {
  return (
    <Link className="flex grow items-center gap-2 font-semibold" to="/">
      <img src="/logo.svg" alt="" width="28" height="28" />
      {m.site_name()}
    </Link>
  );
}

function Scroll({ tree }: { tree: Root }) {
  return (
    <>
      <nav aria-label={m.frame_contents()} className="min-h-0 grow overflow-y-auto px-2 pb-6">
        <Contents nodes={tree.children} />
      </nav>
      <div className="flex justify-end border-t border-border p-1">
        <Brightness />
      </div>
    </>
  );
}

function Menu({ tree }: { tree: Root }) {
  // 別のページへ移ったら閉じ、戻ってきたときにも開かない
  return (
    <Dialog key={usePathname()}>
      <DialogTrigger
        render={<Button aria-label={m.frame_contents_open()} size="icon" variant="ghost" />}
      >
        <MenuIcon className="size-5" />
      </DialogTrigger>
      <DialogContent side="right" title={m.frame_contents()}>
        <div className="flex justify-end p-1">
          <DialogClose
            render={<Button aria-label={m.frame_contents_close()} size="icon" variant="ghost" />}
          >
            <XIcon className="size-5" />
          </DialogClose>
        </div>
        <Scroll tree={tree} />
      </DialogContent>
    </Dialog>
  );
}

function Brightness() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      size="icon"
      variant="ghost"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <span className="sr-only">{m.frame_brightness()}</span>
      <span className="sr-only dark:hidden">{m.frame_bright()}</span>
      <span className="sr-only not-dark:hidden">{m.frame_dark()}</span>
      <SunIcon className="size-5 dark:hidden" />
      <MoonIcon className="hidden size-5 dark:block" />
    </Button>
  );
}
