import { ui } from '../i18n'
import type { Locale } from '../lesson/types'
import { changelogPath, latestRelease, repository } from '../releases'
import { Link } from './Link'

export function SiteFooter({ locale }: { readonly locale: Locale }) {
  const t = ui[locale].footer
  return (
    <footer className="site-foot" lang={locale}>
      <p className="foot-tagline">{t.tagline}</p>
      <nav className="foot-nav" aria-label={t.nav}>
        <Link href={changelogPath(locale)}>
          {latestRelease ? `${t.changelog} · ${t.latest(latestRelease.version)}` : t.changelog}
        </Link>
        <a href={repository}>{t.source}</a>
      </nav>
      <p className="foot-license">
        Nyanbit © 11gather11 ·{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" rel="license">
          CC BY 4.0
        </a>{' '}
        <span>{t.licenseScope}</span>
      </p>
    </footer>
  )
}
