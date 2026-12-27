import { m } from "$paraglide/messages";
import { Popover } from "@base-ui/react/popover";
import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";

import { terms } from "./terms";

export function Term({ id, children }: { id: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const entry = terms.find((term) => term.id === id);
  if (!entry) return children;
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        className="term"
        nativeButton={false}
        render={<span />}
        openOnHover
        delay={200}
        closeDelay={150}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) setOpen(true);
        }}
      >
        {children}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} collisionPadding={12} className="z-50">
          <Popover.Popup
            className="w-72 max-w-[calc(100vw-24px)] rounded-panel border border-border bg-card p-4 text-hint-size leading-relaxed text-foreground shadow-dialog"
            initialFocus={false}
            finalFocus={false}
          >
            <Popover.Title className="mb-1 font-semibold">{entry.term}</Popover.Title>
            <Popover.Description>{entry.description}</Popover.Description>
            <Link
              className="mt-2 inline-block text-primary underline underline-offset-4"
              to="/docs/$"
              params={{ _splat: "glossary" }}
              hash={entry.id}
            >
              {m.docs_term_more()}
            </Link>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function Glossary() {
  return (
    <dl>
      {terms.map(({ id, term, aliases, description }) => (
        <div className="scroll-mt-24 border-b border-border py-4" id={id} key={id}>
          <dt className="font-semibold">
            {term}
            {aliases && (
              <span className="ms-2 text-caption font-normal text-muted-foreground">
                {m.docs_term_aliases({ aliases: aliases.join("、") })}
              </span>
            )}
          </dt>
          <dd className="m-0 mt-1 p-0">{description}</dd>
        </div>
      ))}
    </dl>
  );
}
