import { m } from "$paraglide/messages";

import { cn } from "@/lib/utils";

const names = {
  downloads: m.first_finder_downloads,
  file: m.first_finder_file,
  folder: m.first_finder_folder,
} satisfies Record<string, () => string>;
type Part = keyof typeof names;

/** Finder の画面の絵。説明している所だけを黄色にする。folder は、フォルダを作ったあとの様子 */
export function Finder({ mark }: { mark: Part }) {
  const box = (part: Part) =>
    part === mark ? "fill-mark stroke-mark-foreground" : "fill-background stroke-border";
  const label = (part: Part) =>
    cn("font-bold", part === mark ? "fill-mark-foreground" : "fill-foreground");
  return (
    <svg
      aria-label={m.first_finder({ part: names[mark]() })}
      className="mx-auto my-6 block w-full max-w-lg"
      role="img"
      viewBox="0 0 600 300"
    >
      <rect className="fill-object stroke-input-border" height="298" width="598" x="1" y="1" />
      <rect className="fill-background stroke-border" height="298" width="398" x="201" y="1" />
      <rect className={box("downloads")} height="42" width="180" x="10" y="60" />
      <text className={label("downloads")} dominantBaseline="central" fontSize="19" x="24" y="81">
        {names.downloads()}
      </text>
      <text className="fill-foreground" dominantBaseline="central" fontSize="19" x="24" y="131">
        {m.first_finder_documents()}
      </text>
      <path className={box("file")} d="M262 60h50l22 22v72h-72z" strokeWidth="2" />
      <text className={label("file")} fontSize="18" textAnchor="middle" x="298" y="184">
        {names.file()}
      </text>
      {mark === "folder" && (
        <>
          <path className={box("folder")} d="M430 72h38l10 14h56v66H430z" strokeWidth="2" />
          <text className={label("folder")} fontSize="18" textAnchor="middle" x="482" y="184">
            {names.folder()}
          </text>
          <path className="stroke-foreground" d="M346 112h50" strokeWidth="5" />
          <path className="fill-foreground" d="M418 112l-26 -14v28z" />
        </>
      )}
    </svg>
  );
}
