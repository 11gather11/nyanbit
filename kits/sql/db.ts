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

export const close = () => db.close();

export type Row = Record<string, unknown>;

/** ファイルの最後の文の結果を返す。行を返さない文なら undefined */
export async function run(db: PGlite, path: string): Promise<Row[] | undefined> {
  const results = await db.exec(await readFile(path, "utf8"));
  const last = results.at(-1);
  return last?.fields.length ? (last.rows as Row[]) : undefined;
}

const plain = (value: unknown) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : value === null ? null : String(value);

export const table = (rows: Row[]) =>
  rows.map((row) =>
    Object.fromEntries(Object.entries(row).map(([key, value]) => [key, plain(value)])),
  );
