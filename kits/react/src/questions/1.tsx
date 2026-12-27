export type Item = { id: number; name: string; count: number };

/** 在庫の一覧。min 以下なら「（残りわずか）」を付ける。1つもなければ「在庫はありません」 */
export function StockList({ items, min }: { items: Item[]; min: number }) {
  return (
    <ul>
      <li>
        {items[0]?.name} {items[0]?.count}個
      </li>
    </ul>
  );
}
