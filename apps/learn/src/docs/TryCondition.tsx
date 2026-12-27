import { m } from "$paraglide/messages";
import { useState } from "react";

import { basic, code, shows, type Item, type Plan } from "../chapters/tomorrow/model";
import { Choices, Output, Practice, Press, Step } from "./practice";

const everything: readonly Item[] = [...basic, { name: "ハンカチ", when: "今日だけ" }];
const plans = { name: ["本"], when: "daily" } as const satisfies Record<string, Plan>;

export function TryCondition() {
  const [looksAt, look] = useState<keyof typeof plans>("name");
  const [items, setItems] = useState(everything);
  const plan = plans[looksAt];
  const flip = ({ name, when }: Item) =>
    setItems(
      items.map((item) =>
        item.name === name ? { name, when: when === "毎日" ? "今日だけ" : "毎日" } : item,
      ),
    );
  const shown = items.filter((item) => shows(plan, item)).map((item) => item.name);
  return (
    <Practice label={m.docs_condition_label()}>
      <div className="grid gap-3 p-4">
        <Choices
          title={m.docs_condition_step1()}
          options={[
            { value: "name", label: m.docs_condition_plan_name() },
            { value: "when", label: m.docs_condition_plan_when() },
          ]}
          value={looksAt}
          choose={look}
        />
        <Output>
          <code>
            {"items.filter(item => "}
            <mark className="bg-primary/15 text-inherit">{code(plan).join(" ")}</mark>
            {")"}
          </code>
        </Output>
      </div>
      <Step title={m.docs_condition_step2()}>
        <table className="w-full text-left">
          <thead className="text-muted-foreground">
            <tr>
              <th className="py-1 font-normal">{m.docs_condition_column_item()}</th>
              <th className="font-normal">{m.docs_condition_column_when()}</th>
              <th className="font-normal">{m.docs_condition_column_memo()}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr className="border-t border-border" key={item.name}>
                <th className="py-1 font-medium">{item.name}</th>
                <td className="py-1">
                  <Press
                    aria-label={m.docs_condition_flip({ item: item.name, when: item.when })}
                    onClick={() => flip(item)}
                  >
                    {item.when} <span aria-hidden>⇄</span>
                  </Press>
                </td>
                <td className={shows(plan, item) ? "font-semibold text-primary" : ""}>
                  {shows(plan, item) ? m.docs_condition_shown() : m.docs_condition_hidden()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p aria-live="polite">
          {m.docs_condition_result({ items: shown.join("、") || m.docs_condition_none() })}
        </p>
      </Step>
    </Practice>
  );
}
