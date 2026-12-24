import { createFileRoute } from '@tanstack/react-router'
import { env } from 'cloudflare:workers'

import { handleAsk } from '../../worker/consult'

function consult({ request }: { request: Request }) {
  return handleAsk(request, import.meta.env.DEV ? {} : env)
}

export const Route = createFileRoute('/api/ask')({
  server: { handlers: { GET: consult, POST: consult } },
})
