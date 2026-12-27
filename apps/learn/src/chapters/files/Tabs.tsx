import { m } from "$paraglide/messages";
import { CloudSun, LibraryBig, Notebook, RotateCw } from "lucide-react";
import { useState } from "react";

import { Next, Notice } from "../../Frame";

const tabs = [
  {
    label: m.ch2_tab_weather_label,
    address: "weather",
    image: CloudSun,
    content: m.ch2_tab_weather_content,
  },
  {
    label: m.ch2_tab_memo_label,
    address: "memo",
    image: Notebook,
    content: m.ch2_tab_memo_content,
  },
  {
    label: m.ch2_tab_library_label,
    address: "library",
    image: LibraryBig,
    content: m.ch2_tab_library_content,
  },
] as const;
export function TabPractice({ done }: { done: () => void }) {
  const [index, select] = useState(2);
  const [pressed, setPressed] = useState(false);
  const active = tabs[index] ?? tabs[2];
  return (
    <>
      <h2>{m.ch2_tabs_heading()}</h2>
      <p>
        {m.ch2_tabs_intro_before()}
        <strong>{m.ch2_tabs_intro_term()}</strong>
        {m.ch2_tabs_intro_after()}
      </p>
      <div className="browser">
        <div className="tabs">
          {tabs.map(({ address, label }, i) => (
            <button
              key={address}
              aria-pressed={i === index}
              onClick={() => {
                select(i);
                setPressed(true);
              }}
            >
              {label()}
            </button>
          ))}
        </div>
        <div className="address">
          <RotateCw size={15} aria-hidden />
          https://{active.address}.example/
        </div>
        <div className="site">
          <active.image aria-hidden size={28} />
          {active.content()}
        </div>
      </div>
      {active.address === "memo" ? (
        <>
          <Notice good>
            {m.ch2_tabs_opened_before()}
            <strong>{m.ch2_tabs_opened_term()}</strong>
            {m.ch2_tabs_opened_after()}
          </Notice>
          <Next onClick={done}>{m.ch2_tabs_next()}</Next>
        </>
      ) : pressed ? (
        <Notice>{m.ch2_tabs_wrong({ label: active.label() })}</Notice>
      ) : null}
      <small>{m.ch2_tabs_disclaimer()}</small>
    </>
  );
}
