import { m } from "$paraglide/messages";
import { Laptop, Monitor, PanelsTopLeft } from "lucide-react";
import type { ReactNode } from "react";
import * as v from "valibot";

import { Answer } from "@/components/answer";
import { Choices } from "@/components/sheet";
import { Button } from "@/components/ui/button";

import settings from "../../../../../docs/curriculum/part-2/nyanbit-memo/package.json?raw";
import { Frame, Hint, Next } from "../../Frame";
import { device } from "../../part1/Computer";
import { useChapter } from "../../progress";
import { chapter } from "./chapter";
import { headings, newDesk, operate } from "./desk";
import { next, OnComputer } from "./OnComputer";
import { Screen } from "./Screen";

const state = v.strictObject({ os: device, heading: v.picklist(headings) });
const initial: v.InferOutput<typeof state> = { os: "screen", heading: "明日のかばん" };

const script = '"dev": "node server.js"';
const [before = "", after = ""] = settings.trim().split(script);

const isForComputer = (step: string) => ["tools", "receive", "open"].includes(step);

export default function Run() {
  const nav = useChapter(chapter, state, initial);
  const { go, data } = nav;
  const { os, heading } = data;
  const onScreen = os === "screen";
  // 画面で練習する人には、PCだけの手順がない。前の記録をたどって来たら、練習する場所を選び直してもらう
  const step = onScreen && isForComputer(nav.step) ? "start" : nav.step;

  const running = operate(newDesk(), { type: "run" });
  const opened = operate(running, { type: "load" });
  const saved = { ...opened, draft: heading, file: heading };
  const reloaded = operate(saved, { type: "load" });
  const stopped = operate(reloaded, { type: "stop" });

  function scene(stage: number, title: ReactNode, intro: ReactNode, content: ReactNode) {
    return (
      <Frame
        nav={nav}
        stage={stage}
        title={title}
        intro={intro}
        pictureOnPhone={step === "start" || step === "end"}
      >
        {content}
        {!onScreen && step !== "start" && step !== "end" && (
          <Hint title={m.ch4_fallback_hint_title()}>
            <Button
              variant="text"
              onClick={() =>
                stage === 1 ? go("script", { os: "screen" }) : nav.change({ os: "screen" })
              }
            >
              {m.ch4_fallback_switch()}
            </Button>
          </Hint>
        )}
      </Frame>
    );
  }

  switch (step) {
    case "start":
      return scene(
        1,
        <>
          {m.ch4_start_title_lead()}
          <br />
          <mark>{m.ch4_start_title_mark()}</mark>
        </>,
        <>{m.ch4_start_intro()}</>,
        <>
          <h2>{m.ch4_start_question()}</h2>
          <Choices>
            <Button variant="secondary" onClick={() => go("tools", { os: "Windows" })}>
              <Monitor aria-hidden size={20} />
              Windows
            </Button>
            <Button variant="secondary" onClick={() => go("tools", { os: "Mac" })}>
              <Laptop aria-hidden size={20} />
              Mac
            </Button>
          </Choices>
          <Button onClick={() => go("script", { os: "screen" })}>
            <PanelsTopLeft aria-hidden size={20} />
            {m.ch4_start_on_screen()}
          </Button>
          <small>{m.ch4_start_small()}</small>
        </>,
      );
    case "tools":
      return scene(
        1,
        <>
          {m.ch4_tools_title_lead()}
          <br />
          <mark>{m.ch4_tools_title_mark()}</mark>
        </>,
        <>{m.ch4_tools_intro()}</>,
        <>
          <h2>{m.ch4_tools_question()}</h2>
          <p>
            <strong>VS Code</strong>
            {m.ch4_tools_vscode_desc()}
            <a href="https://code.visualstudio.com/" target="_blank" rel="noreferrer">
              {m.ch4_tools_vscode_link()}
            </a>
          </p>
          <p>
            <strong>Node.js</strong>
            {m.ch4_tools_node_desc()}
            <a href="https://nodejs.org/ja/download" target="_blank" rel="noreferrer">
              {m.ch4_tools_node_link()}
            </a>
          </p>
          <p>{m.ch4_tools_permission()}</p>
          <Next onClick={() => go("receive")}>{m.ch4_tools_next()}</Next>
        </>,
      );
    case "receive":
      return scene(
        1,
        <>
          {m.ch4_receive_title_lead()}
          <br />
          <mark>{m.ch4_receive_title_mark()}</mark>
        </>,
        <>{m.ch4_receive_intro()}</>,
        !onScreen && <OnComputer step="receive" os={os} done={() => go(next[step])} />,
      );
    case "open":
      return scene(
        1,
        <>
          {m.ch4_open_title_lead()}
          <br />
          <mark>{m.ch4_open_title_mark()}</mark>
        </>,
        <>{m.ch4_open_intro()}</>,
        !onScreen && <OnComputer step="open" os={os} done={() => go(next[step])} />,
      );
    case "script":
      return scene(
        2,
        <>
          {m.ch4_script_title_lead()}
          <br />
          <mark>{m.ch4_script_title_mark()}</mark>
        </>,
        <>
          <strong>package.json</strong>
          {m.ch4_script_intro_after()}
        </>,
        <>
          <h2>{m.ch4_script_read_heading()}</h2>
          <pre className="code">
            {before}
            <mark>{script}</mark>
            {after}
          </pre>
          <p>{m.ch4_script_explain_dev()}</p>
          <h2>{m.ch4_script_question()}</h2>
          <Answer
            answers={{
              "server.js": null,
              "index.html": m.ch4_script_wrong_index(),
              "package.json": m.ch4_script_wrong_package(),
            }}
            explain={m.ch4_script_explain()}
            action={m.ch4_script_action()}
            done={() => go("run")}
          />
        </>,
      );
    case "run":
      return scene(
        2,
        <>
          {m.ch4_run_title_lead()}
          <br />
          <mark>{m.ch4_run_title_mark()}</mark>
        </>,
        <>
          <strong>{m.ch4_run_intro_term()}</strong>
          {m.ch4_run_intro_after()}
        </>,
        onScreen ? (
          <Screen from={newDesk()} tools={["terminal"]} goal={(desk) => desk.running}>
            {() => (
              <>
                <p>{m.ch4_run_screen_done()}</p>
                <Next onClick={() => go("browse")}>{m.ch4_run_screen_next()}</Next>
              </>
            )}
          </Screen>
        ) : (
          <OnComputer step="run" os={os} done={() => go(next[step])} />
        ),
      );
    case "browse":
      return scene(
        2,
        <>
          {m.ch4_browse_title_lead()}
          <br />
          <mark>{m.ch4_browse_title_mark()}</mark>
        </>,
        <>{m.ch4_browse_intro()}</>,
        onScreen ? (
          <Screen
            from={running}
            tools={["terminal", "browser"]}
            goal={(desk) => desk.tab === "明日の持ち物"}
          >
            {() => (
              <>
                <p>{m.ch4_browse_screen_done()}</p>
                <Next onClick={() => go("address")}>{m.ch4_browse_screen_next()}</Next>
              </>
            )}
          </Screen>
        ) : (
          <OnComputer step="browse" os={os} done={() => go(next[step])} />
        ),
      );
    case "address":
      return scene(
        2,
        <>
          {m.ch4_address_title_lead()}
          <br />
          <mark>{m.ch4_address_title_mark()}</mark>
        </>,
        <>{m.ch4_address_intro()}</>,
        <>
          <h2>{m.ch4_address_question()}</h2>
          <Answer
            answers={{
              [m.ch4_address_choice_opens()]: m.ch4_address_wrong_opens(),
              [m.ch4_address_choice_closed()]: null,
            }}
            explain={m.ch4_address_explain()}
            action={m.ch4_address_action()}
            done={() => go("edit")}
          />
        </>,
      );
    case "edit":
      return scene(
        3,
        <>
          {m.ch4_edit_title_lead()}
          <br />
          <mark>{m.ch4_edit_title_mark()}</mark>
        </>,
        <>
          <strong>index.html</strong>
          {m.ch4_edit_intro_after()}
        </>,
        onScreen ? (
          <Screen
            from={opened}
            tools={["editor", "page"]}
            goal={(desk) => desk.file !== "明日の持ち物"}
          >
            {(desk) => (
              <Next onClick={() => go("saved", { heading: desk.file })}>
                {m.ch4_pc_edit_next()}
              </Next>
            )}
          </Screen>
        ) : (
          <OnComputer step="edit" os={os} done={() => go(next[step])} />
        ),
      );
    case "saved":
      return scene(
        3,
        <>
          {m.ch4_saved_title_lead()}
          <br />
          <mark>{m.ch4_saved_title_mark()}</mark>
        </>,
        <>{onScreen ? m.ch4_saved_intro_screen() : m.ch4_saved_intro_pc()}</>,
        <>
          <h2>{m.ch4_saved_question()}</h2>
          <Answer
            answers={{
              [m.ch4_saved_choice_resave()]: m.ch4_saved_wrong_resave(),
              [m.ch4_saved_choice_reload()]: null,
              [m.ch4_saved_choice_restart()]: m.ch4_saved_wrong_restart(),
            }}
            explain={m.ch4_saved_explain()}
            action={m.ch4_saved_action()}
            done={() => go("reload")}
          />
        </>,
      );
    case "reload":
      return scene(
        3,
        <>
          {m.ch4_reload_title_lead()}
          <br />
          <mark>{m.ch4_reload_title_mark()}</mark>
        </>,
        <>{m.ch4_reload_intro()}</>,
        onScreen ? (
          <Screen from={saved} tools={["browser"]} goal={(desk) => desk.tab === heading}>
            {() => (
              <>
                <p>{m.ch4_reload_screen_done({ heading })}</p>
                <Next onClick={() => go("stop")}>{m.ch4_reload_screen_next()}</Next>
              </>
            )}
          </Screen>
        ) : (
          <OnComputer step="reload" os={os} done={() => go(next[step])} />
        ),
      );
    case "stop":
      return scene(
        4,
        <>
          {m.ch4_stop_title_lead()}
          <br />
          <mark>{m.ch4_stop_title_mark()}</mark>
        </>,
        <>{m.ch4_stop_intro()}</>,
        onScreen ? (
          <Screen from={reloaded} tools={["terminal", "page"]} goal={(desk) => !desk.running}>
            {() => <Next onClick={() => go("stale")}>{m.ch4_stop_screen_next()}</Next>}
          </Screen>
        ) : (
          <OnComputer step="stop" os={os} done={() => go(next[step])} />
        ),
      );
    case "stale":
      return scene(
        4,
        <>
          {m.ch4_stale_title_lead()}
          <br />
          <mark>{m.ch4_stale_title_mark()}</mark>
        </>,
        <>{m.ch4_stale_intro()}</>,
        <>
          <h2>{m.ch4_stale_question()}</h2>
          <Answer
            answers={{
              [m.ch4_stale_choice_visible()]: m.ch4_stale_wrong_visible(),
              [m.ch4_stale_choice_reload()]: null,
            }}
            explain={onScreen ? m.ch4_stale_explain_screen() : m.ch4_stale_explain_pc()}
            action={m.ch4_stale_action()}
            done={() => go("again")}
          />
        </>,
      );
    case "again":
      return scene(
        4,
        <>
          {m.ch4_again_title_lead()}
          <br />
          <mark>{m.ch4_again_title_mark()}</mark>
        </>,
        <>{m.ch4_again_intro()}</>,
        onScreen ? (
          <Screen
            from={operate(stopped, { type: "load" })}
            tools={["terminal", "browser"]}
            goal={(desk) => desk.running && desk.tab === heading}
          >
            {() => (
              <>
                <p>{m.ch4_again_screen_done({ heading })}</p>
                <Next onClick={() => go("end")}>{m.ch4_again_screen_next()}</Next>
              </>
            )}
          </Screen>
        ) : (
          <OnComputer step="again" os={os} done={() => go(next[step])} />
        ),
      );
    case "end":
      return scene(
        4,
        <>
          {m.ch4_end_title_lead()}
          <br />
          <mark>{m.ch4_end_title_mark()}</mark>
        </>,
        onScreen ? m.ch4_end_intro_screen() : m.ch4_end_intro_pc(),
        <>
          <h2>{m.ch4_end_checklist_heading()}</h2>
          <ol>
            <li>{m.ch4_end_checklist_1()}</li>
            <li>{m.ch4_end_checklist_2()}</li>
            <li>{m.ch4_end_checklist_3()}</li>
          </ol>
          <p>
            {m.ch4_end_next_chapter()}
            {!onScreen && m.ch4_end_stop_reminder()}
          </p>
          {onScreen && (
            <Button variant="secondary" onClick={() => go("start")}>
              {m.ch4_end_try_on_pc()}
            </Button>
          )}
        </>,
      );
    default:
      return step satisfies never;
  }
}
