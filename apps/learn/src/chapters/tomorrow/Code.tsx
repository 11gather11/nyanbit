import { m } from "$paraglide/messages";

import { ObjectArt } from "../../part1/Items";
import { code, meaning, words, type Item, type Plan } from "./model";

export function Code({ lines, onRead }: { lines: readonly string[]; onRead?: () => void }) {
  return (
    <pre className="code">
      {"items.filter(item =>\n  "}
      {onRead ? (
        <button onClick={onRead}>{lines.join("\n")}</button>
      ) : (
        lines.map((line, i) => (
          <span key={lines.slice(0, i + 1).join("\n")}>
            {i > 0 && "\n  "}
            <mark>{line}</mark>
          </span>
        ))
      )}
      {")"}
    </pre>
  );
}

export function PlanCode({ plan, onRead }: { plan: Plan; onRead?: () => void }) {
  return <Code lines={code(plan)} {...(onRead && { onRead })} />;
}

export function Meaning({
  terms,
  summary,
}: {
  terms: readonly (readonly [word: string, text: string])[];
  summary: string;
}) {
  return (
    <>
      <dl className="words grid gap-1">
        {terms.map(([word, text]) => (
          <div
            className="grid grid-cols-[6.6em_minmax(0,1fr)] gap-lab squeezed:grid-cols-[minmax(0,1fr)] squeezed:gap-0"
            key={word}
          >
            <dt>{word}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <p>
        <strong>{summary}</strong>
        {m.ch1_meaning_suffix()}
      </p>
    </>
  );
}

export function PlanMeaning({ plan }: { plan: Plan }) {
  return <Meaning terms={words(plan)} summary={meaning(plan)} />;
}

const everything = () => true;

export function MemoList({
  items,
  shown = everything,
}: {
  items: readonly Item[];
  shown?: (item: Item) => boolean;
}) {
  return (
    <ul className="memo-list">
      {items.map((item) => (
        <li key={item.name} className={shown(item) ? "memo-row" : "memo-row left-out"}>
          <ObjectArt name={item.name} />
          <b>{shown(item) ? item.name : <del>{item.name}</del>}</b>
          <span>{item.when}</span>
        </li>
      ))}
    </ul>
  );
}
