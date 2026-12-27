import { m } from "$paraglide/messages";
import { useRef, useState, type ReactNode } from "react";
import * as v from "valibot";

import { SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { Frame, Next, NextChapter } from "../../Frame";
import { ObjectArt, ObjectRow } from "../../part1/Items";
import { useChapter } from "../../progress";
import { chapter } from "./chapter";
import { MemoList, PlanCode, PlanMeaning } from "./Code";
import { Lab } from "./Lab";
import {
  basic,
  choices,
  connected,
  fits,
  meaning,
  reply,
  requestIds,
  requests,
  shows,
  trialItem,
  type Item,
  type Plan,
  type RequestId,
} from "./model";
import { Own } from "./Own";

const guesses = ["出る", "出ない", "分からない"] as const;
type Guess = (typeof guesses)[number];
const guessLabel: Record<Guess, () => string> = {
  出る: m.ch1_outcome_shown,
  出ない: m.ch1_outcome_hidden,
  分からない: m.ch1_outcome_unsure,
};
const state = v.strictObject({
  sent: v.pipe(
    v.array(v.picklist(requestIds)),
    v.maxLength(3),
    v.check((sent) => connected(sent)),
  ),
  guesses: v.pipe(v.array(v.picklist(guesses)), v.maxLength(3)),
  used: v.boolean(),
});
const initial: v.InferOutput<typeof state> = { sent: [], guesses: [], used: false };

/** 頼む、読む、予想する、動かす、を案ごとに繰り返す。場面の名前は回ごとに違う */
const rounds = [
  { ask: "ask", reply: "reply", predict: "predict", result: "result", everyday: "everyday" },
  { ask: "ask2", reply: "reply2", predict: "predict2", result: "result2", everyday: "everyday2" },
  { ask: "ask3", reply: "reply3", predict: "predict3", result: "result3", everyday: "everyday3" },
] as const;

function Said({ request }: { request: RequestId }) {
  return (
    <div className="your-line">
      <small>{m.ch1_speaker_you()}</small>
      <p>{requests[request].text}</p>
    </div>
  );
}

function Reply({ plan, done }: { plan: Plan; done: () => void }) {
  const [read, setRead] = useState(false);
  const message = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="message" ref={message} tabIndex={-1}>
        <small>{m.ch1_ai_reply_sample()}</small>
        <p>{reply(plan)}</p>
        <PlanCode
          plan={plan}
          {...(!read && {
            onRead: () => {
              setRead(true);
              message.current?.focus({ preventScroll: true });
            },
          })}
        />
      </div>
      {read ? (
        <div className="grid gap-sheet" role="status">
          <h2>{m.ch1_reply_meaning_heading()}</h2>
          <PlanMeaning plan={plan} />
        </div>
      ) : (
        <p>{m.ch1_reply_tap_yellow_hint()}</p>
      )}
      {read && (
        <>
          <Next onClick={done}>{m.ch1_run_in_copy()}</Next>
          <small>{m.ch1_reply_copy_note()}</small>
        </>
      )}
    </>
  );
}

export default function Tomorrow() {
  const nav = useChapter(chapter, state, initial);
  const { step, data, go } = nav;
  const { sent, used } = data;
  const last = sent.at(-1);
  const adopted = last && requests[last].plan;

  function scene(stage: number, title: ReactNode, intro: ReactNode, content: ReactNode) {
    return (
      <Frame
        nav={nav}
        stage={stage}
        title={title}
        intro={intro}
        wide={step === "lab"}
        pictureOnPhone={step === "memo" || step === "end"}
      >
        {content}
      </Frame>
    );
  }

  const index = rounds.findIndex((names) => Object.values(names).some((name) => name === step));
  const round = rounds[index];
  const request = sent[index];
  const plan = request && requests[request].plan;
  const trial: Item = { name: trialItem(sent.slice(0, index + 1)), when: "今日だけ" };

  function ask() {
    const before = sent[index - 1];
    return scene(
      2,
      !before ? (
        <>
          {m.ch1_ask_first_title_lead()}
          <br />
          <mark>{m.ch1_ask_first_title_mark()}</mark>
        </>
      ) : before === "handkerchief" ? (
        <>
          {m.ch1_ask_third_title_lead()}
          <br />
          <mark>{m.ch1_ask_third_title_mark()}</mark>
        </>
      ) : (
        <>
          {m.ch1_ask_second_title_lead()}
          <br />
          <mark>{m.ch1_ask_second_title_mark()}</mark>
        </>
      ),
      !before ? (
        <>
          <strong>{m.ch1_ask_first_intro_term()}</strong>
          {m.ch1_ask_first_intro_body()}
        </>
      ) : (
        before === "handkerchief" && m.ch1_ask_third_intro()
      ),
      <>
        <h2>{m.ch1_ask_choose_heading()}</h2>
        {choices(before).map((id) => (
          <Button
            variant="secondary"
            align="start"
            key={id}
            onClick={() =>
              go(rounds[index]?.reply ?? "reply", {
                sent: [...sent.slice(0, index), id],
                guesses: data.guesses.slice(0, index),
                used: false,
              })
            }
          >
            {requests[id].text}
          </Button>
        ))}
        <small>{m.ch1_ask_sample_note()}</small>
      </>,
    );
  }

  switch (step) {
    case "ask":
    case "ask2":
    case "ask3":
      return ask();
    case "reply":
    case "reply2":
    case "reply3":
      if (!request || !plan || !round) return ask();
      return scene(
        2,
        <>
          {m.ch1_reply_title_lead()}
          <br />
          <mark>{m.ch1_reply_title_mark()}</mark>
        </>,
        index === 0 && (
          <>
            <strong>{m.ch1_reply_intro_term()}</strong>
            {m.ch1_reply_intro_body()}
          </>
        ),
        <>
          <Said request={request} />
          <Reply plan={plan} done={() => go(index === 0 ? "copy" : round.predict)} />
        </>,
      );
    case "predict":
    case "predict2":
    case "predict3":
      if (!plan || !round) return ask();
      return scene(
        3,
        <>
          {m.ch1_predict_title_lead({ name: trial.name })}
          <br />
          <mark>{m.ch1_predict_title_mark()}</mark>
        </>,
        <>{m.ch1_predict_intro({ name: trial.name })}</>,
        <>
          <ObjectRow>
            <ObjectArt name={trial.name} />
            <b>{trial.name}</b>
            <span>{trial.when}</span>
          </ObjectRow>
          <PlanCode plan={plan} />
          <p>{m.ch1_code_meaning_sentence({ meaning: meaning(plan) })}</p>
          <h2>{m.ch1_predict_question_heading()}</h2>
          {guesses.map((guess) => (
            <Button
              variant="secondary"
              key={guess}
              onClick={() =>
                go(round.result, { guesses: [...data.guesses.slice(0, index), guess] })
              }
            >
              {guessLabel[guess]()}
            </Button>
          ))}
        </>,
      );
    case "result":
    case "result2":
    case "result3": {
      if (!plan || !round) return ask();
      const good = fits(plan, trial);
      const next = rounds[index + 1];
      return scene(
        3,
        <>
          {good
            ? m.ch1_result_good_title_lead({ name: trial.name })
            : m.ch1_result_bad_title_lead({ name: trial.name })}
          <br />
          <mark>{good ? m.ch1_result_good_title_mark() : m.ch1_result_bad_title_mark()}</mark>
        </>,
        <>
          {m.ch1_result_your_guess({ guess: guessLabel[data.guesses[index] ?? "分からない"]() })}
        </>,
        <>
          <h2>{m.ch1_copy_memo_heading()}</h2>
          <MemoList items={[...basic, trial]} shown={(item) => shows(plan, item)} />
          {good ? (
            <>
              <p>{m.ch1_result_good_body({ name: trial.name })}</p>
              <Next onClick={() => go(round.everyday)}>{m.ch1_result_try_daily_button()}</Next>
            </>
          ) : (
            <>
              <p>{m.ch1_result_bad_body({ name: trial.name })}</p>
              {next && <Next onClick={() => go(next.ask)}>{m.ch1_result_tell_ai_button()}</Next>}
            </>
          )}
        </>,
      );
    }
    case "everyday":
    case "everyday2":
    case "everyday3":
      if (!plan) return ask();
      return scene(
        3,
        <>
          {m.ch1_everyday_title_lead()}
          <br />
          <mark>{m.ch1_everyday_title_mark()}</mark>
        </>,
        <>{m.ch1_everyday_intro()}</>,
        <>
          <h2>{m.ch1_copy_memo_heading()}</h2>
          <MemoList
            items={[...basic, { ...trial, when: "毎日" }]}
            shown={(item) => shows(plan, item)}
          />
          <Next onClick={() => go("decide")}>{m.ch1_everyday_next_button()}</Next>
        </>,
      );
    case "copy":
      return scene(
        3,
        <>
          {m.ch1_copy_title_lead()}
          <br />
          <mark>{m.ch1_copy_title_mark()}</mark>
        </>,
        <>{m.ch1_copy_intro()}</>,
        <>
          <h2>{m.ch1_copy_memo_heading()}</h2>
          <MemoList items={basic} shown={(item) => shows(requests[sent[0] ?? "book"].plan, item)} />
          <Next onClick={() => go("predict")}>{m.ch1_copy_next_button()}</Next>
        </>,
      );
    case "decide":
      return scene(
        4,
        <>
          {m.ch1_decide_title_lead()}
          <br />
          <mark>{m.ch1_decide_title_mark()}</mark>
        </>,
        <>{m.ch1_decide_intro()}</>,
        <>
          <h2>{m.ch1_decide_code_heading()}</h2>
          <PlanCode plan={adopted ?? "daily"} />
          <p>{m.ch1_code_meaning_sentence({ meaning: meaning(adopted ?? "daily") })}</p>
          <Next onClick={() => go("changes", { used: true })}>{m.ch1_decide_use_button()}</Next>
          <Button variant="secondary" onClick={() => go("changes", { used: false })}>
            {m.ch1_decide_not_yet_button()}
          </Button>
        </>,
      );
    case "changes":
      return scene(
        4,
        used ? (
          <>
            {m.ch1_changes_used_title_lead()}
            <br />
            <mark>{m.ch1_changes_used_title_mark()}</mark>
          </>
        ) : (
          <>
            {m.ch1_changes_kept_title_lead()}
            <br />
            <mark>{m.ch1_changes_kept_title_mark()}</mark>
          </>
        ),
        sent.length > 1 ? m.ch1_changes_intro_multiple() : m.ch1_changes_intro_single(),
        <>
          <h2>{m.ch1_memo_heading()}</h2>
          <MemoList
            items={basic}
            {...(used && adopted && { shown: (item) => shows(adopted, item) })}
          />
          <h2>
            {sent.length > 1
              ? m.ch1_changes_history_heading_multiple()
              : m.ch1_changes_history_heading_single()}
          </h2>
          {sent.map((id) => (
            <div key={id}>
              <Said request={id} />
              <PlanCode plan={requests[id].plan} />
            </div>
          ))}
          <Next onClick={() => go("lab")}>{m.ch1_changes_lab_button()}</Next>
          <Button variant="text" onClick={() => go("end")}>
            {m.ch1_review_chapter_button()}
          </Button>
        </>,
      );
    case "lab":
      return scene(
        4,
        <>
          {m.ch1_lab_title_lead()}
          <br className="hidden phone:inline" />
          <mark>{m.ch1_lab_title_mark()}</mark>
        </>,
        <>{m.ch1_lab_intro()}</>,
        <Lab done={() => go("own")} />,
      );
    case "own":
      return scene(
        4,
        <>
          {m.ch1_own_title_lead()}
          <br />
          <mark>{m.ch1_own_title_mark()}</mark>
        </>,
        <>{m.ch1_own_intro()}</>,
        <>
          <Own done={() => go("end")} />
          <Button variant="text" onClick={() => go("end")}>
            {m.ch1_review_chapter_button()}
          </Button>
        </>,
      );
    case "end":
      return scene(
        4,
        <>
          {m.ch1_end_title_lead()}
          <br />
          <mark>{m.ch1_end_title_mark()}</mark>
        </>,
        sent[0] === "everyday" ? m.ch1_end_intro_everyday() : m.ch1_end_intro_book(),
        <>
          <h2>{m.ch1_end_next_heading()}</h2>
          <p>{m.ch1_end_tip()}</p>
          <p>{m.ch1_end_next_chapter()}</p>
          <NextChapter id="files" />
        </>,
      );
    case "memo":
      return scene(
        1,
        <>
          {m.ch1_memo_title_lead()}
          <br />
          <mark>{m.ch1_memo_title_mark()}</mark>
        </>,
        <>{m.ch1_memo_intro()}</>,
        <>
          <SheetTitle>
            <h2>{m.ch1_memo_heading()}</h2>
            <Badge>{m.ch1_memo_badge()}</Badge>
          </SheetTitle>
          <MemoList items={basic} />
          <Next onClick={() => go("ask")}>{m.ch1_memo_next_button()}</Next>
        </>,
      );
    default:
      return step satisfies never;
  }
}
