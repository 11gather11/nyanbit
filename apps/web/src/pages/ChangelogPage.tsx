import { CatFace } from '../components/Cat'
import { homePath, Link } from '../components/Link'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import { mapPath } from '../lesson/activities'
import type { Locale } from '../lesson/types'
import { changelogPath, profileUrl, pullUrl, releaseUrl, releases, type Release } from '../releases'
import { useSettings } from '../settings'

export function ChangelogPage({ locale }: { readonly locale: Locale }) {
  const t = ui[locale]
  const [settings, updateSettings] = useSettings()
  return (
    <div className="changelog-page">
      <header className="lesson-bar">
        <Link className="brand" href={homePath(locale)}>
          <CatFace className="brand-mark" />
          Nyanbit
        </Link>
        <ThemeToggle
          theme={settings.theme}
          choose={(theme) => updateSettings({ theme })}
          labels={t.theme}
        />
        <div className="bar-actions">
          <Link className="chip" href={homePath(locale)}>
            <span aria-hidden="true">←</span>&nbsp;{t.home}
          </Link>
          <Link className="chip" href={mapPath(locale)}>
            {t.mapLink}
          </Link>
          <Link
            className="chip"
            href={changelogPath(t.otherLanguage.locale)}
            lang={t.otherLanguage.locale}
          >
            {t.otherLanguage.label}
          </Link>
        </div>
      </header>

      <main className="changelog">
        <h1>{t.changelog.title}</h1>
        <p className="changelog-lead">{t.changelog.lead}</p>
        {releases.length === 0 ? (
          <p>{t.changelog.empty}</p>
        ) : (
          <ol className="releases">
            {releases.map((release, i) => (
              <li key={release.version}>
                <ReleaseEntry release={release} locale={locale} latest={i === 0} />
              </li>
            ))}
          </ol>
        )}
      </main>
    </div>
  )
}

export function ReleaseEntry({
  release,
  locale,
  latest,
}: {
  readonly release: Release
  readonly locale: Locale
  readonly latest: boolean
}) {
  const t = ui[locale].changelog
  const id = `v${release.version}`
  return (
    <article className="release" aria-labelledby={id}>
      <header className="release-head">
        <h2 id={id}>{id}</h2>
        {latest && <span className="release-latest">{t.latest}</span>}
        <time dateTime={release.iso}>{t.date(release.date)}</time>
      </header>
      <ul className="release-changes">
        {release.changes.map((change, i) => (
          <li key={i}>
            {change.text[locale]}
            {change.pr !== null && (
              <>
                {' '}
                <a className="release-pr" href={pullUrl(change.pr)} aria-label={t.pr(change.pr)}>
                  #{change.pr}
                </a>
              </>
            )}
          </li>
        ))}
      </ul>
      <div className="release-thanks">
        <h3>{t.thanks}</h3>
        <ul>
          {release.contributors.map((login) => (
            <li key={login}>
              <a href={profileUrl(login)}>@{login}</a>
            </li>
          ))}
        </ul>
      </div>
      <a className="text-link release-link" href={releaseUrl(release.version)}>
        {t.release(release.version)} <span aria-hidden="true">→</span>
      </a>
    </article>
  )
}
