import { BookOpen, ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'

import type { Locale } from '../lesson/types'

const references = {
  every: 'JavaScript/Reference/Global_Objects/Array/every',
  'String.includes': 'JavaScript/Reference/Global_Objects/String/includes',
  'Array.includes': 'JavaScript/Reference/Global_Objects/Array/includes',
  get: 'API/FormData/get',
  getAll: 'API/FormData/getAll',
}

export function Manual({
  locale,
  children,
  topics,
  onRead,
}: {
  readonly onRead?: () => void
  readonly locale: Locale
  readonly children: ReactNode
  readonly topics: readonly (keyof typeof references)[]
}) {
  const ja = locale === 'ja'
  return (
    <details
      className="st-manual"
      onToggle={(e) => {
        if (e.currentTarget.open) onRead?.()
      }}
    >
      <summary>
        <BookOpen size={20} aria-hidden="true" />
        {ja ? '短い説明書を開く' : 'Open the short manual'}
      </summary>
      {children}
      <p className="st-caption">
        {ja ? 'もっと読むなら MDN へ。別のタブで開きます。' : 'Read more on MDN in a new tab.'}
      </p>
      <div className="st-row">
        {topics.map((topic) => (
          <a
            key={topic}
            href={`https://developer.mozilla.org/${ja ? 'ja' : 'en-US'}/docs/Web/${references[topic]}`}
            className="text-link"
            target="_blank"
            rel="noreferrer"
          >
            {topic} <ExternalLink size={14} aria-hidden="true" />
          </a>
        ))}
      </div>
    </details>
  )
}
