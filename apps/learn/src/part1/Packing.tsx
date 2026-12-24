import { Check, ChevronRight } from "lucide-react";
import { useState } from "react";

import { Next, Notice } from "../Frame";
import { ObjectArt } from "./Items";
import { packedItems, type Treatment, type View } from "./packingModel";

export function ViewSwitch({ view, setView }: { view: View; setView: (value: View) => void }) {
  return (
    <div className="view-switch" role="group" aria-label="メモの見方">
      {(["全部", "残り"] as const).map((name) => (
        <button key={name} aria-pressed={view === name} onClick={() => setView(name)}>
          {name}
        </button>
      ))}
    </div>
  );
}

export function PackList({
  rule,
  marked,
  view,
  toggle,
}: {
  rule: Treatment;
  marked: boolean;
  view: View;
  toggle?: () => void;
}) {
  return (
    <ul className="pack-list">
      {packedItems(rule, marked, view).map(({ item, packed }) => {
        const content = (
          <>
            <ObjectArt name={item === "傘" ? "青い傘" : item} />
            <b>{item}</b>
            <span className={packed ? "packed" : ""}>
              <i>{packed && <Check aria-hidden size={15} strokeWidth={3} />}</i>
              {packed ? "入れた" : "まだ"}
            </span>
          </>
        );
        return (
          <li key={item}>
            {item === "傘" && toggle ? (
              <button
                className="pack-row"
                aria-label={packed ? "傘　入れた　印を外す" : "傘　まだ　印を付ける"}
                onClick={toggle}
              >
                {content}
                <ChevronRight size={16} aria-hidden />
              </button>
            ) : (
              <div className="pack-row">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function FirstLook({ done }: { done: () => void }) {
  const [view, choose] = useState<View>("全部");
  return (
    <>
      <h2>まだ入れていない物は？</h2>
      <p>「残り」を押してみましょう。</p>
      <ViewSwitch view={view} setView={choose} />
      <PackList view={view} rule="hide" marked={false} />
      {view === "残り" && (
        <>
          <Notice good>財布と傘です。鍵の印は「全部」に残っています。</Notice>
          <Next onClick={done}>傘の色をメモする</Next>
        </>
      )}
    </>
  );
}

export function PackingTest({ done }: { done: () => void }) {
  const [view, choose] = useState<View>("全部");
  const [marked, setMark] = useState(false);
  const [checked, check] = useState(false);
  const [found, find] = useState(false);
  const [returned, undo] = useState(false);
  function look(v: View) {
    choose(v);
    if (!marked) return;
    if (v === "残り") check(true);
    else if (checked) find(true);
  }
  function toggle() {
    if (marked && found) undo(true);
    if (!marked) {
      check(false);
      find(false);
      undo(false);
    }
    setMark(!marked);
  }
  const instruction = marked
    ? !checked
      ? "「残り」を押して、予想と比べてみましょう。"
      : !found
        ? "財布だけです。「全部」を開いて、傘の印があるか確かめてください。"
        : "傘を取り出したら？　「全部」で傘を押して印を外します。"
    : returned
      ? "「残り」を押して、傘が戻ったか見てみましょう。"
      : "青い傘をかばんに入れました。「傘」の行を押して印を付けます。";
  return (
    <>
      <h2>雨の日のメモ</h2>
      <div role="status">
        {returned && view === "残り" ? "傘が「残り」に戻りました。" : instruction}
      </div>
      <ViewSwitch view={view} setView={look} />
      <PackList
        view={view}
        rule="hide"
        marked={marked}
        {...(view === "全部" && (!marked || found) ? { toggle } : {})}
      />
      {!marked && view === "残り" && !returned && (
        <Notice>「全部」を開くと、傘の印を付けられます。</Notice>
      )}
      {returned && view === "残り" && <Next onClick={done}>ファイルとメモを比べる</Next>}
    </>
  );
}
