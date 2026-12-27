import { m } from "$paraglide/messages";
import { Plus } from "lucide-react";
import { useRef, useState } from "react";

import { Choices } from "@/components/sheet";
import { Button } from "@/components/ui/button";

import { Next, Notice } from "../../Frame";
import { ObjectArt } from "../../part1/Items";
import { PlanCode, PlanMeaning } from "./Code";
import {
  basic,
  filledIn,
  fits,
  repairs,
  reply,
  shows,
  type Item,
  type ItemName,
  type Plan,
} from "./model";

const extras: readonly ItemName[] = ["ハンカチ", "傘", "手紙"];

export function Lab({ done }: { done: () => void }) {
  const [items, setItems] = useState(basic);
  const [plan, setPlan] = useState<Plan>(["本"]);
  const [proposal, propose] = useState<{ plan: Plan; read: boolean }>();
  const [found, find] = useState<Item>();
  const [note, say] = useState("");
  // 押したボタンが消える操作の後も、キーボードの位置を結果のそばに残す
  const outcome = useRef<HTMLElement>(null);
  const stay = () => outcome.current?.focus({ preventScroll: true });
  const rest = extras.filter((name) => items.every((item) => item.name !== name));

  const outcomeOf = (item: Item) =>
    shows(plan, item) ? m.ch1_outcome_shown() : m.ch1_outcome_hidden();
  function add(name: ItemName) {
    const item: Item = { name, when: "今日だけ" };
    setItems([...items, item]);
    say(m.ch1_lab_added({ name, outcome: outcomeOf(item) }));
    stay();
  }
  function flip({ name, when }: Item) {
    const changed: Item = { name, when: when === "毎日" ? "今日だけ" : "毎日" };
    setItems(items.map((item) => (item.name === name ? changed : item)));
    find(undefined);
    propose(undefined);
    say(m.ch1_lab_flipped({ name, when: changed.when, outcome: outcomeOf(changed) }));
  }
  function judge(item: Item) {
    const result = shows(plan, item) ? m.ch1_lab_result_shown() : m.ch1_lab_result_hidden();
    if (fits(plan, item)) {
      say(m.ch1_lab_judge_fits({ name: item.name, when: item.when, result }));
    } else {
      find(item);
      propose(undefined);
      say(m.ch1_lab_judge_mismatch({ name: item.name, when: item.when, result }));
    }
  }
  function ask(next: Plan) {
    propose({ plan: next, read: false });
    say("");
    stay();
  }
  function read(next: Plan) {
    propose({ plan: next, read: true });
    stay();
  }
  function apply(next: Plan) {
    setPlan(next);
    propose(undefined);
    find(undefined);
    say(m.ch1_lab_applied());
    stay();
  }
  return (
    <>
      <div className="grid grid-cols-[1fr_1fr] items-start gap-x-lab-x gap-y-lab-y tablet:grid-cols-[minmax(0,1fr)]">
        <section className="grid min-w-0 gap-lab">
          <h2>{m.ch1_lab_memo_heading()}</h2>
          <ul className="memo-list">
            {items.map((item) => {
              const out = shows(plan, item);
              return (
                <li key={item.name} className="lab-row">
                  <div className="memo-row">
                    <ObjectArt name={item.name} />
                    <b>{item.name}</b>
                    <Button
                      variant="mini"
                      aria-label={m.ch1_lab_when_aria({ name: item.name, when: item.when })}
                      onClick={() => flip(item)}
                    >
                      {item.when}
                    </Button>
                    <button
                      className="outcome"
                      data-shows={out}
                      data-found={found?.name === item.name}
                      aria-label={m.ch1_lab_outcome_aria({
                        name: item.name,
                        outcome: outcomeOf(item),
                      })}
                      onClick={() => judge(item)}
                    >
                      {outcomeOf(item)}
                    </button>
                  </div>
                  <small>
                    <code>{filledIn(plan, item)}</code>　
                    {out ? m.ch1_lab_matches() : m.ch1_lab_not_matches()}
                  </small>
                </li>
              );
            })}
          </ul>
          {rest.length > 0 && (
            <Choices>
              {rest.map((name) => (
                <Button variant="secondary" key={name} onClick={() => add(name)}>
                  <Plus aria-hidden size={17} />
                  {name}
                </Button>
              ))}
            </Choices>
          )}
        </section>
        <section className="grid min-w-0 gap-lab" ref={outcome} tabIndex={-1}>
          {note && <Notice>{note}</Notice>}
          <h2>{proposal ? m.ch1_ai_reply_sample() : m.ch1_lab_code_heading()}</h2>
          {proposal ? (
            <>
              <p>{reply(proposal.plan)}</p>
              <PlanCode
                plan={proposal.plan}
                {...(!proposal.read && { onRead: () => read(proposal.plan) })}
              />
              {proposal.read ? (
                <PlanMeaning plan={proposal.plan} />
              ) : (
                <p>{m.ch1_tap_yellow_hint()}</p>
              )}
              <Next onClick={() => apply(proposal.plan)}>{m.ch1_lab_apply_button()}</Next>
            </>
          ) : (
            <>
              <PlanCode plan={plan} />
              <PlanMeaning plan={plan} />
              {found && (
                <>
                  <h2>{m.ch1_lab_ask_heading()}</h2>
                  {repairs(plan, found).map((request) => (
                    <Button
                      variant="secondary"
                      align="start"
                      key={request.text}
                      onClick={() => ask(request.plan)}
                    >
                      {request.text}
                    </Button>
                  ))}
                </>
              )}
            </>
          )}
        </section>
      </div>
      <Button variant={plan === "daily" ? "default" : "text"} onClick={done}>
        {m.ch1_lab_try_real_ai()}
      </Button>
    </>
  );
}
