import { ui } from '../i18n'
import {
  activityPath,
  clearedCount,
  findActivity,
  recommended,
  type Completed,
} from '../lesson/activities'
import type { Locale } from '../lesson/types'
import { Link } from './Link'

// The one place a learner is sent next: the first activity, the first uncleared one, or back to
// the start once everything is cleared.
export function ContinueLink({
  locale,
  cleared,
  className,
}: {
  readonly locale: Locale
  readonly cleared: Completed
  readonly className: string
}) {
  const t = ui[locale].map
  const next = recommended(cleared)
  const label = !next
    ? t.revisit
    : clearedCount(cleared) === 0
      ? t.start(next.name[locale])
      : t.next(next.name[locale])
  return (
    <Link className={className} href={activityPath(next ?? findActivity('first-steps'), locale)}>
      {label} <span aria-hidden="true">→</span>
    </Link>
  )
}
