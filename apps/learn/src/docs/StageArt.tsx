const line = (y: number, width: number) => <path d={`M9 ${y}h${width}`} strokeWidth="5" />;

/** 段階ごとに増えるもの。順に、触る、画面、データ、人、公開 */
const added = [
  <path key="touch" d="m26 14 14 7-6 2-2 6z" fill="var(--color-primary)" stroke="none" />,
  null,
  <g key="data" fill="var(--color-mark)" strokeWidth="1.5">
    <path d="M44 27v10c0 5 16 5 16 0V27" />
    <ellipse cx="52" cy="27" rx="8" ry="3.5" />
  </g>,
  <g key="people" fill="var(--color-mark)" strokeWidth="1.5">
    <path d="M37 40c0-10 13-10 13 0zM49 40c0-10 13-10 13 0z" />
    <circle cx="43.5" cy="27" r="4" />
    <circle cx="55.5" cy="27" r="4" />
  </g>,
  <g key="world" fill="var(--color-mark)" strokeWidth="1.5">
    <circle cx="51" cy="31" r="10" />
    <path d="M41 31h20M51 21c-6 6-6 14 0 20 6-6 6-14 0-20" fill="none" />
  </g>,
];

/** その段階でアプリがどこまで育つか。飾りなので、説明は隣の文に書く */
export function StageArt({ number }: { number: number }) {
  return (
    <svg
      className="hidden h-11 w-16 shrink-0 stroke-primary sm:block"
      viewBox="0 0 64 44"
      fill="none"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="62" height="42" rx="4" fill="var(--color-card)" strokeWidth="2" />
      {number > 1 && (
        <>
          {line(11, 20)}
          <g opacity="0.35">
            {line(21, 30)}
            {line(31, 30)}
          </g>
        </>
      )}
      {added[number - 1]}
    </svg>
  );
}
