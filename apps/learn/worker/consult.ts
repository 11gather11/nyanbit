import { type Ask, instruction, isRuleFor, type Rule } from "../src/consult.ts";
import { readAsk } from "./ask.ts";

const MODEL = "@cf/meta/llama-3.1-8b-instruct-fp8-fast";

type Budget = {
  hasRoom(): boolean | Promise<boolean>;
  reserve(): boolean | Promise<boolean>;
};

export type Env = {
  AI?: { run(model: string, input: Record<string, unknown>): Promise<unknown> } | undefined;
  BUDGET?: { getByName(name: string): Budget };
};

export async function handleAsk(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  if (request.method === "GET") return reply({ available: await isAvailable(env) });
  if (request.method !== "POST") return refuse(405, { Allow: "GET, POST" });
  if (request.headers.get("Origin") !== url.origin) return refuse(403);
  if (!/^application\/json\s*(;|$)/i.test(request.headers.get("Content-Type") ?? "")) {
    return refuse(415);
  }

  const ask = await readAsk(request);
  if (typeof ask === "number") return refuse(ask);
  if (!env.AI || !env.BUDGET) return refuse(503);

  let answer: unknown;
  try {
    if (!(await env.BUDGET.getByName("all").reserve())) return refuse(429);
    // A failed call keeps its reservation: the AI may already have done the work.
    answer = await env.AI.run(MODEL, {
      messages: [
        { role: "system", content: instruction(ask.kind) },
        { role: "user", content: ask.text },
      ],
      max_tokens: 32,
      temperature: 0,
    });
  } catch {
    return refuse(503);
  }
  const rule = readRule(ask.kind, answer);
  return rule ? reply({ rule }) : refuse(502);
}

async function isAvailable(env: Env): Promise<boolean> {
  if (!env.AI || !env.BUDGET) return false;
  try {
    return await env.BUDGET.getByName("all").hasRoom();
  } catch {
    return false;
  }
}

function readRule(kind: Ask["kind"], answer: unknown): Rule | undefined {
  if (typeof answer !== "object" || answer === null || !("response" in answer)) return undefined;
  if (typeof answer.response !== "string") return undefined;
  const word = answer.response.trim();
  return isRuleFor(kind, word) ? word : undefined;
}

function reply(body: { available: boolean } | { rule: Rule }): Response {
  return Response.json(body, { headers: { "Cache-Control": "no-store" } });
}

function refuse(status: number, headers: Record<string, string> = {}): Response {
  return new Response(null, { status, headers: { ...headers, "Cache-Control": "no-store" } });
}
