import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import { StockList } from "./questions/1.tsx";
import { Order } from "./questions/2.tsx";
import { Request } from "./questions/3.tsx";
import { Search } from "./questions/4.tsx";
import { Checklist } from "./questions/5.tsx";
import { Detail } from "./questions/6.tsx";

const later = <T,>(value: T, ms: number) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

function Six() {
  const [id, setId] = useState(2);
  return (
    <>
      <button onClick={() => setId(1)}>1番（返事が遅い）</button>
      <button onClick={() => setId(2)}>2番（返事が速い）</button>
      <button onClick={() => setId(3)}>3番（失敗する）</button>
      <Detail
        id={id}
        load={async (asked) => {
          await later(null, asked === 1 ? 2000 : 300);
          if (asked === 3) throw new Error("つながりません");
          return { title: `${asked}番の依頼` };
        }}
      />
    </>
  );
}

/** 1回目は失敗し、2回目からうまくいく。ほかの問題から戻ると、また1回目から */
function Three() {
  const tries = useRef(0);
  return (
    <Request
      add={async () => {
        await later(null, 1000);
        tries.current += 1;
        return tries.current > 1;
      }}
    />
  );
}

const questions = [
  <StockList
    min={3}
    items={[
      { id: 1, name: "コピー用紙", count: 2 },
      { id: 2, name: "封筒", count: 40 },
    ]}
  />,
  <Order
    products={[
      { id: 1, name: "お弁当", price: 500 },
      { id: 2, name: "お茶", price: 150 },
    ]}
  />,
  <Three />,
  <Search names={["会議室の鍵", "倉庫の鍵", "台車"]} />,
  <Checklist
    first={[
      { id: 1, name: "電気を消す" },
      { id: 2, name: "鍵を閉める" },
      { id: 3, name: "窓を閉める" },
    ]}
  />,
  <Six />,
];

/** 問題の画面を、1つずつ出す。ここは変えなくてよい */
function App() {
  const [number, setNumber] = useState(1);
  return (
    <main>
      <nav>
        {questions.map((_, index) => (
          <button
            key={index}
            onClick={() => setNumber(index + 1)}
            aria-pressed={number === index + 1}
          >
            {index + 1}
          </button>
        ))}
      </nav>
      <h1>{number}問目</h1>
      <div key={number}>{questions[number - 1]}</div>
    </main>
  );
}

const root = document.querySelector("#root");
if (!root) throw new Error("index.html に #root がありません");
createRoot(root).render(<App />);
