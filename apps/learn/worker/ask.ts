import { MAX_TEXT } from "../src/docs/ask/consult.ts";

const MAX_BYTES = 2048;

export async function readAsk(request: Request): Promise<string | 400 | 413> {
  if (!request.body) return 400;
  const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: false });
  let bytes = 0;
  let json = "";
  try {
    for await (const chunk of request.body) {
      bytes += chunk.byteLength;
      if (bytes > MAX_BYTES) return 413;
      json += decoder.decode(chunk, { stream: true });
    }
    return parseAsk(JSON.parse(json + decoder.decode())) ?? 400;
  } catch {
    return 400;
  }
}

function parseAsk(value: unknown): string | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  if (Object.keys(value).length !== 1 || !("text" in value)) return undefined;
  const { text } = value;
  if (typeof text !== "string") return undefined;
  if (text.trim() === "" || text.length > MAX_TEXT) return undefined;
  return text;
}
