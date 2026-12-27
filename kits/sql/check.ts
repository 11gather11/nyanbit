import { readdir } from "node:fs/promises";

import { open, run, table } from "./db.ts";

/** データを変える問題は、変えたあとの表を見て確かめる */
const after: Record<string, string> = {
  "11.sql": "select id, stock from products order by id",
  "12.sql": "select id, status from orders order by id",
};

async function answerOf(folder: string, file: string) {
  const db = await open();
  try {
    const rows = await run(db, `${folder}/${file}`);
    const look = after[file];
    return table(look ? (await db.query<Record<string, unknown>>(look)).rows : rows);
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
  } else if (JSON.stringify(got) === JSON.stringify(want)) {
    passed += 1;
    console.log(`✓ ${file}`);
  } else {
    console.log(`✗ ${file}`);
    if (wanted) {
      console.log("出た答え");
      console.table(got);
      console.log("ほしい答え");
      console.table(want);
    }
  }
}
console.log(`${files.length}問のうち${passed}問が合っています`);
