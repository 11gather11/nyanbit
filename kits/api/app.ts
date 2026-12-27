import { Hono } from "hono";

import type { Db } from "./db.ts";

type Member = { id: number; name: string; role: "member" | "staff" };
type Tools = {
  db: Db;
  /** 今日の日付。"2027-04-01" の形 */
  today: string;
  /** 総務のチャットに知らせる。相手の都合で失敗することがある */
  notify: (text: string) => Promise<void>;
};

export function createApp({ db, today, notify }: Tools) {
  const app = new Hono<{ Variables: { member: Member } }>();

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

  // ここに書いていきます

  return app;
}
