import { ui } from '../i18n'
import {
  activityPath,
  findActivity,
  mapPath,
  nextAfter,
  type ActivityId,
} from '../lesson/activities'
import { clearedSet, useSaved } from '../lesson/saved'
import type { Locale } from '../lesson/types'
import { PixelStars } from './Landmark'
import { Link } from './Link'
import { Reveal } from './Reveal'

export type Clear = { readonly first: boolean }

// Shown only right after the learner clears something on this visit, never on reload.
export function Celebration({
  activity,
  locale,
  clear,
  reveal = true,
}: {
  readonly activity: ActivityId
  readonly locale: Locale
  readonly clear: Clear
  // Off where scrolling would hide the result the learner just caused.
  readonly reveal?: boolean
}) {
  const t = ui[locale].clear
  const name = findActivity(activity).name[locale]
  const next = nextAfter(activity, clearedSet(useSaved()))
  return (
    <Reveal className="clear" role="status" active={reveal}>
      <div className="clear-head">
        <PixelStars />
        <p className="clear-badge">{t.badge}</p>
      </div>
      <p>{clear.first ? t.saved(name) : t.again(name)}</p>
      {!next && <p>{t.allDone}</p>}
      <div className="clear-actions">
        {next && (
          <Link className="btn primary" href={activityPath(next, locale)}>
            {t.next(next.name[locale])} <span aria-hidden="true">→</span>
          </Link>
        )}
        <Link className={next ? 'text-link' : 'btn primary'} href={mapPath(locale)}>
          {t.map}
        </Link>
      </div>
    </Reveal>
  )
}
