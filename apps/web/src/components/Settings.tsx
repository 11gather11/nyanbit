import { Volume2, VolumeX } from 'lucide-react'
import { useRef } from 'react'

import { soundText } from '../companion/text'
import type { UiText } from '../i18n'
import type { Locale } from '../lesson/types'
import { unlockMusic } from '../music'
import { playCue, type Settings as SettingsValue } from '../settings'
import { closeOnBackdrop } from './AiSheet'

export function Settings({
  t,
  locale,
  settings,
  update,
  restart,
}: {
  readonly t: UiText
  readonly locale: Locale
  readonly settings: SettingsValue
  readonly update: (change: Partial<SettingsValue>) => void
  readonly restart?: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const toggleSound = () => {
    const sound = !settings.sound
    update({ sound })
    if (sound) playCue('correct', settings.sfxVolume)
  }
  const s = soundText[locale]
  return (
    <>
      <button
        type="button"
        className="chip icon"
        aria-label={t.sound}
        aria-pressed={settings.sound}
        title={t.sound}
        onClick={toggleSound}
      >
        {settings.sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
      </button>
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
            <input type="checkbox" checked={settings.sound} onChange={toggleSound} />
            <span>{t.sound}</span>
          </label>
          <Volume
            label={s.sfxVolume}
            value={settings.sfxVolume}
            change={(sfxVolume) => update({ sfxVolume })}
            done={() => settings.sound && playCue('step', settings.sfxVolume)}
          />
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.music}
              onChange={(e) => {
                // The click is the gesture browsers wait for before any sound may start.
                if (e.target.checked) unlockMusic()
                update({ music: e.target.checked })
              }}
            />
            <span>{s.music}</span>
          </label>
          <Volume
            label={s.musicVolume}
            value={settings.musicVolume}
            change={(musicVolume) => update({ musicVolume })}
          />
          <p className="sheet-lead sound-note">{s.musicNote}</p>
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

function Volume({
  label,
  value,
  change,
  done,
}: {
  readonly label: string
  readonly value: number
  readonly change: (value: number) => void
  readonly done?: () => void
}) {
  return (
    <label className="volume">
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={10}
        value={Math.round(value * 100)}
        onChange={(e) => change(Number(e.target.value) / 100)}
        onPointerUp={done}
        onKeyUp={done}
      />
    </label>
  )
}
