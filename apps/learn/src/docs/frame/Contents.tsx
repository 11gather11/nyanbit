import { Link } from "@tanstack/react-router";
import { usePathname } from "fumadocs-core/framework";
import type { Folder, Item, Node } from "fumadocs-core/page-tree";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const pagesIn = ({ index, children }: Folder): Node[] =>
  index && !children.some((node) => node.type === "page" && node.url === index.url)
    ? [index, ...children]
    : children;

const holds = (node: Node, url: string): boolean =>
  node.type === "folder"
    ? pagesIn(node).some((child) => holds(child, url))
    : node.type === "page" && node.url === url;

/** 目次。今いるページの章だけを開いておく */
export function Contents({ nodes }: { nodes: Node[] }) {
  const here = usePathname();
  return (
    <ul className="grid gap-0.5">
      {nodes.map((node, index) => {
        if (node.type === "page") return <Page here={here} key={node.url} page={node} />;
        if (node.type === "separator") {
          return (
            <li className="mt-5 mb-1 px-3 text-caption font-semibold" key={node.$id ?? index}>
              {node.name}
            </li>
          );
        }
        const inside = holds(node, here);
        return (
          <li key={`${node.$id ?? index}${String(inside)}`}>
            <Collapsible defaultOpen={inside}>
              <CollapsibleTrigger className="w-full" look="contents">
                {node.name}
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="ms-5 border-s border-border ps-1">
                  <Contents nodes={pagesIn(node)} />
                </div>
              </CollapsibleContent>
            </Collapsible>
          </li>
        );
      })}
    </ul>
  );
}

const show = (link: HTMLAnchorElement | null) => link?.scrollIntoView({ block: "nearest" });

function Page({ page, here }: { page: Item; here: string }) {
  return (
    <li>
      <Link
        // 付けないと、章の最初のページにも、いつも「今いる」印が付く
        activeOptions={{ exact: true }}
        className="block px-3 py-2 text-caption -outline-offset-2 outline-ring hover:bg-accent focus-visible:outline-2 aria-[current=page]:bg-sign aria-[current=page]:font-semibold aria-[current=page]:text-white"
        to="/docs/$"
        params={{ _splat: page.url.replace(/^\/docs\/?/, "") }}
        ref={page.url === here ? show : undefined}
      >
        {page.name}
      </Link>
    </li>
  );
}
