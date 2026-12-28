import { m } from "$paraglide/messages";

import { cn } from "@/lib/utils";

const names = {
  dock: m.first_screen_dock,
  address: m.first_screen_address,
  tabs: m.first_screen_tabs,
  add: m.first_screen_add,
} satisfies Record<string, () => string>;
type Part = keyof typeof names;

/** MacBookの画面の絵。説明している所だけを黄色にする */
export function Screen({ mark }: { mark: Part }) {
  const fill = (part: Part) =>
    part === mark ? "fill-mark stroke-mark-foreground" : "fill-background stroke-border";
  const label = "fill-mark-foreground font-bold";
  return (
    <svg
      aria-label={m.first_screen({ part: names[mark]() })}
      className="mx-auto my-6 block w-full max-w-lg"
      role="img"
      viewBox="0 0 600 340"
    >
      <rect className="fill-sign stroke-foreground" height="338" width="598" x="1" y="1" />
      {mark !== "dock" && (
        <>
          <rect className="fill-object stroke-border" height="240" width="520" x="40" y="24" />
          {[0, 1].map((tab) => (
            <g key={tab}>
              <rect className={fill("tabs")} height="38" width="170" x={50 + tab * 176} y="30" />
              <text
                className={mark === "tabs" ? label : "fill-muted-foreground"}
                dominantBaseline="central"
                fontSize="17"
                x={62 + tab * 176}
                y="49"
              >
                {tab === 0 ? m.first_screen_tab_here() : m.first_screen_tab_other()}
              </text>
            </g>
          ))}
          <rect className={fill("add")} height="38" width="38" x="404" y="30" />
          <path
            className={mark === "add" ? "stroke-mark-foreground" : "stroke-muted-foreground"}
            d="M423 40v18M414 49h18"
            strokeWidth="3"
          />
          <rect className={fill("address")} height="38" width="500" x="50" y="74" />
          {mark === "address" && (
            <text className={label} dominantBaseline="central" fontSize="18" x="64" y="93">
              {names.address()}
            </text>
          )}
          <rect className="fill-background stroke-border" height="140" width="500" x="50" y="118" />
        </>
      )}
      <rect
        className={cn(mark === "dock" ? "fill-mark stroke-mark-foreground" : "fill-sign-line")}
        height="50"
        width="380"
        x="110"
        y="282"
      />
      {[0, 1, 2, 3, 4, 5, 6].map((icon) => (
        <rect
          className="fill-background stroke-border"
          height="34"
          key={icon}
          width="34"
          x={128 + icon * 52}
          y="290"
        />
      ))}
      {mark === "dock" && (
        <text className="fill-white font-bold" fontSize="22" textAnchor="middle" x="300" y="260">
          {names.dock()}
        </text>
      )}
    </svg>
  );
}
