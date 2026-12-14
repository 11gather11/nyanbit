import { useShownTheme, type Theme } from '../settings'

export function ThemeToggle({
  theme,
  choose,
  labels,
}: {
  readonly theme: Theme | undefined
  readonly choose: (theme: Theme) => void
  readonly labels: { readonly label: string } & Readonly<Record<Theme, string>>
}) {
  const shown = useShownTheme(theme)
  return (
    <div className="theme-toggle" role="group" aria-label={labels.label}>
      {(['day', 'night'] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={shown === value}
          onClick={() => choose(value)}
        >
          {labels[value]}
        </button>
      ))}
    </div>
  )
}
