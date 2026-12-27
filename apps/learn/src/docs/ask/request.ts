import * as v from "valibot";

import { readAnswer, UNSURE } from "./consult";

export type Reply =
  | { kind: "code"; code: string }
  | { kind: "unavailable" | "limit" | "unsure" | "failed" };

const availability = v.object({ available: v.boolean() });
const answered = v.object({ answer: v.string() });

/** 受付中なら1回だけ送る。失敗しても、自動では送り直さない */
export async function requestCondition(
  text: string,
  leave: AbortSignal,
  sent: () => void,
): Promise<Reply> {
  if (!(await isOpen(leave))) return { kind: "unavailable" };
  sent();
  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      signal: AbortSignal.any([leave, AbortSignal.timeout(20_000)]),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (response.status === 429) return { kind: "limit" };
    if (!response.ok) return { kind: "failed" };
    const code = readAnswer(v.parse(answered, await response.json()).answer);
    if (code === UNSURE) return { kind: "unsure" };
    return code ? { kind: "code", code } : { kind: "failed" };
  } catch {
    return { kind: "failed" };
  }
}

async function isOpen(leave: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch("/api/ask", {
      signal: AbortSignal.any([leave, AbortSignal.timeout(6000)]),
    });
    return response.ok && v.parse(availability, await response.json()).available;
  } catch {
    return false;
  }
}
