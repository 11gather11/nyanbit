import { m } from "$paraglide/messages";
import { Check, ChevronRight } from "lucide-react";
import { useState } from "react";

import { Next, Notice } from "../Frame";
import { ObjectArt } from "./Items";
import { packedItems, type Treatment, type View } from "./packingModel";

const viewLabel: Record<View, () => string> = {
  全部: m.part1_packing_view_all,
  残り: m.part1_packing_view_remaining,
};

const itemLabel = {
  鍵: m.part1_item_key,
  財布: m.part1_item_wallet,
  傘: m.part1_item_umbrella,
} as const;

export function ViewSwitch({ view, setView }: { view: View; setView: (value: View) => void }) {
  return (
    <div className="view-switch" role="group" aria-label={m.part1_packing_view_label()}>
      {(["全部", "残り"] as const).map((name) => (
        <button key={name} aria-pressed={view === name} onClick={() => setView(name)}>
          {viewLabel[name]()}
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
            <b>{itemLabel[item]()}</b>
            <span className={packed ? "packed" : ""}>
              <i>{packed && <Check aria-hidden size={15} strokeWidth={3} />}</i>
              {packed ? m.part1_packing_packed() : m.part1_packing_unpacked()}
            </span>
          </>
        );
        return (
          <li key={item}>
            {item === "傘" && toggle ? (
              <button
                className="pack-row"
                aria-label={
                  packed ? m.part1_packing_umbrella_unmark() : m.part1_packing_umbrella_mark()
                }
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
      <h2>{m.part1_first_look_title()}</h2>
      <p>{m.part1_first_look_instruction()}</p>
      <ViewSwitch view={view} setView={choose} />
      <PackList view={view} rule="hide" marked={false} />
      {view === "残り" && (
        <>
          <Notice good>{m.part1_first_look_notice()}</Notice>
          <Next onClick={done}>{m.part1_first_look_next()}</Next>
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
      ? m.part1_packing_test_step_check()
      : !found
        ? m.part1_packing_test_step_find()
        : m.part1_packing_test_step_unmark()
    : returned
      ? m.part1_packing_test_step_return()
      : m.part1_packing_test_step_mark();
  return (
    <>
      <h2>{m.part1_packing_test_title()}</h2>
      <div role="status">
        {returned && view === "残り" ? m.part1_packing_test_done_status() : instruction}
      </div>
      <ViewSwitch view={view} setView={look} />
      <PackList
        view={view}
        rule="hide"
        marked={marked}
        {...(view === "全部" && (!marked || found) ? { toggle } : {})}
      />
      {!marked && view === "残り" && !returned && (
        <Notice>{m.part1_packing_test_notice_all()}</Notice>
      )}
      {returned && view === "残り" && <Next onClick={done}>{m.part1_packing_test_next()}</Next>}
    </>
  );
}
