import { gainedBy } from '../companion/achievements'
import { useCompanion } from '../companion/companion'
import { companionText } from '../companion/text'
import { ui } from '../i18n'
import {
  activities,
  activityPath,
  findActivity,
  mapPath,
  nextAfter,
  type ActivityId,
} from '../lesson/activities'
import { clearedSet, useSaved } from '../lesson/saved'
import type { Locale } from '../lesson/types'
import { stationFor, studioPath } from '../studio/catalog'
import { CheerCat } from './Companion'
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
  const station = stationFor(activity)
  const t = ui[locale].clear
  const name = findActivity(activity).name[locale]
  const saved = useSaved()
  const record = useCompanion()
  const next = nextAfter(activity, clearedSet(saved))
  const c = companionText[locale]
  // Only a first clear can add anything; a replay never earns it again.
  const gained = clear.first
    ? gainedBy(
        activities,
        {
          cleared: new Set(Object.keys(saved.cleared)),
          owner: record.cat !== undefined,
          firstFix: record.firstFix,
        },
        activity,
      )
    : []
  return (
    <Reveal className={clear.first ? 'clear first' : 'clear'} role="status" active={reveal}>
      <div className="clear-head">
        <PixelStars />
        <p className="clear-badge">{t.badge}</p>
      </div>
      <p>{clear.first ? t.saved(name) : t.again(name)}</p>
      {clear.first && <CheerCat locale={locale} />}
      {gained.length > 0 && (
        <p className="clear-gained">
          {c.gained(
            gained
              .map((a) =>
                a.reward
                  ? c.withReward(c.achievements[a.id].name, c.wears[a.reward])
                  : c.achievements[a.id].name,
              )
              .join(locale === 'ja' ? '・' : ', '),
          )}
        </p>
      )}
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
      {station && (
        <Link href={studioPath(locale, station.id)} className="nb-link">
          {locale === 'ja' ? '工房で使う' : 'Try it in the studio'} · {station.title[locale]} →
        </Link>
      )}
    </Reveal>
  )
}
