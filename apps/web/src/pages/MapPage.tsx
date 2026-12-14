import { CatFace } from '../components/Cat'
import { Landmark } from '../components/Landmark'
import { Link } from '../components/Link'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import {
  activities,
  activityPath,
  areas,
  clearedCount,
  mapPath,
  recommended,
  type Activity,
  type Area,
} from '../lesson/activities'
import { findLesson, lessonPath } from '../lesson/catalog'
import { clearedSet, useSaved } from '../lesson/saved'
import type { Locale } from '../lesson/types'
import { useSettings } from '../settings'

export function MapPage({ locale }: { readonly locale: Locale }) {
  const t = ui[locale]
  const [settings, updateSettings] = useSettings()
  const cleared = clearedSet(useSaved())
  const next = recommended(cleared)
  const count = clearedCount(cleared)
  // The cat stands where the learner goes next, or on the last place once everything is cleared.
  const here = next ?? activities.at(-1)
  const cta = next
    ? count === 0
      ? t.map.start(next.name[locale])
      : t.map.next(next.name[locale])
    : t.map.revisit
  const target = next ?? activities[0]
  const project = findLesson(locale, 'variables')

  return (
    <div className="map-page">
      <header className="lesson-bar">
        <Link className="brand" href="/">
          <CatFace className="brand-mark" />
          Nyanbit
        </Link>
        <ThemeToggle
          theme={settings.theme}
          choose={(theme) => updateSettings({ theme })}
          labels={t.theme}
        />
        <div className="bar-actions">
          <Link className="chip" href="/">
            <span aria-hidden="true">←</span>&nbsp;{t.home}
          </Link>
          <Link
            className="chip"
            href={mapPath(t.otherLanguage.locale)}
            lang={t.otherLanguage.locale}
          >
            {t.otherLanguage.label}
          </Link>
        </div>
      </header>

      <main className="map">
        <section className="map-head" aria-labelledby="map-title">
          <p className="eyebrow">{t.map.eyebrow}</p>
          <h1 id="map-title">{t.map.title}</h1>
          <p className="map-lead">{t.map.lead}</p>
          <p className="map-count">
            <span className="map-meter" aria-hidden="true">
              {activities.map((activity) => (
                <span key={activity.id} className={cleared.has(activity.id) ? 'on' : undefined} />
              ))}
            </span>
            {t.map.count(count, activities.length)}
          </p>
          {target && (
            <Link className="btn primary big map-cta" href={activityPath(target, locale)}>
              {cta} <span aria-hidden="true">→</span>
            </Link>
          )}
          {project && (
            <p className="map-app">
              {t.map.fromApp.lead}{' '}
              <a className="text-link" href={`${lessonPath(project)}#project`}>
                {t.map.fromApp.label}
              </a>
            </p>
          )}
        </section>

        <ol className="trail" aria-label={t.map.title}>
          {areas.map((area) => (
            <Stop
              key={area.number}
              area={area}
              locale={locale}
              cleared={cleared}
              next={next}
              here={here}
            />
          ))}
        </ol>
      </main>
    </div>
  )
}

function Stop({
  area,
  locale,
  cleared,
  next,
  here,
}: {
  readonly area: Area
  readonly locale: Locale
  readonly cleared: ReadonlySet<string>
  readonly next: Activity | undefined
  readonly here: Activity | undefined
}) {
  const t = ui[locale].map
  const open = area.activities.length > 0
  const isHere = area.activities.some((activity) => activity.id === here?.id)
  const titleId = `area-${area.number}`
  return (
    <li className={`stop ${open ? 'open' : 'soon'}`} aria-labelledby={titleId}>
      <div className="stop-mark">
        <Landmark id={area.landmark} />
        {isHere && (
          <span className="here">
            <CatFace className="here-cat" />
            <span className="here-label">{t.here}</span>
          </span>
        )}
      </div>
      <div className="stop-body">
        <h2 id={titleId}>
          <span className="stop-number">{t.area(area.number)}</span>
          {area.place[locale]}
          <span className="stop-topic">{area.topic[locale]}</span>
        </h2>
        {open ? (
          <ul className="stop-activities">
            {area.activities.map((activity) => {
              const done = cleared.has(activity.id)
              const upNext = activity.id === next?.id
              return (
                <li key={activity.id}>
                  <Link
                    className={`spot${done ? ' done' : ''}${upNext ? ' next' : ''}`}
                    href={activityPath(activity, locale)}
                  >
                    <span className="spot-state">
                      {done ? (
                        `✓ ${t.cleared}`
                      ) : upNext ? (
                        `★ ${t.upNext}`
                      ) : (
                        <span aria-hidden="true">・</span>
                      )}
                    </span>
                    <span className="spot-name">{activity.name[locale]}</span>
                    <span className="spot-meta">
                      {t.code[activity.code]} ・ {t.minutes(activity.minutes)}
                    </span>
                    <span className="spot-clear">
                      {t.clearBy}: {activity.clear[locale]}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : null}
        {area.planned.length > 0 && (
          <p className="stop-soon">
            <span className="badge soon-badge">{t.soon}</span>
            {area.planned.map((item) => item[locale]).join(locale === 'ja' ? '・' : ' · ')}
          </p>
        )}
      </div>
    </li>
  )
}
