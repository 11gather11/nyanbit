import { m } from "$paraglide/messages";

import { cn } from "@/lib/utils";

const names = {
  delete: m.first_key_delete,
  return: m.first_key_return,
  command: m.first_key_command,
  eisu: m.first_key_eisu,
  kana: m.first_key_kana,
  space: m.first_key_space,
  trackpad: m.first_key_trackpad,
  c: m.first_key_c,
  v: m.first_key_v,
  z: m.first_key_z,
  period: m.first_key_period,
} satisfies Record<string, () => string>;
type Part = keyof typeof names;

const letters = (count: number) => Array.from({ length: count }, () => ({ wide: 1 }));
/** 日本語のMacBookのキーの並び。数字は、文字のキー1つを1とした幅 */
const rows: readonly (readonly { wide: number; high?: number; part?: Part }[])[] = [
  [{ wide: 1 }, ...letters(12), { wide: 1.5, part: "delete" }],
  [{ wide: 1.25 }, ...letters(12), { wide: 1.25, high: 2, part: "return" }],
  [{ wide: 1.25 }, ...letters(12)],
  [
    { wide: 2.25 },
    { wide: 1, part: "z" },
    { wide: 1 },
    { wide: 1, part: "c" },
    { wide: 1, part: "v" },
    ...letters(4),
    { wide: 1, part: "period" },
    ...letters(2),
    { wide: 1.25 },
  ],
  [
    { wide: 1 },
    { wide: 1 },
    { wide: 1.4, part: "command" },
    { wide: 1.4, part: "eisu" },
    { wide: 3.3, part: "space" },
    { wide: 1.4, part: "kana" },
    { wide: 1.4 },
    ...letters(4).map(() => ({ wide: 0.9 })),
  ],
];
const unit = 40;
const pad = {
  part: "trackpad" as const,
  x: 4.3 * unit,
  y: 5.3 * unit,
  wide: 6 * unit,
  high: 3 * unit,
};
const keys = rows.flatMap((row, line) =>
  row.map(({ wide, high = 1, part }, at) => ({
    part,
    x: row.slice(0, at).reduce((sum, key) => sum + key.wide, 0) * unit,
    y: line * unit,
    wide: wide * unit,
    high: high * unit,
  })),
);

/** MacBookの手元の絵。使うキーや板だけを黄色にして、名前を書く */
export function Mac({ mark }: { mark: readonly Part[] }) {
  return (
    <svg
      aria-label={m.first_mac({ parts: mark.map((part) => names[part]()).join("、") })}
      className="mx-auto my-6 block w-full max-w-lg"
      role="img"
      viewBox={`-20 -20 ${14.5 * unit + 40} ${8.5 * unit + 30}`}
    >
      <rect
        className="fill-object stroke-input-border"
        height={8.5 * unit + 26}
        width={14.5 * unit + 36}
        x="-18"
        y="-18"
      />
      {[...keys, pad].map(({ part, x, y, wide, high }) => {
        const marked = part !== undefined && mark.includes(part);
        return (
          <g key={`${x} ${y}`}>
            <rect
              className={cn(
                marked ? "fill-mark stroke-mark-foreground" : "fill-background stroke-border",
              )}
              height={high - 5}
              strokeWidth={marked ? 2 : 1}
              width={wide - 5}
              x={x + 2.5}
              y={y + 2.5}
            />
            {marked && (
              <text
                className="fill-mark-foreground font-bold"
                dominantBaseline="central"
                fontSize={part === "trackpad" ? 24 : part === "return" ? 14 : 16}
                textAnchor="middle"
                x={x + wide / 2}
                y={y + high / 2}
              >
                {names[part]()}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
