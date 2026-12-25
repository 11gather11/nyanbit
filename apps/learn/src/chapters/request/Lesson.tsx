import { m } from "$paraglide/messages";
import { useState, type ReactNode } from "react";
import * as v from "valibot";

import { Button } from "@/components/ui/button";

import { Frame, Next } from "../../Frame";
import { Consult } from "../../part1/AskAI";
import { device } from "../../part1/Computer";
import { useChapter } from "../../progress";
import { chapter } from "./chapter";
import {
  Compose,
  CompareWords,
  CopySentence,
  firstLine,
  PcSentence,
  sample,
  WriteWhere,
} from "./Draft";
import { Concern, Conversation, Interview } from "./Interview";
import { PhotoRequest, PhotoTrial } from "./Photos";
import { Reflection } from "./Reflection";
import { ChooseCopy, Inspect, Report, Reproduce, Rules, TakeOut, TwoCopies } from "./Repair";

const state = v.strictObject({
  withPerson: v.boolean(),
  route: device,
  useMine: v.boolean(),
  answer: v.picklist(["sample", "hide", "delete"]),
});
const initial: v.InferOutput<typeof state> = {
  withPerson: false,
  route: "screen",
  useMine: false,
  answer: "sample",
};

export default function RequestLesson() {
  const nav = useChapter(chapter, state, initial);
  const { data, go, step } = nav;
  const [draft, setDraft] = useState("");
  const [revision, setRevision] = useState<string>();
  const computer = data.route !== "screen";
  const recovering =
    (step === "read" || step === "check") && data.useMine && !draft && revision === undefined;
  function scene(stage: number, title: ReactNode, intro: ReactNode, content: ReactNode) {
    return (
      <Frame
        key={recovering ? "missing-draft" : "lesson"}
        nav={{
          ...nav,
          restart: () => {
            setDraft("");
            setRevision(undefined);
            nav.restart();
          },
        }}
        stage={stage}
        title={title}
        intro={intro}
      >
        {content}
      </Frame>
    );
  }
  function edit() {
    if (!draft && !computer) setDraft(firstLine);
    go("compose");
  }
  if (recovering)
    return scene(
      2,
      <>
        {m.ch3_scene_recover_title_before()}
        <br />
        <mark>{m.ch3_scene_recover_title_mark()}</mark>
      </>,
      <>{m.ch3_scene_recover_intro()}</>,
      <>
        <h2>{m.ch3_scene_recover_heading()}</h2>
        <p>{m.ch3_scene_recover_body()}</p>
        <Next onClick={edit}>{m.ch3_scene_recover_rewrite()}</Next>
        <Button variant="secondary" onClick={() => nav.change({ useMine: false })}>
          {m.ch3_scene_recover_use_sample()}
        </Button>
      </>,
    );
  switch (step) {
    case "start":
      return scene(
        1,
        <>
          {m.ch3_scene_start_title_before()}
          <br />
          <mark>{m.ch3_scene_start_title_mark()}</mark>
          {m.ch3_scene_start_title_after()}
        </>,
        <>{m.ch3_scene_start_intro()}</>,
        <Concern done={() => go("interview")} />,
      );
    case "interview":
      return scene(
        1,
        <>
          {m.ch3_scene_interview_title_before()}
          <br />
          <mark>{m.ch3_scene_interview_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_interview_intro()}</>,
        <Interview done={(withPerson) => go("dialogue", { withPerson })} />,
      );
    case "dialogue":
      return scene(
        1,
        <>
          {m.ch3_scene_dialogue_title_before()}
          <br />
          <mark>{m.ch3_scene_dialogue_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_dialogue_intro()}</>,
        <Conversation done={() => go("where")} />,
      );
    case "where":
      return scene(
        2,
        <>
          {m.ch3_scene_where_title_before()}
          <br />
          <mark>{m.ch3_scene_where_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_where_intro()}</>,
        <WriteWhere done={(route) => go("edit", { route })} />,
      );
    case "edit":
      return scene(
        2,
        <>
          {m.ch3_scene_edit_title_before()}
          <br />
          <mark>{m.ch3_scene_edit_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_edit_intro()}</>,
        data.route === "screen" ? (
          <CopySentence
            done={() => {
              if (!draft) setDraft(firstLine);
              go("compose");
            }}
          />
        ) : (
          <>
            <PcSentence
              os={data.route}
              done={() => {
                go("compose");
              }}
            />
            <Button variant="text" onClick={() => go("where")}>
              {m.ch3_scene_edit_switch_screen()}
            </Button>
          </>
        ),
      );
    case "compose":
      return scene(
        2,
        <>
          {m.ch3_scene_compose_title_before()}
          <br />
          <mark>{m.ch3_scene_compose_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_compose_intro()}</>,
        <Compose
          value={draft}
          setValue={setDraft}
          route={data.route}
          done={(sampleOnly) => {
            setRevision(undefined);
            go("read", { useMine: !sampleOnly });
          }}
        />,
      );
    case "read":
      return scene(
        2,
        <>
          {m.ch3_scene_read_title_before()}
          <br />
          <mark>{m.ch3_scene_read_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_read_intro()}</>,
        <CompareWords
          value={data.useMine ? draft : ""}
          edit={edit}
          done={(useMine) => {
            setRevision(undefined);
            go("check", { useMine });
          }}
        />,
      );
    case "check":
      return scene(
        2,
        <>
          {m.ch3_scene_check_title_before()}
          <br />
          <mark>{m.ch3_scene_check_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_check_intro()}</>,
        <Consult
          kind="packed"
          draft={revision ?? (data.useMine ? draft : sample)}
          onEdit={(text) => {
            setRevision(text);
            if (data.useMine) setDraft(text);
          }}
          onSample={() => go("problem", { answer: "sample" })}
          onAnswer={(answer) => {
            if (answer === "hide" || answer === "delete") go("problem", { answer });
          }}
        />,
      );
    case "problem":
      return scene(
        3,
        <>
          {m.ch3_scene_problem_title_before()}
          <br />
          <mark>{m.ch3_scene_problem_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_problem_intro()}</>,
        <Reproduce answer={data.answer} done={() => go("trial")} />,
      );
    case "trial":
      return scene(
        3,
        <>
          {m.ch3_scene_trial_title_before()}
          <br />
          <mark>{m.ch3_scene_trial_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_trial_intro()}</>,
        <TwoCopies done={() => go("inspect")} />,
      );
    case "inspect":
      return scene(
        3,
        <>
          {m.ch3_scene_inspect_title_before()}
          <br />
          <mark>{m.ch3_scene_inspect_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_inspect_intro()}</>,
        <Inspect done={() => go("choose")} />,
      );
    case "choose":
      return scene(
        3,
        <>
          {m.ch3_scene_choose_title_before()}
          <br />
          <mark>{m.ch3_scene_choose_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_choose_intro()}</>,
        <ChooseCopy done={() => go("rules")} />,
      );
    case "rules":
      return scene(
        3,
        <>
          {m.ch3_scene_rules_title_before()}
          <br />
          <mark>{m.ch3_scene_rules_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_rules_intro()}</>,
        <Rules answer={data.answer} done={() => go("remove")} />,
      );
    case "remove":
      return scene(
        3,
        <>
          {m.ch3_scene_remove_title_before()}
          <br />
          <mark>{m.ch3_scene_remove_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_remove_intro()}</>,
        <TakeOut done={() => go("report")} />,
      );
    case "report":
      return scene(
        3,
        <>
          {m.ch3_scene_report_title_before()}
          <br />
          <mark>{m.ch3_scene_report_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_report_intro()}</>,
        <Report done={() => go("photo")} />,
      );
    case "photo":
      return scene(
        4,
        <>
          {m.ch3_scene_photo_title_before()}
          <br />
          <mark>{m.ch3_scene_photo_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_photo_intro()}</>,
        <PhotoRequest done={() => go("hide")} />,
      );
    case "hide":
    case "removeOne":
      return scene(
        4,
        <>
          {m.ch3_scene_photo_trial_title_before()}
          <br />
          <mark>{m.ch3_scene_photo_trial_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_photo_trial_intro()}</>,
        <PhotoTrial
          want={step === "hide" ? "hide" : "remove"}
          done={() => go(step === "hide" ? "removeOne" : "end")}
        />,
      );
    case "end":
      return scene(
        4,
        <>
          {m.ch3_scene_end_title_before()}
          <br />
          <mark>{m.ch3_scene_end_title_mark()}</mark>
        </>,
        <>{m.ch3_scene_end_intro()}</>,
        <Reflection withPerson={data.withPerson} ai={data.answer !== "sample"} pc={computer} />,
      );
  }
}
