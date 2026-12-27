export type View = "全部" | "残り";
type Treatment = "hide" | "delete";
type PackingItem = "鍵" | "財布" | "傘";
type Entry = { item: PackingItem; packed: boolean };

export function packedItems(rule: Treatment, marked: boolean, view: View): Entry[] {
  const list: Entry[] = [
    { item: "鍵", packed: true },
    { item: "財布", packed: false },
  ];
  if (!marked || rule !== "delete") list.push({ item: "傘", packed: marked });
  if (view === "全部") return list;
  return list.filter((entry) => !entry.packed);
}
