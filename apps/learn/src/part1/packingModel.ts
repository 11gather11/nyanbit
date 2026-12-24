export type View = "全部" | "残り";
export type Treatment = "broken" | "hide" | "delete";
type PackingItem = "鍵" | "財布" | "傘";
type Entry = { item: PackingItem; packed: boolean };

export function packedItems(rule: Treatment, marked: boolean, view: View): Entry[] {
  const list: Entry[] = [
    { item: "鍵", packed: true },
    { item: "財布", packed: false },
  ];
  if (!marked || rule !== "delete") list.push({ item: "傘", packed: marked });
  if (view === "全部") return list;
  return list.filter((entry) => !entry.packed || (rule === "broken" && entry.item === "傘"));
}

export function meetsRequest(rule: Treatment) {
  const remaining = packedItems(rule, true, "残り");
  const record = packedItems(rule, true, "全部");
  return (
    remaining.length === 1 &&
    remaining[0]?.item === "財布" &&
    record.some((entry) => entry.item === "傘" && entry.packed)
  );
}
