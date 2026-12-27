import { m } from "$paraglide/messages";
import { useReducer } from "react";

import { changed, record, type Changed, type Place } from "./history";
import { Practice, Press, Step } from "./practice";

const files: readonly { file: Changed; about: () => string }[] = [
  { file: "index.html", about: m.docs_history_heading },
  { file: "style.css", about: m.docs_history_color },
];
const places: readonly { place: Place; title: () => string }[] = [
  { place: "work", title: m.docs_history_work },
  { place: "stage", title: m.docs_history_stage },
  { place: "recorded", title: m.docs_history_recorded },
];

export function TryHistory() {
  const [history, act] = useReducer(record, changed);
  const inside = (place: Place) => files.filter(({ file }) => history[file] === place);
  return (
    <Practice label={m.docs_history_label()}>
      {places.map(({ place, title }) => (
        <Step key={place} title={title()}>
          {inside(place).length === 0 && (
            <p className="text-muted-foreground">{m.docs_history_none()}</p>
          )}
          <ul className="grid gap-3">
            {inside(place).map(({ file, about }) => (
              <li className="flex flex-wrap items-center gap-2" key={file}>
                <span className="min-w-52 grow">
                  {file}　{about()}
                </span>
                {place === "work" && (
                  <>
                    <Press
                      aria-label={m.docs_history_do({ file, action: m.docs_history_add() })}
                      onClick={() => act({ type: "stage", file })}
                    >
                      {m.docs_history_add()}
                    </Press>
                    <Press
                      aria-label={m.docs_history_do({ file, action: m.docs_history_discard() })}
                      onClick={() => act({ type: "discard", file })}
                    >
                      {m.docs_history_discard()}
                    </Press>
                  </>
                )}
                {place === "stage" && (
                  <Press
                    aria-label={m.docs_history_do({ file, action: m.docs_history_remove() })}
                    onClick={() => act({ type: "unstage", file })}
                  >
                    {m.docs_history_remove()}
                  </Press>
                )}
              </li>
            ))}
          </ul>
          {place === "stage" && (
            <div>
              <Press
                main
                disabled={inside("stage").length === 0}
                onClick={() => act({ type: "commit" })}
              >
                {m.docs_history_commit()}
              </Press>
            </div>
          )}
        </Step>
      ))}
      <Step title={m.docs_history_now()}>
        <p aria-live="polite">
          {m.docs_history_result({
            heading:
              history["index.html"] === "gone"
                ? m.docs_history_heading_old()
                : m.docs_history_heading_new(),
            color:
              history["style.css"] === "gone"
                ? m.docs_history_color_old()
                : m.docs_history_color_new(),
          })}
        </p>
        <div>
          <Press onClick={() => act({ type: "reset" })}>{m.docs_history_reset()}</Press>
        </div>
      </Step>
    </Practice>
  );
}
