import { m } from "$paraglide/messages";
import { useState } from "react";

import { packedItems, type View } from "../part1/packingModel";
import { Choices, Practice, Press, Step } from "./practice";

export function TryUmbrella() {
  const [marked, mark] = useState(false);
  /** イでは、一度でも印を付けると記録がなくなる。印を外しても戻らない */
  const [deleted, setDeleted] = useState(false);
  const [view, look] = useState<View>("残り");
  const copies = [
    { rule: "hide", used: marked, label: m.docs_umbrella_hide() },
    { rule: "delete", used: deleted, label: m.docs_umbrella_delete() },
  ] as const;
  return (
    <Practice label={m.docs_umbrella_label()}>
      <Step title={m.docs_umbrella_step1()}>
        <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2">
          <input
            className="size-4 accent-primary"
            type="checkbox"
            checked={marked}
            onChange={() => {
              mark(!marked);
              setDeleted(true);
            }}
          />
          {m.docs_umbrella_mark()}
        </label>
      </Step>
      <div className="p-4">
        <Choices
          title={m.docs_umbrella_step2()}
          options={[
            { value: "残り", label: "残り" },
            { value: "全部", label: "全部" },
          ]}
          value={view}
          choose={look}
        />
      </div>
      <Step title={m.docs_umbrella_step3()}>
        <div className="grid gap-3 sm:grid-cols-2" aria-live="polite">
          {copies.map(({ rule, used, label }) => (
            <div className="rounded-button border border-border p-3" key={rule}>
              <p className="mb-2 font-semibold">{label}</p>
              <ul>
                {packedItems(rule, used, view).map(({ item, packed }) => (
                  <li className="flex justify-between border-t border-border py-2" key={item}>
                    <span>{item}</span>
                    <span className="text-muted-foreground">
                      {packed ? m.docs_umbrella_packed() : m.docs_umbrella_unpacked()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div>
          <Press
            onClick={() => {
              mark(false);
              setDeleted(false);
            }}
            disabled={!deleted}
          >
            {m.docs_umbrella_reset()}
          </Press>
        </div>
      </Step>
    </Practice>
  );
}
