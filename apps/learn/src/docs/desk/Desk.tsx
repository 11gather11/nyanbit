import { m } from "$paraglide/messages";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Practice, Step } from "../practice";
import { firstDay, monday, advance, plans, type Plan, type Status, type Ticket } from "./tickets";

const statusLabel: Record<Status, () => string> = {
  open: m.desk_status_open,
  working: m.desk_status_working,
  done: m.desk_status_done,
};
type Request = Exclude<Plan, "none">;
const ask: Record<Request, () => string> = {
  urgent: m.desk_ask_urgent,
  hide: m.desk_ask_hide,
  rest: m.desk_ask_rest,
};
const reply: Record<Request, () => string> = {
  urgent: m.desk_reply_urgent,
  hide: m.desk_reply_hide,
  rest: m.desk_reply_rest,
};
const look: Record<Request, () => string> = {
  urgent: m.desk_look_urgent,
  hide: m.desk_look_hide,
  rest: m.desk_look_rest,
};

/** 最初の体験。使う、困る、AIに頼む、確かめる、頼み直す */
export function Desk() {
  const [busy, setBusy] = useState(false);
  const [tickets, setTickets] = useState(firstDay);
  const [plan, setPlan] = useState<Plan>("none");
  const added = tickets.length > firstDay.length;
  const finished = tickets.some(({ status }) => status === "done");
  return (
    <Practice label={m.desk_label()}>
      <Step title={busy ? m.desk_monday() : m.desk_first()}>
        {!busy && (
          <ul className="grid gap-1">
            <Goal done={added}>{m.desk_goal_add()}</Goal>
            <Goal done={finished}>{m.desk_goal_done()}</Goal>
          </ul>
        )}
        {busy && plan === "none" && <p>{m.desk_monday_task()}</p>}
        <List tickets={plans[plan](tickets)} change={(id) => setTickets(advance(tickets, id))} />
        {!busy && (
          <NewTicket
            add={(title, urgent) =>
              setTickets([...tickets, { id: tickets.length + 1, title, urgent, status: "open" }])
            }
          />
        )}
        {!busy && added && finished && (
          <div>
            <Button
              onClick={() => {
                setBusy(true);
                setTickets(monday);
              }}
            >
              {m.desk_to_monday()}
            </Button>
          </div>
        )}
      </Step>
      {busy && <AskAI plan={plan} choose={setPlan} />}
    </Practice>
  );
}

function Goal({ done, children }: { done: boolean; children: string }) {
  return (
    <li>
      {done ? m.desk_goal_yes() : m.desk_goal_no()}
      {children}
    </li>
  );
}

export function List({
  tickets,
  change,
}: {
  tickets: readonly Ticket[];
  change: (id: number) => void;
}) {
  return (
    <ul className="divide-y divide-border border border-border">
      {tickets.map(({ id, title, urgent, status }) => (
        <li className="flex items-center justify-between gap-3 px-3 py-1" key={id}>
          <span className={status === "done" ? "text-muted-foreground line-through" : undefined}>
            {urgent && <b className="me-2 text-destructive">{m.desk_urgent()}</b>}
            {title}
          </span>
          <Button
            variant="outline"
            aria-label={m.desk_change({ title, status: statusLabel[status]() })}
            onClick={() => change(id)}
          >
            {statusLabel[status]()}
          </Button>
        </li>
      ))}
    </ul>
  );
}

function NewTicket({ add }: { add: (title: string, urgent: boolean) => void }) {
  const [title, setTitle] = useState("");
  const [urgent, setUrgent] = useState(false);
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Label className="grow" layout="above">
        {m.desk_new()}
        <Input
          maxLength={40}
          placeholder={m.desk_new_example()}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </Label>
      <Label>
        <Checkbox checked={urgent} onCheckedChange={setUrgent} />
        {m.desk_urgent()}
      </Label>
      <Button
        variant="outline"
        disabled={title.trim() === ""}
        onClick={() => {
          add(title.trim(), urgent);
          setTitle("");
          setUrgent(false);
        }}
      >
        {m.desk_send()}
      </Button>
    </div>
  );
}

function AskAI({ plan, choose }: { plan: Plan; choose: (plan: Plan) => void }) {
  const choices: readonly Request[] = plan === "none" ? ["urgent"] : ["hide", "rest"];
  return (
    <>
      <Step title={plan === "none" ? m.desk_ask() : m.desk_ask_again()}>
        <div className="flex flex-wrap gap-2">
          {choices.map((choice) => (
            <Button
              variant={plan === "none" ? "default" : "outline"}
              key={choice}
              onClick={() => choose(choice)}
            >
              {ask[choice]()}
            </Button>
          ))}
          {plan !== "none" && (
            <Button variant="outline" onClick={() => choose("none")}>
              {m.desk_ask_reset()}
            </Button>
          )}
        </div>
      </Step>
      {plan !== "none" && (
        <div className="grid gap-3 p-4" role="status">
          <p>
            <b className="me-2">{m.desk_ai()}</b>
            {reply[plan]()}
          </p>
          <p className="bg-muted p-3">{look[plan]()}</p>
        </div>
      )}
    </>
  );
}
