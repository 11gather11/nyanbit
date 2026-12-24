import { ObjectArt } from "../../part1/Items";
import { code, meaning, shows, words, type Item, type Plan } from "./model";

export function Code({ plan, onRead }: { plan: Plan; onRead?: () => void }) {
  const lines = code(plan);
  return (
    <pre className="code">
      {"items.filter(item =>\n  "}
      {onRead ? (
        <button onClick={onRead}>{lines.join("\n")}</button>
      ) : (
        lines.map((line, i) => (
          <span key={line}>
            {i > 0 && "\n  "}
            <mark>{line}</mark>
          </span>
        ))
      )}
      {")"}
    </pre>
  );
}

export function Meaning({ plan }: { plan: Plan }) {
  return (
    <>
      <dl className="words grid gap-1">
        {words(plan).map(([word, text]) => (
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
        <strong>{meaning(plan)}</strong>、という意味です。
      </p>
    </>
  );
}

export function MemoList({ items, plan }: { items: readonly Item[]; plan?: Plan }) {
  return (
    <ul className="memo-list">
      {items.map((item) => {
        const out = plan && !shows(plan, item);
        return (
          <li key={item.name} className={out ? "memo-row left-out" : "memo-row"}>
            <ObjectArt name={item.name} />
            <b>{out ? <del>{item.name}</del> : item.name}</b>
            <span>{item.when}</span>
          </li>
        );
      })}
    </ul>
  );
}
