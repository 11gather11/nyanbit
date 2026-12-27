import { m } from "$paraglide/messages";
import { useReducer } from "react";

import { headings, newDesk, operate } from "../chapters/run/desk";
import { Choices, Output, Practice, Press, Step } from "./practice";

export function TryDesk() {
  const [{ running, draft, file, tab }, act] = useReducer(operate, newDesk());
  const page = {
    empty: m.docs_desk_empty(),
    refused: m.docs_desk_refused(),
  };
  return (
    <Practice label={m.docs_desk_label()}>
      <Step title={m.docs_desk_server()}>
        <Output>{running ? m.docs_desk_running() : m.docs_desk_stopped()}</Output>
        <div>
          <Press onClick={() => act({ type: running ? "stop" : "run" })}>
            {running ? m.docs_desk_stop() : m.docs_desk_run()}
          </Press>
        </div>
      </Step>
      <Step title={m.docs_desk_browser()}>
        <div className="rounded-button border border-border bg-background p-4" role="status">
          {tab === "empty" || tab === "refused" ? (
            page[tab]
          ) : (
            <>
              <p className="text-title font-semibold">{tab}</p>
              <p>{m.docs_desk_items()}</p>
            </>
          )}
        </div>
        <div>
          <Press onClick={() => act({ type: "load" })}>
            {tab === "empty" ? m.docs_desk_open() : m.docs_desk_reload()}
          </Press>
        </div>
      </Step>
      <Step title={m.docs_desk_file()}>
        <Output>
          {"<h1>"}
          <mark className="bg-primary/15 text-inherit">{draft}</mark>
          {"</h1>"}
        </Output>
        <Choices
          title={m.docs_desk_write()}
          options={headings.map((heading) => ({ value: heading, label: heading }))}
          value={draft}
          choose={(to) => act({ type: "write", to })}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Press onClick={() => act({ type: "save" })} disabled={draft === file}>
            {m.docs_desk_save()}
          </Press>
          <span className="text-caption text-muted-foreground" role="status">
            {draft === file ? m.docs_desk_saved() : m.docs_desk_unsaved()}
          </span>
        </div>
      </Step>
    </Practice>
  );
}
