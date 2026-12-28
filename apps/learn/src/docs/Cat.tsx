export type Mood = "calm" | "happy" | "troubled";

const face: Record<Mood, string> = {
  calm: "M15 22v3m18-3v3",
  happy: "m12.5 24.5 2.5-3 2.5 3m13 0 2.5-3 2.5 3",
  troubled: "M15 23.5v2m18-2v2M11.5 20.5l5-2.5m20 2.5-5-2.5",
};
const mouth: Record<Mood, string> = {
  calm: "m24 28q-2 6-6 2m6-2q2 6 6 2",
  happy: "m24 28q-2 6-6 2m6-2q2 6 6 2",
  troubled: "M24 28v2m-5 2.5q2.5-3 5 0 2.5-3 5 0",
};

/** 道案内の猫。トップ、段階の始まりと終わり、ページがないときにだけ出す。飾りなので、伝えたいことは隣の文に書く */
export function Cat({ mood = "calm" }: { mood?: Mood }) {
  return (
    <svg
      className="cat"
      viewBox="0 0 48 48"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        fill="var(--art-orange-77)"
        d="M4 24 5 8q0-4 4-2l10 7q5-1 10 0l10-7q4-2 4 2l1 16C49 49 0 49 4 24Z"
        strokeWidth="3"
      />
      <path
        d="M12 23c0 8 23 11 23-1-8 0-6-8-11-8s-5 9-12 9Z"
        fill="var(--art-yellow-98)"
        stroke="none"
      />
      <path d={face[mood]} strokeWidth={mood === "happy" ? 2.8 : 3.4} />
      <path
        d={`m22 26 2 2 2-2z${mouth[mood]}M7 27l-5-1m6 5-5 1m38-5 5-1m-6 5 5 1`}
        strokeWidth="2"
      />
    </svg>
  );
}
