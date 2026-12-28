import tickets from "../../../content/desk.json" with { type: "json" };

export type Status = "open" | "working" | "done";
export type Ticket = { id: number; title: string; urgent: boolean; status: Status };

const statuses: readonly Status[] = ["open", "working", "done"];
const read = (rows: typeof tickets.first): readonly Ticket[] =>
  rows.map((row) => ({
    ...row,
    status: statuses.find((status) => status === row.status) ?? "open",
  }));

export const firstDay = read(tickets.first);
export const monday = read(tickets.monday);
const next: Record<Status, Status> = { open: "working", working: "done", done: "open" };
/** ボタンを押した依頼だけを、次の状態へ進める */
export const advance = (rows: readonly Ticket[], id: number): readonly Ticket[] => {
  const at = rows.findIndex((row) => row.id === id);
  const row = rows[at];
  return row ? rows.with(at, { ...row, status: next[row.status] }) : rows;
};

/** AIに頼んだ文ごとの、一覧の作り方 */
export const plans = {
  none: (rows: readonly Ticket[]) => rows,
  urgent: (rows: readonly Ticket[]) => rows.toSorted((a, b) => Number(b.urgent) - Number(a.urgent)),
  hide: (rows: readonly Ticket[]) =>
    rows
      .filter((row) => row.status !== "done")
      .toSorted((a, b) => Number(b.urgent) - Number(a.urgent)),
  rest: (rows: readonly Ticket[]) =>
    rows.toSorted(
      (a, b) =>
        Number(a.status === "done") - Number(b.status === "done") ||
        Number(b.urgent) - Number(a.urgent),
    ),
} satisfies Record<string, (rows: readonly Ticket[]) => readonly Ticket[]>;
export type Plan = keyof typeof plans;
