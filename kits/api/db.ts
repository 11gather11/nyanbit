import { readFile } from "node:fs/promises";

import { PGlite } from "@electric-sql/pglite";

/** 毎回、同じデータが入った新しいデータベースを作る */
export async function open() {
  const db = new PGlite();
  await db.exec(await readFile("data.sql", "utf8"));
  return db;
}

export type Db = Pick<PGlite, "query">;
