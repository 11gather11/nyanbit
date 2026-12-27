export type Item = { id: number; name: string; count: number };

/** 在庫の一覧。min 以下なら「（残りわずか）」を付ける。1つもなければ「在庫はありません」 */
export function StockList({ items, min }: { items: Item[]; min: number }) {
  if (items.length === 0) return <p>在庫はありません</p>;
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          {item.name} {item.count}個{item.count <= min && "（残りわずか）"}
        </li>
      ))}
    </ul>
  );
}
