import { useCallback } from 'react'

import { useAiSheet } from '../components/AiSheet'
import { CatFace } from '../components/Cat'
import { homePath, Link } from '../components/Link'
import { Settings } from '../components/Settings'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import { mapPath } from '../lesson/activities'
import { lessonPath } from '../lesson/catalog'
import { playCue, useSettings, type Cue } from '../settings'
import { findExperiment, type ExperimentGuide } from './catalog'
import { ConditionsPlay } from './ConditionsPlay'
import { CounterexamplePlay } from './CounterexamplePlay'
import { InputOutputPlay } from './InputOutputPlay'
import { LoopCountPlay } from './LoopCountPlay'
import { LoopNotifyPlay } from './LoopNotifyPlay'
import { LoopScopePlay } from './LoopScopePlay'
import { SavePlay } from './SavePlay'
import type { LabProps } from './Shell'
import { StatePlay } from './StatePlay'

export function ExperimentPage({ guide }: { readonly guide: ExperimentGuide }) {
  const t = ui[guide.locale]
  const [settings, updateSettings] = useSettings()
  const ai = useAiSheet()
  const other = findExperiment(t.otherLanguage.locale, guide.slug)
  const { sound, sfxVolume } = settings
  const cue = useCallback(
    (name: Cue) => {
      if (sound) playCue(name, sfxVolume)
    },
    [sound, sfxVolume],
  )

  return (
    <div className={`first-page xp-page xp-${guide.slug}`}>
      <header className="lesson-bar">
        <Link className="brand" href={homePath(guide.locale)}>
          <CatFace className="brand-mark" />
          Nyanbit
        </Link>
        <ThemeToggle
          theme={settings.theme}
          choose={(theme) => updateSettings({ theme })}
          labels={t.theme}
        />
        <div className="bar-actions">
          {other && (
            <Link className="chip" href={lessonPath(other)} lang={other.locale}>
              {t.otherLanguage.label}
            </Link>
          )}
          <Link className="chip" href={mapPath(guide.locale)}>
            {t.mapLink}
          </Link>
          <button type="button" className="chip" onClick={() => ai.open()}>
            {t.learnWithAi}
          </button>
          <Settings t={t} locale={guide.locale} settings={settings} update={updateSettings} />
        </div>
      </header>
      <Lab guide={guide} cue={cue} ai={ai} />
    </div>
  )
}

function Lab({ guide, ...rest }: LabProps<ExperimentGuide>) {
  switch (guide.slug) {
    case 'input-output':
      return <InputOutputPlay guide={guide} {...rest} />
    case 'state':
      return <StatePlay guide={guide} {...rest} />
    case 'save':
      return <SavePlay guide={guide} {...rest} />
    case 'conditions':
      return <ConditionsPlay guide={guide} {...rest} />
    case 'loop-count':
      return <LoopCountPlay guide={guide} {...rest} />
    case 'loop-scope':
      return <LoopScopePlay guide={guide} {...rest} />
    case 'loop-notify':
      return <LoopNotifyPlay guide={guide} {...rest} />
    case 'counterexample':
      return <CounterexamplePlay guide={guide} {...rest} />
  }
}
