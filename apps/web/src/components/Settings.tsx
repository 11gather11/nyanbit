import { useRef } from 'react'

import type { UiText } from '../i18n'
import { playCue, type Settings as SettingsValue } from '../settings'
import { closeOnBackdrop } from './AiSheet'

// The settings button for a lesson bar and the sheet it opens.
export function Settings({
  t,
  settings,
  update,
  restart,
}: {
  readonly t: UiText
  readonly settings: SettingsValue
  readonly update: (change: Partial<SettingsValue>) => void
  readonly restart?: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        type="button"
        className="chip icon"
        aria-label={t.settings}
        onClick={() => dialogRef.current?.showModal()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
          <circle cx="16" cy="7" r="2.2" />
          <circle cx="10" cy="17" r="2.2" />
        </svg>
      </button>
      <dialog
        className="sheet"
        ref={dialogRef}
        aria-labelledby="settings-title"
        onClick={closeOnBackdrop}
      >
        <form method="dialog">
          <h2 id="settings-title">{t.settings}</h2>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.calm}
              onChange={(e) => update({ calm: e.target.checked })}
            />
            <span>{t.calm}</span>
          </label>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.sound}
              onChange={(e) => {
                update({ sound: e.target.checked })
                if (e.target.checked) playCue('correct')
              }}
            />
            <span>{t.sound}</span>
          </label>
          {restart && (
            <button className="btn ghost wide" value="close" onClick={restart}>
              {t.restart}
            </button>
          )}
          <button className="btn primary wide" value="close">
            {t.close}
          </button>
        </form>
      </dialog>
    </>
  )
}
