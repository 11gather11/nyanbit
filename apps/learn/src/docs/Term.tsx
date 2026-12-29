import { m } from "$paraglide/messages";
import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

import { terms } from "./terms";

export function Term({ id, children }: { id: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const entry = terms.find((term) => term.id === id);
  if (!entry) return children;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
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
      </PopoverTrigger>
      <PopoverContent initialFocus={false} finalFocus={false}>
        <PopoverTitle>{entry.term}</PopoverTitle>
        <PopoverDescription>{entry.description}</PopoverDescription>
        <Link
          className="mt-2 inline-block text-primary underline underline-offset-4"
          to="/docs/$"
          params={{ _splat: "glossary" }}
          hash={entry.id}
        >
          {m.docs_term_more()}
        </Link>
      </PopoverContent>
    </Popover>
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
