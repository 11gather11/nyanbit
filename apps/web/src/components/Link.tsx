import { createContext, useContext, type MouseEvent, type ReactNode } from 'react'

import type { Locale } from '../lesson/types'

export function homePath(locale: Locale): string {
  return locale === 'ja' ? '/' : `/${locale}/`
}

export const NavigateContext = createContext<(to: string) => void>((to) => {
  location.assign(to)
})

export function revealHash() {
  if (!location.hash) return
  let id: string
  try {
    id = decodeURIComponent(location.hash.slice(1))
  } catch {
    return
  }
  const target = document.getElementById(id)
  if (!target) return
  const fold = target.closest('details')
  if (fold) fold.open = true
  target.scrollIntoView({ behavior: 'instant' })
}

export function Link({
  href,
  className,
  children,
  lang,
}: {
  readonly href: string
  readonly className?: string
  readonly children: ReactNode
  readonly lang?: string
}) {
  const navigate = useContext(NavigateContext)
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return
    // A section of this same page: the browser scrolls there without loading anything.
    const target = new URL(href, location.href)
    if (target.pathname === location.pathname && target.hash) {
      // Reopening a collapsed section at the current URL won't fire hashchange.
      if (target.hash === location.hash) revealHash()
      return
    }
    event.preventDefault()
    navigate(href)
  }
  return (
    <a href={href} className={className} onClick={onClick} lang={lang}>
      {children}
    </a>
  )
}
