import { CatFace } from '../components/Cat'
import { Link } from '../components/Link'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import { mapPath } from '../lesson/activities'
import type { Locale } from '../lesson/types'
import { useSettings } from '../settings'
import { studioPath, type StationId } from '../studio/catalog'
import { notebookPath } from './starters'

export function Header({
  locale,
  page,
  station,
}: {
  readonly locale: Locale
  readonly page: 'home' | 'notebook' | 'studio'
  readonly station?: StationId | undefined
}) {
  const [settings, update] = useSettings()
  const { otherLanguage, theme, mapLink } = ui[locale]
  const home = (language: Locale) => (language === 'ja' ? '/' : '/en/')
  return (
    <header className="site-bar nb-top">
      <Link className="brand" href={home(locale)}>
        <CatFace className="brand-mark" />
        Nyanbit
      </Link>
      <nav className="site-nav" aria-label={locale === 'ja' ? 'サイト' : 'Site'}>
        {page !== 'studio' && (
          <Link className="st-nav" href={studioPath(locale)}>
            {locale === 'ja' ? '工房' : 'Studio'}
          </Link>
        )}
        <Link href={mapPath(locale)}>{mapLink}</Link>
        {page === 'home' && (
          <a className="nb-about" href="#about">
            {locale === 'ja' ? 'Nyanbitについて' : 'About'}
          </a>
        )}
        <Link
          lang={otherLanguage.locale}
          href={
            page === 'home'
              ? home(otherLanguage.locale)
              : page === 'studio'
                ? studioPath(otherLanguage.locale, station)
                : notebookPath(otherLanguage.locale)
          }
        >
          {otherLanguage.label}
        </Link>
      </nav>
      <ThemeToggle
        theme={settings.theme}
        choose={(value) => update({ theme: value })}
        labels={theme}
      />
    </header>
  )
}
