import { Hono } from "hono";

import type { Db } from "../db.ts";

type Member = { id: number; name: string; role: "member" | "staff" };
type Tools = {
  db: Db;
  /** 今日の日付。"2027-04-01" の形 */
  today: string;
  /** 総務のチャットに知らせる。相手の都合で失敗することがある */
  notify: (text: string) => Promise<void>;
};

/** 届いた文字を読む。JSONのオブジェクトでなければ、空として扱う */
async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return typeof body === "object" && body !== null ? { ...body } : {};
}

/** 2027-06-31 のような、暦にない日も断る */
function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** 番号でなければ、どの備品にも当たらない 0 にする */
const toId = (text: string) => (/^[0-9]{1,9}$/.test(text) ? Number(text) : 0);

export function createApp({ db, today, notify }: Tools) {
  const app = new Hono<{ Variables: { member: Member } }>();

  app.onError((error, c) => {
    console.error(error.stack);
    return c.json({ message: "サーバーで問題が起きました。時間をおいて試してください" }, 500);
  });

  // 誰が頼んだかは、ここで調べてあります。c.get("member") で使えます。
  // 番号を名乗るだけで通すのは、この練習だけの形です。本物のアプリでは、ログインで確かめます
  app.use("/api/*", async (c, next) => {
    const { rows } = await db.query<Member>("select id, name, role from members where id = $1", [
      Number(c.req.header("x-member") ?? 0),
    ]);
    if (!rows[0]) return c.json({ message: "ログインしてください" }, 401);
    c.set("member", rows[0]);
    await next();
  });

  app.get("/api/items", async (c) => {
    const { rows } = await db.query(
      `select id, name, borrowed_by is null as available from items
       where strpos(name, $1) > 0 order by id`,
      [c.req.query("word") ?? ""],
    );
    return c.json(rows);
  });

  app.get("/api/items/:id", async (c) => {
    const { rows } = await db.query(
      "select id, name, borrowed_by is null as available from items where id = $1",
      [toId(c.req.param("id"))],
    );
    if (!rows[0]) return c.json({ message: "備品が見つかりません" }, 404);
    return c.json(rows[0]);
  });

  app.post("/api/items/:id/borrow", async (c) => {
    const { due } = await readBody(c.req.raw);
    if (!isDate(due) || due < today) {
      return c.json({ message: "返す日は、今日か、今日より後の日にしてください" }, 400);
    }
    const id = toId(c.req.param("id"));
    const member = c.get("member");
    // 空いているかを確かめることと、借りることを、1つの命令で行う
    const { rows } = await db.query<{ name: string }>(
      `update items set borrowed_by = $1, due = $2
       where id = $3 and borrowed_by is null returning name`,
      [member.id, due, id],
    );
    if (!rows[0]) {
      const found = await db.query("select id from items where id = $1", [id]);
      return found.rows.length === 0
        ? c.json({ message: "備品が見つかりません" }, 404)
        : c.json({ message: "ほかの人が借りています" }, 409);
    }
    try {
      await notify(`${member.name}さんが、${rows[0].name}を${due}まで借りました`);
    } catch (error) {
      console.error("知らせを送れませんでした", error);
    }
    return c.json({ message: "借りました" }, 201);
  });

  app.post("/api/items/:id/return", async (c) => {
    const id = toId(c.req.param("id"));
    const member = c.get("member");
    const { rows } = await db.query<{ borrowed_by: number | null }>(
      "select borrowed_by from items where id = $1",
      [id],
    );
    if (!rows[0]) return c.json({ message: "備品が見つかりません" }, 404);
    const borrower = rows[0].borrowed_by;
    if (borrower === null) return c.json({ message: "誰も借りていません" }, 409);
    if (borrower !== member.id && member.role !== "staff") {
      return c.json({ message: "返せるのは、借りた人と総務だけです" }, 403);
    }
    // 調べたあとに、ほかの人が返しているかもしれない
    const returned = await db.query(
      `update items set borrowed_by = null, due = null
       where id = $1 and borrowed_by = $2 returning id`,
      [id, borrower],
    );
    if (returned.rows.length === 0) return c.json({ message: "もう返されています" }, 409);
    return c.json({ message: "返しました" });
  });

  return app;
}
