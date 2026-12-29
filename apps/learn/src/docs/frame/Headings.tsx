import { m } from "$paraglide/messages";
import { AnchorProvider, useActiveAnchor, type TableOfContents } from "fumadocs-core/toc";

import { cn } from "@/lib/utils";

/** このページの見出し。今読んでいる所に印を付ける */
export function Headings({ toc }: { toc: TableOfContents }) {
  return (
    <AnchorProvider single toc={toc}>
      <List toc={toc} />
    </AnchorProvider>
  );
}

function List({ toc }: { toc: TableOfContents }) {
  const now = useActiveAnchor();
  return (
    <nav aria-label={m.frame_here()}>
      <ul className="border-s border-border">
        {toc.map(({ title, url, depth }) => (
          <li key={url}>
            <a
              className={cn(
                "-ms-px block border-s-2 border-transparent py-1.5 text-caption text-muted-foreground hover:text-foreground",
                depth > 2 ? "ps-7" : "ps-4",
                url === `#${now}` && "border-primary font-semibold text-foreground",
              )}
              href={url}
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
