import { Link } from '../components/Link'
import { activityPath, findActivity } from '../lesson/activities'
import type { Locale } from '../lesson/types'
import { visibleItems, type Notebook } from './model'

export function Inside({
  book,
  locale,
  all,
}: {
  readonly book: Notebook
  readonly locale: Locale
  readonly all: boolean
}) {
  const ja = locale === 'ja'
  const shown = new Set(visibleItems(book, all))
  return (
    <details className="nb-lesson">
      <summary>{ja ? 'メモの中をのぞく' : 'Look inside the list'}</summary>
      <p>
        {ja
          ? '印をつけて、記録と画面を見比べよう。'
          : 'Check an item and compare the record with what you see.'}
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">{ja ? '項目' : 'Item'}</th>
            <th scope="col">{ja ? '印' : 'Mark'}</th>
            <th scope="col">{ja ? '画面' : 'Screen'}</th>
          </tr>
        </thead>
        <tbody>
          {book.items.map((item) => (
            <tr key={item.id}>
              <th scope="row">{item.name}</th>
              <td>{item.marked ? book.stamp : ja ? 'なし' : 'None'}</td>
              <td>
                {shown.has(item) ? (
                  ja ? (
                    '見える'
                  ) : (
                    'Shown'
                  )
                ) : (
                  <strong>{ja ? '隠れた' : 'Hidden'}</strong>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label={ja ? 'しくみを学ぶ' : 'Learn how it works'}>
        {(['practice', 'conditions', 'save'] as const).map((id) => {
          const activity = findActivity(id)
          const title = {
            practice: ja ? '1行で言葉を変える' : 'Change words with one line',
            conditions: ja ? '条件で動きを変える' : 'Choose actions with conditions',
            save: ja ? '保存のしくみを試す' : 'Explore saving',
          }[id]
          return (
            <Link className="nb-link" key={id} href={activityPath(activity, locale)}>
              {title} →
            </Link>
          )
        })}
      </nav>
    </details>
  )
}
