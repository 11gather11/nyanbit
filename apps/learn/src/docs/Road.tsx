import { cn } from "@/lib/utils";

/** 道と道の間隔。段を1つ上がると、隣の道の高さになる */
const gap = 20;
const width = 300;

/** 左から来て、段の数だけ上がって右へ抜ける。until は、どこまで来たかを 0 から 1 で表す */
function path(lane: number, height: number, steps: number, until = 1) {
  const end = width * until;
  let y = height - gap * (lane + 0.6);
  let d = `M0 ${y}`;
  for (let step = 1; step <= steps; step += 1) {
    // 上の道ほど先に上がると、段どうしが重ならない
    const x = (width * step) / (steps + 0.3) - (lane * 28) / steps;
    if (x > end) break;
    y -= gap;
    d += `H${x}V${y}`;
  }
  return `${d}H${end}`;
}

/**
 * 段を上がりながら進む道の絵。黄色が、学ぶ人の歩く道。
 * 飾りなので、伝えたいことは隣の文に書く。太さは className の stroke-数字で決める
 */
export function Road({
  lanes,
  own = lanes,
  steps = 1,
  rows,
  progress = 1,
  className,
}: {
  lanes: number;
  /** 下から数えて何本目が、学ぶ人の道か */
  own?: number;
  steps?: number;
  /** 絵の高さを、道の何本分にするか。並べる絵でそろえると、道の間隔もそろう */
  rows: number;
  progress?: number;
  className: string;
}) {
  const height = rows * gap;
  return (
    <svg
      className={cn("block w-full", className)}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {Array.from({ length: lanes }, (_, lane) => (
        <path
          className="stroke-white"
          d={path(lane, height, steps)}
          key={lane}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <path
        className="stroke-mark"
        d={path(own - 1, height, steps, progress)}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** 道から分かれて、横を並んで進む点線。「よりみち」の印 */
export function Branch({ className }: { className: string }) {
  return (
    <svg
      className={cn("block w-full", className)}
      viewBox="0 0 300 60"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path className="stroke-primary" d="M0 48H300" vectorEffect="non-scaling-stroke" />
      <path
        className="stroke-mark"
        d="M60 42V16H300"
        strokeDasharray="24 8"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
