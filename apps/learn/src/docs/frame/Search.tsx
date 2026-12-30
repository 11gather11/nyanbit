import { m } from "$paraglide/messages";
import { useRouter } from "fumadocs-core/framework";
import { useFetchSearch, useHighlightQuery } from "fumadocs-core/search/client";
import { SearchIcon, XIcon } from "lucide-react";
import { useEffect, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Command, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";

import { found } from "./found";

/** 検索の窓。開くボタンは、狭い画面と広い画面で別の場所に置くので、open を受け取る */
export function Search({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      if (event.key !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [setOpen]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent title={m.search_title()}>
        <Finder close={() => setOpen(false)} />
        {/* Command の中に置くと、閉じるつもりの Enter で、選ばれている結果へ移ってしまう */}
        <div className="absolute end-1 top-1">
          <DialogClose
            render={<Button aria-label={m.search_close()} size="icon" variant="ghost" />}
          >
            <XIcon className="size-5" />
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Finder({ close }: { close: () => void }) {
  const { push } = useRouter();
  const { search, onSearchChange, data, error, isLoading } = useFetchSearch();
  const results = found(data?.items ?? []);
  const notice = () => {
    // 前の結果が出ている間は、1文字ごとに文が出たり消えたりしないようにする
    if (isLoading) return results.length === 0 && m.search_waiting();
    if (error) return m.search_failed();
    return data && results.length === 0 && m.search_none();
  };
  return (
    <Command label={m.search_input()} shouldFilter={false}>
      <CommandInput placeholder={m.search_input()} value={search} onValueChange={onSearchChange} />
      <CommandList label={m.search_title()}>
        {results.map(({ id, url, page, text }) => (
          <CommandItem
            key={id}
            value={id}
            onSelect={() => {
              close();
              void push(url);
            }}
          >
            <Match key={text} page={page} query={data?.query ?? ""}>
              {text}
            </Match>
          </CommandItem>
        ))}
      </CommandList>
      <p className="px-4 not-empty:py-4" role="status">
        {notice()}
      </p>
    </Command>
  );
}

function Match({ page, query, children }: { page: boolean; query: string; children: ReactNode }) {
  return (
    <span
      className={page ? "font-semibold" : "ms-4 line-clamp-2 text-caption text-muted-foreground"}
      ref={useHighlightQuery(query)}
    >
      {children}
    </span>
  );
}

export function SearchButton({ open }: { open: () => void }) {
  return (
    <>
      <span className="md:hidden">
        <Button aria-label={m.search_open()} size="icon" variant="ghost" onClick={open}>
          <SearchIcon className="size-5" />
        </Button>
      </span>
      <span className="hidden md:grid">
        <Button
          aria-keyshortcuts="Meta+K"

          variant="outline"
          onClick={open}
        >
          <SearchIcon className="size-4" />
          <span className="grow text-start text-muted-foreground">{m.search_open()}</span>
          <kbd className="text-caption text-muted-foreground">⌘ K</kbd>
        </Button>
      </span>
    </>
  );
}
