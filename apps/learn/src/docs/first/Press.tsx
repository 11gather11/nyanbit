import { m } from "$paraglide/messages";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import { List } from "../desk/Desk";
import { firstDay, advance } from "../desk/tickets";
import { Practice, Step } from "../practice";
import { Feedback } from "./Fill";

/** 押すだけで進む、最初の練習 */
export function PressTicket() {
  const [tickets, setTickets] = useState(firstDay);
  const target = tickets[0];
  const done = target?.status === "done";
  return (
    <Practice label={m.first_press_label()}>
      <Step title={m.first_press_goal({ title: target?.title ?? "" })}>
        <List tickets={tickets} change={(id) => setTickets(advance(tickets, id))} />
        <Feedback done={done}>
          {done ? m.first_press_done() : target?.status === "working" && m.first_press_again()}
        </Feedback>
      </Step>
    </Practice>
  );
}

/** ページを下まで動かせたことを、本人が確かめるボタン */
export function Reached() {
  const [done, setDone] = useState(false);
  return (
    <Practice label={m.first_reached_label()}>
      <Step title={m.first_reached_label()}>
        <div>
          <Button onClick={() => setDone(true)}>{m.first_reached()}</Button>
        </div>
        <Feedback done={done}>{done && m.first_done()}</Feedback>
      </Step>
    </Practice>
  );
}
