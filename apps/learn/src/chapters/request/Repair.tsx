import { m } from "$paraglide/messages";
import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";

import { Choices, SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout, CalloutRow } from "@/components/ui/callout";

import { Hint, Next, Notice } from "../../Frame";
import { PackList, ViewSwitch } from "../../part1/Packing";
import { meetsRequest, packedItems, type View } from "../../part1/packingModel";
import { Yui } from "./Interview";

export type Answer = "sample" | "hide" | "delete";
const copies = ["ア", "イ"] as const;
type Copy = (typeof copies)[number];
const approach = { ア: "hide", イ: "delete" } as const;
const copyLabel: Record<Copy, () => string> = {
  ア: () => m.ch3_repair_copy_a(),
  イ: () => m.ch3_repair_copy_b(),
};
const reply = {
  hide: () => m.ch3_repair_rule_hide(),
  delete: () => m.ch3_repair_rule_delete(),
};
const guesses = ["wallet", "both", "unsure"] as const;
type Guess = (typeof guesses)[number];
const guessLabel: Record<Guess, () => string> = {
  wallet: () => m.ch3_repair_guess_wallet(),
  both: () => m.ch3_repair_guess_both(),
  unsure: () => m.ch3_repair_guess_unsure(),
};

export function Reproduce({ answer, done }: { answer: Answer; done: () => void }) {
  const [marked, mark] = useState(false);
  const [view, look] = useState<View>("全部");
  return (
    <>
      <SheetTitle>
        <h2>{m.ch3_repair_reproduce_heading()}</h2>
        <Badge>{answer === "sample" ? m.ch3_repair_badge_sample() : m.ch3_repair_badge_ai()}</Badge>
      </SheetTitle>
      <p role="status">
        {marked
          ? view === "残り"
            ? m.ch3_repair_reproduce_status_reproduced()
            : m.ch3_repair_reproduce_status_marked()
          : view === "全部"
            ? m.ch3_repair_reproduce_status_mark()
            : m.ch3_repair_reproduce_status_back()}
      </p>
      <ViewSwitch view={view} setView={look} />
      <PackList
        marked={marked}
        view={view}
        rule="broken"
        {...(!marked && view === "全部" ? { toggle: () => mark(true) } : {})}
      />
      {marked && view === "残り" && <Next onClick={done}>{m.ch3_repair_reproduce_next()}</Next>}
      {answer !== "sample" && (
        <Hint title={m.ch3_repair_reproduce_hint_title()}>{reply[answer]()}</Hint>
      )}
    </>
  );
}

export function TwoCopies({ done }: { done: (guess: string) => void }) {
  const [guess, predict] = useState<Guess>();
  const [marked, mark] = useState<Copy[]>([]);
  if (!guess)
    return (
      <>
        <h2>{m.ch3_repair_two_copies_guess_heading()}</h2>
        <p>{m.ch3_repair_two_copies_guess_lead()}</p>
        {guesses.map((value) => (
          <Button variant="secondary" key={value} onClick={() => predict(value)}>
            {guessLabel[value]()}
          </Button>
        ))}
      </>
    );
  return (
    <>
      <h2>{m.ch3_repair_two_copies_heading()}</h2>
      <p>
        {guess === "unsure"
          ? m.ch3_repair_two_copies_lead_unsure()
          : m.ch3_repair_two_copies_lead_guess({ guess: guessLabel[guess]() })}
      </p>
      {copies.map((copy) => (
        <div className="copy" key={copy}>
          <h3>{m.ch3_repair_copy_name({ copy: copyLabel[copy]() })}</h3>
          {marked.includes(copy) ? (
            <p role="status">
              <Check aria-hidden size={17} />
              {m.ch3_repair_two_copies_remaining_prefix()}
              <b>
                {packedItems(approach[copy], true, "残り")
                  .map((entry) => entry.item)
                  .join("・")}
              </b>
            </p>
          ) : (
            <Button variant="secondary" onClick={() => mark([...marked, copy])}>
              {m.ch3_repair_two_copies_mark_button({ copy: copyLabel[copy]() })}
            </Button>
          )}
        </div>
      ))}
      {marked.length === 2 && (
        <Next onClick={() => done(guessLabel[guess]())}>{m.ch3_repair_two_copies_next()}</Next>
      )}
    </>
  );
}

export function Inspect({ done }: { done: () => void }) {
  const [what, choose] = useState<View>();
  return (
    <>
      <h2>{m.ch3_repair_inspect_heading()}</h2>
      <Callout variant="success">
        <p>{m.ch3_repair_inspect_summary_title()}</p>
        {copies.map((copy) => (
          <CalloutRow key={copy}>
            {m.ch3_repair_copy_name({ copy: copyLabel[copy]() })}
            <b>{m.ch3_repair_inspect_wallet()}</b>
          </CalloutRow>
        ))}
      </Callout>
      <p>{m.ch3_repair_inspect_lead()}</p>
      <Button variant="secondary" onClick={() => choose("残り")}>
        {m.ch3_repair_inspect_check_remaining()}
      </Button>
      <Button
        variant="secondary"
        onClick={() => {
          choose("全部");
          done();
        }}
      >
        {m.ch3_repair_inspect_check_all()}
      </Button>
      {what === "残り" && <Notice>{m.ch3_repair_inspect_remaining_notice()}</Notice>}
      <Hint title={m.ch3_repair_inspect_hint_title()}>
        <Yui>{m.ch3_repair_inspect_hint_yui()}</Yui>
      </Hint>
    </>
  );
}
function SideBySide({ view, marked }: { view: View; marked: boolean }) {
  return (
    <table>
      <caption>{m.ch3_repair_side_by_side_caption({ view })}</caption>
      <thead>
        <tr>
          {copies.map((copy) => (
            <th key={copy}>{m.ch3_repair_copy_name({ copy: copyLabel[copy]() })}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {copies.map((copy) => (
            <td key={copy}>
              {packedItems(approach[copy], marked, view).map(({ item, packed }) => (
                <span className="marked-item" key={item}>
                  <b>{item}</b>
                  <span className={packed ? "packed" : ""}>
                    {packed ? m.ch3_repair_status_packed() : m.ch3_repair_status_unpacked()}
                  </span>
                </span>
              ))}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

export function ChooseCopy({ done }: { done: () => void }) {
  const [view, look] = useState<View>("全部");
  const [choice, choose] = useState<Copy>();
  return (
    <>
      <h2>{m.ch3_repair_choose_heading()}</h2>
      <ViewSwitch view={view} setView={look} />
      <SideBySide view={view} marked />
      <Choices>
        {copies.map((copy) => (
          <Button
            variant="secondary"
            key={copy}
            aria-pressed={choice === copy}
            onClick={() => choose(copy)}
          >
            {m.ch3_repair_copy_name({ copy: copyLabel[copy]() })}
          </Button>
        ))}
      </Choices>
      {choice &&
        (meetsRequest(approach[choice]) ? (
          <>
            <Notice good>{m.ch3_repair_choose_ok()}</Notice>
            <Next onClick={done}>{m.ch3_repair_choose_next()}</Next>
          </>
        ) : (
          <Notice>{m.ch3_repair_choose_ng()}</Notice>
        ))}
    </>
  );
}

export function Rules({ answer, done }: { answer: Answer; done: () => void }) {
  return (
    <>
      <h2>{m.ch3_repair_rules_heading()}</h2>
      {copies.map((copy) => (
        <Callout variant="success" key={copy}>
          <b>{m.ch3_repair_copy_name({ copy: copyLabel[copy]() })}</b>　{reply[approach[copy]]()}
        </Callout>
      ))}
      <p>
        {answer === "sample"
          ? m.ch3_repair_rules_summary_sample()
          : m.ch3_repair_rules_summary_ai({
              copy: answer === "hide" ? m.ch3_repair_copy_a() : m.ch3_repair_copy_b(),
            })}
      </p>
      <Next onClick={done}>{m.ch3_repair_rules_next()}</Next>
    </>
  );
}

export function TakeOut({ done }: { done: () => void }) {
  const [mark, set] = useState(true);
  const [view, look] = useState<View>("全部");
  const [guess, choose] = useState<Guess>();
  return (
    <>
      {!guess ? (
        <>
          <Yui>{m.ch3_repair_take_out_yui()}</Yui>
          <h2>{m.ch3_repair_take_out_guess_heading()}</h2>
          {guesses.map((value) => (
            <Button variant="secondary" key={value} onClick={() => choose(value)}>
              {guessLabel[value]()}
            </Button>
          ))}
        </>
      ) : (
        <>
          <h2>{m.ch3_repair_take_out_heading()}</h2>
          <p role="status">
            {mark
              ? m.ch3_repair_take_out_status_unmark()
              : view === "全部"
                ? m.ch3_repair_take_out_status_switch()
                : m.ch3_repair_take_out_status_returned({ guess: guessLabel[guess]() })}
          </p>
          <ViewSwitch view={view} setView={look} />
          <PackList
            rule="hide"
            view={view}
            marked={mark}
            {...(mark && view === "全部" ? { toggle: () => set(false) } : {})}
          />
          {!mark && view === "残り" && (
            <Button onClick={done}>
              {m.ch3_repair_take_out_next()}
              <ArrowRight aria-hidden size={20} />
            </Button>
          )}
        </>
      )}
    </>
  );
}

export function Report({ done }: { done: () => void }) {
  const [read, show] = useState(false);
  return (
    <>
      <h2>{m.ch3_repair_report_heading()}</h2>
      <p>{m.ch3_repair_report_lead()}</p>
      {read ? (
        <>
          <div className="message">
            <b>{m.ch3_repair_report_example_title()}</b>
            <p>{m.ch3_repair_report_example_body()}</p>
          </div>
          <Next onClick={done}>{m.ch3_repair_report_next()}</Next>
        </>
      ) : (
        <Button onClick={() => show(true)}>{m.ch3_repair_report_show_example()}</Button>
      )}
      <Hint title={m.ch3_repair_report_hint_title()}>{m.ch3_repair_report_hint_body()}</Hint>
    </>
  );
}
