import type { Locale } from '../lesson/types'

export function DisplayRule({
  locale,
  hideMarked,
  choose,
}: {
  readonly locale: Locale
  readonly hideMarked: boolean
  readonly choose: (hide: boolean) => void
}) {
  const ja = locale === 'ja'
  return (
    <div
      className="nb-switch"
      role="group"
      aria-label={ja ? 'チェックした後の動き' : 'After checking'}
    >
      <button type="button" aria-pressed={hideMarked} onClick={() => choose(true)}>
        {ja ? 'いったん隠す' : 'Hide it'}
      </button>
      <button type="button" aria-pressed={!hideMarked} onClick={() => choose(false)}>
        {ja ? '見せたまま' : 'Keep it visible'}
      </button>
    </div>
  )
}
