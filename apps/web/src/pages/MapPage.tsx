import { CatFace } from '../components/Cat'
import { CompanionPanel, HereMark } from '../components/Companion'
import { Landmark } from '../components/Landmark'
import { Link } from '../components/Link'
import { Settings } from '../components/Settings'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import {
  activities,
  activityPath,
  courses,
  clearedCount,
  mapPath,
  recommended,
  type Completed,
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
          <Settings t={t} locale={locale} settings={settings} update={updateSettings} />
        </div>
      </header>

      <main className="map">
        <section className="map-head" aria-labelledby="map-title">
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

        <div className="courses">
          {courses.map((course) => (
            <Course
              key={course.icon}
              course={course}
              locale={locale}
              cleared={cleared}
              current={here?.id}
            />
          ))}
        </div>
        <CompanionPanel locale={locale} />
      </main>
    </div>
  )
}

function Course({
  course,
  locale,
  cleared,
  current,
}: {
  readonly course: (typeof courses)[number]
  readonly locale: Locale
  readonly cleared: Completed
  readonly current: string | undefined
}) {
  const t = ui[locale].map
  const { lessons, title, icon } = course
  const complete = lessons.filter((lesson) => cleared.has(lesson.id)).length
  return (
    <details className="course" open={lessons.some((lesson) => lesson.id === current)}>
      <summary>
        <Landmark id={icon} />
        <span>{title[locale]}</span>
        <span className="course-score" aria-label={t.count(complete, lessons.length)}>
          {complete === lessons.length && '✓ '}
          {complete}/{lessons.length}
        </span>
      </summary>
      <ol>
        {lessons.map((lesson) => {
          const done = cleared.has(lesson.id)
          const next = !done && lesson.id === current
          return (
            <li key={lesson.id}>
              <Link
                className={next ? 'course-row next' : done ? 'course-row done' : 'course-row'}
                href={activityPath(lesson, locale)}
              >
                <span className="course-status">
                  <span aria-hidden="true">{done ? '✓' : next ? <HereMark /> : '○'}</span>
                  <span className="sr-only">{done ? t.cleared : next ? t.upNext : ''}</span>
                </span>
                <span>{lesson.name[locale]}</span>
                <span className="course-time">{t.minutes(lesson.minutes)}</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </details>
  )
}
