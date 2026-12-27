import { readdir } from "node:fs/promises";

import { open, run, table, type Row } from "./db.ts";

/** データを変える問題は、変えたあとの表を見せる。ほかの表や列も変わっていないかは、全部比べる */
const changed: Record<string, string> = { "11.sql": "products", "12.sql": "orders" };
const tables = {
  customers: "id",
  products: "id",
  orders: "id",
  order_lines: "order_id, product_id",
};

async function answerOf(folder: string, file: string) {
  const db = await open();
  try {
    const rows = await run(db, `${folder}/${file}`);
    const all: Record<string, unknown> = {};
    for (const [name, key] of Object.entries(tables)) {
      all[name] = table((await db.query<Row>(`select * from ${name} order by ${key}`)).rows);
    }
    const target = changed[file];
    // 変える前に select で確かめているときは、その結果を見せる
    const shown = rows ? table(rows) : target ? all[target] : [];
    return { shown, answer: target ? all : { shown, all } };
  } finally {
    await db.close();
  }
}

const wanted = process.argv[2]?.padStart(2, "0");
const files = (await readdir("questions")).filter((file) => !wanted || file === `${wanted}.sql`);
let passed = 0;
for (const file of files.toSorted()) {
  const want = await answerOf("answers", file);
  const got = await answerOf("questions", file).catch((error: Error) => error);
  if (got instanceof Error) {
    console.log(`✗ ${file} エラー: ${got.message}`);
  } else if (JSON.stringify(got.answer) === JSON.stringify(want.answer)) {
    passed += 1;
    console.log(`✓ ${file}`);
  } else {
    console.log(`✗ ${file}`);
    if (wanted) {
      console.log("出た答え");
      console.table(got.shown);
      console.log("ほしい答え");
      console.table(want.shown);
    }
  }
}
console.log(`${files.length}問のうち${passed}問が合っています`);
