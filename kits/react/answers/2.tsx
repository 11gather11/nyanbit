import { useState } from "react";

export type Product = { id: number; name: string; price: number };

function Row({
  product,
  count,
  change,
}: {
  product: Product;
  count: number;
  change: (count: number) => void;
}) {
  return (
    <li>
      {product.name} {product.price}円
      <button
        onClick={() => change(count - 1)}
        disabled={count === 0}
        aria-label={`${product.name}を減らす`}
      >
        −
      </button>
      <output aria-label={`${product.name}の数`}>{count}</output>
      <button onClick={() => change(count + 1)} aria-label={`${product.name}を増やす`}>
        ＋
      </button>
    </li>
  );
}

/** 数を選ぶと、合計が出る。数は0より小さくならない */
export function Order({ products }: { products: Product[] }) {
  const [counts, setCounts] = useState<Record<number, number>>({});
  let total = 0;
  for (const product of products) total += product.price * (counts[product.id] ?? 0);
  return (
    <>
      <ul>
        {products.map((product) => (
          <Row
            key={product.id}
            product={product}
            count={counts[product.id] ?? 0}
            change={(count) => setCounts({ ...counts, [product.id]: count })}
          />
        ))}
      </ul>
      <p>合計 {total}円</p>
    </>
  );
}
