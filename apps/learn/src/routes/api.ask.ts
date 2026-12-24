import { createFileRoute } from "@tanstack/react-router";
import { env, exports } from "cloudflare:workers";

import { handleAsk } from "../../worker/consult";

function consult({ request }: { request: Request }) {
  return handleAsk(request, import.meta.env.DEV ? {} : { AI: env.AI, BUDGET: exports.DailyBudget });
}

export const Route = createFileRoute("/api/ask")({
  server: { handlers: { GET: consult, POST: consult } },
});
