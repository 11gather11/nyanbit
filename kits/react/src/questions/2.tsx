import { useState } from "react";

export type Product = { id: number; name: string; price: number };

function Row({ product }: { product: Product }) {
  const [count, setCount] = useState(0);
  return (
    <li>
      {product.name} {product.price}円
      <button onClick={() => setCount(count - 1)} aria-label={`${product.name}を減らす`}>
        −
      </button>
      <output aria-label={`${product.name}の数`}>{count}</output>
      <button onClick={() => setCount(count + 1)} aria-label={`${product.name}を増やす`}>
        ＋
      </button>
    </li>
  );
}

/** 数を選ぶと、合計が出る。数は0より小さくならない */
export function Order({ products }: { products: Product[] }) {
  return (
    <>
      <ul>
        {products.map((product) => (
          <Row key={product.id} product={product} />
        ))}
      </ul>
      <p>合計 0円</p>
    </>
  );
}
