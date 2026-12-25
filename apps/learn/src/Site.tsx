import { m } from "$paraglide/messages";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";

export function Brand() {
  return (
    <Link
      className="flex min-h-[44px] items-center gap-brand font-logo text-brand font-brand tracking-brand text-foreground no-underline squeezed:whitespace-nowrap"
      to="/"
    >
      <img
        className="-rotate-5 tablet:size-[34px] small:size-[30px]"
        width="38"
        height="38"
        src="/cat.svg"
        alt=""
      />
      {m.site_name()}
    </Link>
  );
}

/** トップと学習内容の、実習ではないページの枠 */
export function Site({ children }: { children: ReactNode }) {
  return (
    <div className="@container flex min-h-svh flex-col">
      <header className="mx-auto flex min-h-[98px] w-page items-center justify-between gap-3 tablet:min-h-[72px] phone:min-h-[64px] squeezed:flex-wrap">
        <Brand />
        <Link className={buttonVariants({ variant: "back" })} to="/course">
          {m.site_nav_course()}
        </Link>
      </header>
      <main className="mx-auto grid w-page grow content-start gap-site pb-site">{children}</main>
      <footer className="border-t border-border">
        <div className="mx-auto grid w-page gap-lab py-8 text-caption text-muted-foreground">
          <p>{m.site_footer_storage()}</p>
          <a
            className="flex min-h-[44px] w-fit items-center"
            href="https://github.com/11gather11/nyanbit"
          >
            {m.site_footer_github()}
          </a>
        </div>
      </footer>
    </div>
  );
}
