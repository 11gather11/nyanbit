import { m } from "$paraglide/messages";
import { MessageCircle, UserRound } from "lucide-react";
import { useState } from "react";

import { SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { Next, Hint } from "../../Frame";
import { ObjectArt } from "../../part1/Items";
import { KitLink } from "../../part1/Kit";

export function Yui({ children }: { children: string }) {
  return (
    <div className="message">
      <div className="from">
        <span>
          <UserRound size={19} aria-hidden />
        </span>
        {m.ch3_interview_yui_name()}
      </div>
      <p>{children}</p>
    </div>
  );
}

export function Concern({ done }: { done: () => void }) {
  return (
    <>
      <Yui>{m.ch3_interview_concern_yui()}</Yui>
      <div className="items-line">
        <b>{m.ch3_interview_concern_remaining()}</b>
        <span className="mini-list">
          <span>
            <ObjectArt name="財布" />
            {m.ch3_interview_item_wallet()}
          </span>
          <span>
            <ObjectArt name="青い傘" />
            {m.ch3_interview_item_umbrella()}
          </span>
        </span>
      </div>
      <Next onClick={done}>{m.ch3_interview_concern_next()}</Next>
    </>
  );
}

export function Interview({ done }: { done: (withPerson: boolean) => void }) {
  const [question, write] = useState("");
  return (
    <>
      <h2>{m.ch3_interview_heading()}</h2>
      <p>{m.ch3_interview_lead()}</p>
      <label className="text-caption text-muted-foreground">
        {m.ch3_interview_question_label()}
        <textarea
          value={question}
          onChange={(e) => write(e.target.value)}
          rows={2}
          maxLength={180}
        />
      </label>
      <small>{m.ch3_interview_question_note()}</small>
      <Hint title={m.ch3_interview_hint_title()}>
        {m.ch3_interview_hint_before()}
        <strong>{m.ch3_interview_hint_emphasis()}</strong>
        {m.ch3_interview_hint_after()}
      </Hint>
      <Next onClick={() => done(false)}>{m.ch3_interview_next()}</Next>
      <Hint title={m.ch3_interview_pair_hint_title()}>
        {m.ch3_interview_pair_hint_body()}
        <KitLink />
        <Button variant="text" onClick={() => done(true)}>
          {m.ch3_interview_pair_done()}
        </Button>
      </Hint>
    </>
  );
}

const lines = [
  {
    id: "packing",
    ask: () => m.ch3_interview_line1_ask(),
    answer: () => m.ch3_interview_line1_answer(),
  },
  {
    id: "entrance",
    ask: () => m.ch3_interview_line2_ask(),
    answer: () => m.ch3_interview_line2_answer(),
  },
] as const;
export function Conversation({ done }: { done: () => void }) {
  const [spoken, set] = useState<number[]>([]);
  const both = spoken.length === lines.length;
  return (
    <>
      <SheetTitle>
        <h2>{m.ch3_interview_conv_heading()}</h2>
        <Badge>{m.ch3_interview_conv_badge()}</Badge>
      </SheetTitle>
      <div className="chat" role="log" aria-label={m.ch3_interview_conv_log_label()}>
        {spoken.map((i) => {
          const line = lines[i];
          return (
            line && (
              <div key={line.id}>
                <p className="your-line">{line.ask()}</p>
                <Yui>{line.answer()}</Yui>
              </div>
            )
          );
        })}
      </div>
      {!both && (
        <p>
          {spoken.length
            ? m.ch3_interview_conv_prompt_second()
            : m.ch3_interview_conv_prompt_first()}
        </p>
      )}
      {lines.map((line, i) =>
        spoken.includes(i) ? null : (
          <Button
            variant="secondary"
            align="start"
            key={line.id}
            onClick={() => set([...spoken, i])}
          >
            <MessageCircle aria-hidden size={17} />
            {line.ask()}
          </Button>
        ),
      )}
      {both && <Next onClick={done}>{m.ch3_interview_conv_next()}</Next>}
    </>
  );
}
