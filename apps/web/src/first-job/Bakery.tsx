import { Check, ClipboardList, BookOpen } from 'lucide-react'

import type { Locale } from '../lesson/types'
import { visibleItems } from '../notebook/model'
import type { Tickets } from './orders'
import { say } from './story'

function Bread({ cat }: { readonly cat: boolean }) {
  return (
    <svg className="fj-bread" viewBox="0 0 94 70" aria-hidden="true">
      <ellipse cx="47" cy="60" rx="37" ry="6" fill="#dd9e5b" opacity=".3" />
      <g stroke="#713e24" strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round">
        {cat ? (
          <g>
            <path
              fill="#e29542"
              d="M10 36Q9-1 20 5L35 15Q48 12 59 15L75 5Q86-1 84 36Q95 63 47 63Q0 63 10 36Z"
            />
            <path
              stroke="none"
              fill="#ffcb78"
              d="M14 39Q21 18 47 18Q74 18 81 39Q89 59 47 59Q6 59 14 39Z"
            />
            <path
              d="M18 27Q17 11 21 14L29 20M76 27Q77 11 73 14L65 20"
              stroke="none"
              fill="#bd682e"
            />
            <path
              d="M34 18L37 24M47 16V24M60 18L57 24"
              fill="none"
              stroke="#c67738"
              strokeWidth="5"
            />
            <path d="M30 38v2M64 38v2" strokeWidth="5" />
            <path d="M40 46Q43 51 47 45Q51 51 54 46M46 42h2l-1 1Z" fill="none" />
            <path d="M15 40l5 1m-5 7l5-2M79 40l-5 1m5 7l-5-2" strokeWidth="2" />
          </g>
        ) : (
          <g>
            <path d="M22 15Q32 3 60 6Q86 8 84 31L81 37V54L62 62H21Z" fill="#d9843a" />
            <path d="M18 36C-6 9 74-5 68 30L64 37V57Q64 62 58 62H24Q18 62 18 56Z" fill="#efa24a" />
            <path d="M25 35C3 17 64 7 60 29L57 35V55H25Z" fill="#fff4c9" stroke="none" />
            <path d="M65 36l15-4" fill="none" strokeWidth="2.5" />
            <path d="M32 31v2m8 11v2m9-18v2" stroke="#eaba7f" strokeWidth="4" />
          </g>
        )}
      </g>
    </svg>
  )
}

export function OrdersPicture({
  picture,
  locale,
}: {
  readonly picture: Tickets
  readonly locale: Locale
}) {
  const { book, all } = picture
  const t = say(locale)
  const rows = visibleItems(book, all)
  const Icon = all ? BookOpen : ClipboardList
  return (
    <div className={`fj-bakery${all ? ' fj-inside' : ''}`}>
      <div className="fj-paper">
        <strong>
          <Icon aria-hidden="true" />
          {all ? t('メモの中の記録', 'All entries') : book.title}
        </strong>
        <ul className="fj-orders">
          {rows.map((item) => (
            <li className={item.marked ? 'fj-collected' : undefined} key={item.id}>
              <Bread cat={item.id === 1} />
              <span>{item.name}</span>
              {item.marked && (
                <strong className="fj-marked">
                  <Check aria-hidden="true" strokeWidth={3.3} />
                  {book.stamp}
                </strong>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
