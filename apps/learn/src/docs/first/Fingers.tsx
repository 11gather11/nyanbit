import { m } from "$paraglide/messages";

/** 指をそろえて、トラックパッドを上へ滑らせる絵 */
export function Fingers({ count }: { count: 2 | 3 }) {
  const left = 210 - ((count - 1) * 48) / 2;
  return (
    <svg
      aria-label={m.first_fingers({ count })}
      className="mx-auto my-6 block w-full max-w-sm"
      role="img"
      viewBox="0 0 420 230"
    >
      <rect
        className="fill-object stroke-input-border"
        height="226"
        strokeWidth="2"
        width="416"
        x="2"
        y="2"
      />
      {Array.from({ length: count }, (_, finger) => (
        <circle
          className="fill-mark stroke-mark-foreground"
          cx={left + finger * 48}
          cy="172"
          key={finger}
          r="19"
          strokeWidth="2"
        />
      ))}
      <path className="stroke-foreground" d="M210 134V62" strokeWidth="6" />
      <path className="fill-foreground" d="M210 32l20 34h-40z" />
    </svg>
  );
}
