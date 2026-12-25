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

  const outcomeOf = (item: Item) => (shows(plan, item) ? "出る" : "出ない");
  function add(name: ItemName) {
    const item: Item = { name, when: "今日だけ" };
    setItems([...items, item]);
    say(
      `${name}を足しました。明日は使わないので「今日だけ」です。右の「${outcomeOf(item)}」を押して、合っているか確かめてください。`,
    );
    stay();
  }
  function flip({ name, when }: Item) {
    const changed: Item = { name, when: when === "毎日" ? "今日だけ" : "毎日" };
    setItems(items.map((item) => (item.name === name ? changed : item)));
    find(undefined);
    propose(undefined);
    say(
      `${name}を「${changed.when}」に変えました。右の「${outcomeOf(changed)}」を押して、合っているか確かめてください。`,
    );
  }
  function judge(item: Item) {
    const result = shows(plan, item) ? "出ます" : "出ません";
    if (fits(plan, item)) {
      say(`${item.name}は「${item.when}」なので、明日${result}。これは合っています。`);
    } else {
      find(item);
      propose(undefined);
      say(`${item.name}は「${item.when}」なのに、明日${result}。AIに伝えましょう。`);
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
    say("新しいコードでコピーを動かしました。同じ持ち物の結果を見てください。");
    stay();
  }
  return (
    <>
      <div className="grid grid-cols-[1fr_1fr] items-start gap-x-lab-x gap-y-lab-y tablet:grid-cols-[minmax(0,1fr)]">
        <section className="grid min-w-0 gap-lab">
          <h2>コピーしたメモ</h2>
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
                      aria-label={`${item.name}の設定　${item.when}`}
                      onClick={() => flip(item)}
                    >
                      {item.when}
                    </Button>
                    <button
                      className="outcome"
                      data-shows={out}
                      data-found={found?.name === item.name}
                      aria-label={`${item.name}は明日${outcomeOf(item)}`}
                      onClick={() => judge(item)}
                    >
                      {outcomeOf(item)}
                    </button>
                  </div>
                  <small>
                    <code>{filledIn(plan, item)}</code>　{out ? "当てはまる" : "当てはまらない"}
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
          <h2>{proposal ? "AIの返事（見本）" : "このコピーを動かすコード"}</h2>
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
                <p>黄色いところを押すと、意味が分かります。</p>
              )}
              <Next onClick={() => apply(proposal.plan)}>コピーに入れて試す</Next>
            </>
          ) : (
            <>
              <PlanCode plan={plan} />
              <PlanMeaning plan={plan} />
              {found && (
                <>
                  <h2>AIに頼む</h2>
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
        本物のAIに頼んでみる
      </Button>
    </>
  );
}
