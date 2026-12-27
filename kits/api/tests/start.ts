import { createApp } from "../app.ts";
import { open } from "../db.ts";

type Options = { notify?: (text: string) => Promise<void> };

/** 青木さんが頼み、日付は2027年4月1日。as で、頼む人の番号を変えられる */
export async function start({ notify = async () => {} }: Options = {}) {
  const db = await open();
  const app = createApp({ db, today: "2027-04-01", notify });
  const send = async (path: string, { body, as = 1 }: { body?: unknown; as?: number } = {}) => {
    const response = await app.request(path, {
      method: body === undefined ? "GET" : "POST",
      headers: { "x-member": String(as), "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    return { status: response.status, data };
  };
  return { db, send };
}
