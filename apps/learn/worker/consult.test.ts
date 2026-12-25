import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";

import { type Ask, instruction } from "../src/consult.ts";
import { DailyBudget } from "./budget.ts";
import { handleAsk, type Env } from "./consult.ts";

vi.mock("cloudflare:workers", () => ({
  DurableObject: class {
    constructor(readonly ctx: unknown) {}
  },
}));

const tomorrow: Ask = { kind: "tomorrow", text: " 毎日の物だけ残したいです。\n" };

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-09-01T10:00:00Z") });
});
afterEach(() => {
  vi.useRealTimers();
});

function site(answer: () => unknown = () => ({ response: "item.when === '毎日'" })) {
  const stored = new Map<string, unknown>();
  const kv = {
    get: (key: string) => stored.get(key),
    put: (key: string, value: unknown) => stored.set(key, value),
  };
  const budget: DailyBudget = Reflect.construct(DailyBudget, [{ storage: { kv } }]);
  const run = vi.fn(async (_model: string, _input: Record<string, unknown>) => answer());
  const env: Env = { AI: { run }, BUDGET: { getByName: () => budget } };
  return { env, run, stored };
}

function post(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("https://learn.example/api/ask", {
    method: "POST",
    headers: { Origin: "https://learn.example", "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const get = () => new Request("https://learn.example/api/ask");

it("sends the AI the shown instruction and the unchanged text, and nothing else", async () => {
  const { env, run } = site();

  const response = await handleAsk(post(tomorrow), env);

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ answer: "item.when === '毎日'" });
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(response.headers.get("Access-Control-Allow-Origin")).toBeNull();
  expect(run.mock.calls).toEqual([
    [
      "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
      {
        messages: [
          { role: "system", content: instruction("tomorrow") },
          { role: "user", content: " 毎日の物だけ残したいです。\n" },
        ],
        max_tokens: 128,
        temperature: 0,
      },
    ],
  ]);
});

it.each([
  ["packed", "hide", "hide"],
  ["packed", " delete\n", "delete"],
  ["packed", "unsure", "unsure"],
  ["packed", "item.when === '毎日'", undefined],
  ["tomorrow", "```js\nitem.name !== '本'\n```", "item.name !== '本'"],
  ["tomorrow", "unsure", "unsure"],
  ["tomorrow", "hide", undefined],
  ["tomorrow", "fetch('/')", undefined],
] as const)("for %s, turns the reply %j into %j", async (kind, reply, answer) => {
  const { env } = site(() => ({ response: reply }));
  const response = await handleAsk(post({ kind, text: "傘も消して" }), env);
  expect(response.status).toBe(answer ? 200 : 502);
  if (answer) expect(await response.json()).toEqual({ answer });
});

it.each([
  { response: "daily です" },
  { response: "toString" },
  { response: "" },
  { response: { answer: "hide" } },
  {},
  "daily",
  null,
])("answers 502 to the unknown reply %j without asking again", async (answer) => {
  const { env, run } = site(() => answer);

  const response = await handleAsk(post(tomorrow), env);

  expect(response.status).toBe(502);
  expect(await response.text()).toBe("");
  expect(run).toHaveBeenCalledTimes(1);
});

it.each([
  ["broken JSON", "{", 400],
  ["a list", [], 400],
  ["null", "null", 400],
  ["a missing key", { kind: "packed" }, 400],
  ["an extra key", { ...tomorrow, items: ["鍵"] }, 400],
  ["an unknown kind", { kind: "constructor", text: "相談" }, 400],
  ["text of another type", { kind: "packed", text: 1 }, 400],
  ["blank text", { kind: "packed", text: " \n　" }, 400],
  ["241 characters", { kind: "packed", text: "あ".repeat(241) }, 400],
  ["a large body", { kind: "packed", text: "あ".repeat(2000) }, 413],
])("refuses %s without spending the budget", async (_name, body, status) => {
  const { env, run, stored } = site();

  const response = await handleAsk(post(body), env);

  expect(response.status).toBe(status);
  expect(run).not.toHaveBeenCalled();
  expect(stored.size).toBe(0);
});

it("accepts 240 characters in their longest JSON form", async () => {
  const { env, run } = site();
  const body = `{"kind":"tomorrow","text":"${"\\u3042".repeat(240)}"}`;

  expect((await handleAsk(post(body), env)).status).toBe(200);
  expect(run.mock.calls[0]?.[1]).toMatchObject({
    messages: [{ role: "system" }, { role: "user", content: "あ".repeat(240) }],
  });
});

it("stops reading an endless body", async () => {
  const { env } = site();
  const cancel = vi.fn();
  const body = new ReadableStream({
    pull: (controller) => controller.enqueue(new Uint8Array(512).fill(32)),
    cancel,
  });
  const request = new Request(post(""), { body, duplex: "half" } as RequestInit);

  expect((await handleAsk(request, env)).status).toBe(413);
  expect(cancel).toHaveBeenCalled();
});

it.each([
  ["another site", { Origin: "https://other.example" }, 403],
  ["an opaque origin", { Origin: "null" }, 403],
  ["a plain form", { "Content-Type": "text/plain" }, 415],
])("refuses a post from %s", async (_name, headers, status) => {
  const { env, run } = site();

  expect((await handleAsk(post(tomorrow, headers), env)).status).toBe(status);
  expect(run).not.toHaveBeenCalled();
});

it("calls the AI 50 times for 60 simultaneous posts, then again on the next UTC day", async () => {
  const { env, run, stored } = site();

  const responses = await Promise.all(
    Array.from({ length: 60 }, () => handleAsk(post(tomorrow), env)),
  );

  expect(responses.filter(({ status }) => status === 200)).toHaveLength(50);
  expect(responses.filter(({ status }) => status === 429)).toHaveLength(10);
  expect(run).toHaveBeenCalledTimes(50);
  expect([...stored.values()]).toEqual([{ day: "2026-09-01", count: 50 }]);
  expect(await (await handleAsk(get(), env)).json()).toEqual({ available: false });

  vi.setSystemTime(new Date("2026-09-02T00:00:00Z"));
  expect((await handleAsk(post(tomorrow), env)).status).toBe(200);
  expect([...stored.values()]).toEqual([{ day: "2026-09-02", count: 1 }]);
});

it("answers 503 once when the AI fails, and keeps the reservation", async () => {
  const { env, run, stored } = site(() => {
    throw new Error("down");
  });

  expect((await handleAsk(post(tomorrow), env)).status).toBe(503);
  expect(run).toHaveBeenCalledTimes(1);
  expect([...stored.values()]).toEqual([{ day: "2026-09-01", count: 1 }]);
});

const failing = () => Promise.reject(new Error("down"));

it("does not call the AI when the budget cannot be read", async () => {
  const { env, run } = site();
  env.BUDGET = { getByName: () => ({ reserve: failing, hasRoom: failing }) };

  expect((await handleAsk(post(tomorrow), env)).status).toBe(503);
  expect(await (await handleAsk(get(), env)).json()).toEqual({ available: false });
  expect(run).not.toHaveBeenCalled();
});

it.each(["AI", "BUDGET"] as const)("is unavailable without %s", async (binding) => {
  const { env } = site();
  delete env[binding];

  expect((await handleAsk(post(tomorrow), env)).status).toBe(503);
  expect(await (await handleAsk(get(), env)).json()).toEqual({ available: false });
});

it("reports availability without calling the AI or spending the budget", async () => {
  const { env, run, stored } = site();

  expect(await (await handleAsk(get(), env)).json()).toEqual({ available: true });
  expect(run).not.toHaveBeenCalled();
  expect(stored.size).toBe(0);
});

it("refuses other methods", async () => {
  const { env } = site();

  const put = await handleAsk(new Request(get(), { method: "PUT" }), env);
  expect(put.status).toBe(405);
});
