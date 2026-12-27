import { readFile } from "node:fs/promises";

import { PGlite } from "@electric-sql/pglite";

/** 起動に時間がかかるので、1つを使い回す */
const db = new PGlite();

/** 表を全部消して、同じデータを入れ直す */
export async function open() {
  await db.exec("rollback; discard temp; drop schema public cascade; create schema public;");
  await db.exec(await readFile("data.sql", "utf8"));
  return db;
}

export type Db = Pick<PGlite, "query">;
