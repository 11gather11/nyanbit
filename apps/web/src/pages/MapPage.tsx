import { CatFace } from '../components/Cat'
import { CompanionPanel, HereMark } from '../components/Companion'
import { ContinueLink } from '../components/ContinueLink'
import { Landmark } from '../components/Landmark'
import { Link } from '../components/Link'
import { Settings } from '../components/Settings'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import {
  activities,
  activityPath,
  clearedCount,
  course,
  finalProject,
  findActivity,
  mapPath,
  recommended,
  skillIndex,
  unitOf,
  units,
  type Activity,
  type Completed,
  type CourseUnit,
} from '../lesson/activities'
import { clearedSet, useSaved, type Saved } from '../lesson/saved'
import { troubles } from '../lesson/troubles'
import type { Locale } from '../lesson/types'
import { NotebookLink } from '../notebook/session'
import { useSettings } from '../settings'
import { StudioLink } from '../studio/Guide'

export function MapPage({ locale }: { readonly locale: Locale }) {
  const t = ui[locale]
  const [settings, updateSettings] = useSettings()
  const saved = useSaved()
  const cleared = clearedSet(saved)
  const count = clearedCount(cleared)
  const here = recommended(cleared) ?? activities.at(-1)

  return (
    <div className="map-page">
      <header className="lesson-bar">
        <Link className="brand" href={locale === 'ja' ? '/' : '/en/'}>
          <CatFace className="brand-mark" />
          Nyanbit
        </Link>
        <ThemeToggle
          theme={settings.theme}
          choose={(theme) => updateSettings({ theme })}
          labels={t.theme}
        />
        <div className="bar-actions">
          <Link className="chip" href={locale === 'ja' ? '/' : '/en/'}>
            <span aria-hidden="true">←</span>&nbsp;{t.home}
          </Link>
          <Link
            className="chip"
            href={mapPath(t.otherLanguage.locale)}
            lang={t.otherLanguage.locale}
          >
            {t.otherLanguage.label}
          </Link>
          <Settings t={t} locale={locale} settings={settings} update={updateSettings} />
        </div>
      </header>

      <main className="map">
        <section className="map-head" aria-labelledby="map-title">
          <p className="eyebrow">{t.map.title}</p>
          <h1 id="map-title">{course.title[locale]}</h1>
          <div className="map-goal">
            <Landmark id={unitOf(finalProject.id).icon} />
            <p>
              <strong>{t.map.goal(course.goal[locale])}</strong>{' '}
              <Link className="text-link" href={activityPath(finalProject, locale)}>
                {t.map.project}
              </Link>
              <span className="map-goal-note">{t.map.buildsOn}</span>
            </p>
          </div>
          <p className="map-lead">{t.map.lead(units.length, activities.length)}</p>
          <p className="map-count">
            <span className="map-meter" aria-hidden="true">
              {activities.map((activity) => (
                <span key={activity.id} className={cleared.has(activity.id) ? 'on' : undefined} />
              ))}
            </span>
            {t.map.count(count, activities.length)}
          </p>
          <ContinueLink locale={locale} cleared={cleared} className="btn primary big map-cta" />
          <nav className="map-ways" aria-labelledby="map-ways">
            <span id="map-ways">{t.map.ways}</span>
            <Link className="text-link" href="#troubles">
              {t.map.troubles.title}
            </Link>
            <Link className="text-link" href="#skills">
              {t.map.skills.title}
            </Link>
          </nav>
          <div className="st-row">
            <NotebookLink locale={locale} className="nb-link" />
            <StudioLink locale={locale} />
          </div>
        </section>

        <div className="units">
          {units.map((unit) => (
            <Unit key={unit.id} unit={unit} locale={locale} cleared={cleared} current={here?.id} />
          ))}
        </div>

        <details className="finder" id="troubles">
          <summary>{t.map.troubles.title}</summary>
          <p>{t.map.troubles.lead}</p>
          <dl>
            {troubles.map((trouble) => (
              <Entry
                key={trouble.id}
                term={trouble.text[locale]}
                lessons={trouble.lessons.map(findActivity)}
                locale={locale}
              />
            ))}
          </dl>
        </details>
        <details className="finder" id="skills">
          <summary>{t.map.skills.title}</summary>
          <p>{t.map.skills.lead}</p>
          <dl className="skill-index">
            {skillIndex.map((skill) => (
              <Entry
                key={skill.id}
                term={skill.name[locale]}
                lessons={skill.lessons}
                locale={locale}
              />
            ))}
          </dl>
        </details>

        <ClearHistory locale={locale} saved={saved} />
        <CompanionPanel locale={locale} />
      </main>
    </div>
  )
}

function Entry({
  term,
  lessons,
  locale,
}: {
  readonly term: string
  readonly lessons: readonly Activity[]
  readonly locale: Locale
}) {
  return (
    <div>
      <dt>{term}</dt>
      {lessons.map((lesson) => (
        <dd key={lesson.id}>
          <Link className="text-link" href={activityPath(lesson, locale)}>
            {lesson.name[locale]}
          </Link>
        </dd>
      ))}
    </div>
  )
}

function Unit({
  unit,
  locale,
  cleared,
  current,
}: {
  readonly unit: CourseUnit
  readonly locale: Locale
  readonly cleared: Completed
  readonly current: string | undefined
}) {
  const t = ui[locale].map
  const { lessons, title, icon, number, enables } = unit
  const complete = lessons.filter((lesson) => cleared.has(lesson.id)).length
  return (
    <details className="unit" open={lessons.some((lesson) => lesson.id === current)}>
      <summary>
        <Landmark id={icon} />
        <span>{ui[locale].unit(number, title[locale])}</span>
        <span className="unit-score" aria-label={t.count(complete, lessons.length)}>
          {complete === lessons.length && '✓ '}
          {complete}/{lessons.length}
        </span>
      </summary>
      <p className="unit-enables">{t.enables(enables[locale])}</p>
      <ol>
        {lessons.map((lesson) => {
          const done = cleared.has(lesson.id)
          const next = !done && lesson.id === current
          return (
            <li key={lesson.id}>
              <Link
                className={next ? 'unit-row next' : done ? 'unit-row done' : 'unit-row'}
                href={activityPath(lesson, locale)}
              >
                <span className="unit-status">
                  <span aria-hidden="true">{done ? '✓' : next ? <HereMark /> : '○'}</span>
                  <span className="sr-only">{done ? t.cleared : next ? t.upNext : ''}</span>
                </span>
                <span>{lesson.name[locale]}</span>
                <span className="unit-time">{t.minutes(lesson.minutes)}</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </details>
  )
}

// Read only from when each activity was first cleared; replaying never moves an entry.
function ClearHistory({ locale, saved }: { readonly locale: Locale; readonly saved: Saved }) {
  const t = ui[locale].map.history
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
  const entries = activities
    .flatMap((activity) => {
      const at = saved.cleared[activity.id]
      return at === undefined ? [] : [{ activity, at }]
    })
    .sort((a, b) => b.at - a.at)
  return (
    <details className="history">
      <summary>
        {t.title} <span className="unit-score">{entries.length}</span>
      </summary>
      {entries.length === 0 ? (
        <p className="history-empty">{t.empty}</p>
      ) : (
        <ol>
          {entries.map(({ activity, at }) => (
            <li key={activity.id}>
              <span className="history-name">{activity.name[locale]}</span>
              <span className="history-date">
                {t.firstCleared}{' '}
                <time dateTime={new Date(at).toISOString()}>{date.format(at)}</time>
              </span>
              <Link className="text-link" href={activityPath(activity, locale)}>
                {t.replay(activity.name[locale])}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </details>
  )
}
