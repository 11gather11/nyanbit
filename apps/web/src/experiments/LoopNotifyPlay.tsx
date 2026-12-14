import { useReducer, type CSSProperties } from 'react'

import { codeLanguages, syntaxes } from '../lesson/practice'
import {
  initialLoopNotify,
  loopNotifyOutcome,
  noticesIn,
  notifyCode,
  notifyPlan,
  photoChoices,
  reduceLoopNotify,
  verified,
  type LoopNotifyGuide,
  type LoopNotifyState,
} from './loopNotify'
import { PixelIcon } from './PixelIcon'
import { scopes } from './repeat'
import { RepeatBlock, RepeatListing, TraceList } from './RepeatView'
import { Pick, Shell, type LabProps } from './Shell'
import type { Status } from './types'

export function loopNotifyStatus(guide: LoopNotifyGuide, state: LoopNotifyState): Status {
  const outcome = loopNotifyOutcome(state)
  const { phase } = state
  const ladder = guide.hints.tooMany
  const results = scopes.map((scope) => state.results[scope])
  return {
    stage: guide.stages[outcome],
    checks: [
      { label: guide.checks.seen, done: state.tried },
      {
        label: guide.checks.fixed,
        done: results.some((r) => photoChoices.some((n) => n > 1 && r[n] === 1)),
      },
      { label: guide.checks.otherCount, done: results.some(verified) },
    ],
    hint:
      outcome === 'tooMany' && state.tooMany > 1
        ? ladder[Math.min(state.tooMany - 2, ladder.length - 1)]
        : undefined,
    cleared: outcome === 'done',
    now: `${syntaxes[state.language].label} / ${guide.moveLegend}: ${guide.scopeLabels[state.notify]} / ${guide.photosLegend}: ${guide.photosOption(state.photos)}`,
    observed: phase.kind === 'ran' ? guide.ran(phase.run.photos, noticesIn(phase.run)) : undefined,
  }
}

export function LoopNotifyPlay({ guide, cue, ai }: LabProps<LoopNotifyGuide>) {
  const [state, dispatch] = useReducer(reduceLoopNotify, initialLoopNotify)
  const status = loopNotifyStatus(guide, state)
  const { phase, language } = state
  const plan = notifyPlan(state.photos, state.notify)
  const code = notifyCode(language, state.photos, state.notify)
  const last = phase.kind === 'ran' ? phase.run : undefined
  const notices = last ? noticesIn(last) : 0

  const run = () => {
    const next = reduceLoopNotify(state, { type: 'run' })
    cue(next.phase.kind === 'ran' && noticesIn(next.phase.run) > 1 ? 'hint' : 'step')
    dispatch({ type: 'run' })
  }

  return (
    <Shell guide={guide} status={status} ai={ai} cue={cue}>
      <p className="xp-sim" role="note">
        {guide.simulation}
      </p>
      <p className="xp-say me">{guide.request}</p>

      <div className="xp-split">
        <div className="xp-loop-picture">
          <ul className="xp-photos">
            {Array.from({ length: state.photos }, (_, i) => {
              const tidied = last !== undefined && last.photos === state.photos
              return (
                <li key={i} className={tidied ? 'done' : undefined}>
                  <PixelIcon name="photo" />
                  <span className="sr-only">{guide.photoLabel(i + 1, tidied)}</span>
                </li>
              )
            })}
          </ul>
          <RepeatBlock
            label={guide.bracketLabel(plan.count)}
            afterLabel={guide.afterLabel}
            steps={plan.steps}
            names={guide.actions}
            moving="notify"
          />
        </div>
        <div className="code-card">
          <p className="code-head" id="notify-code-title">
            {guide.codeTitle(syntaxes[language].label)}
          </p>
          <RepeatListing
            code={code}
            moving="notify"
            lineLabel={guide.lineLabel}
            labelledBy="notify-code-title"
          />
          <Pick
            legend={guide.languageLegend}
            name="notify-language"
            className="xp-language"
            options={codeLanguages.map((l) => ({ value: l, label: syntaxes[l].label }))}
            value={language}
            onChange={(l) => dispatch({ type: 'language', language: l })}
          />
        </div>
      </div>

      <Pick
        legend={guide.moveLegend}
        name="notify-move"
        options={scopes.map((scope) => ({ value: scope, label: guide.scopeLabels[scope] }))}
        value={state.notify}
        onChange={(notify) => dispatch({ type: 'move', notify })}
      />
      <Pick
        legend={guide.photosLegend}
        name="notify-photos"
        options={photoChoices.map((count) => ({
          value: String(count),
          label: guide.photosOption(count),
        }))}
        value={String(state.photos)}
        onChange={(value) => {
          const photos = photoChoices.find((count) => String(count) === value)
          if (photos !== undefined) dispatch({ type: 'photos', photos })
        }}
      />
      <button type="button" className="btn primary big xp-wide" onClick={run}>
        {guide.runButton}
      </button>

      {last && (
        <>
          <p className={notices === 1 ? 'xp-result ok' : 'xp-result off'}>
            {guide.ran(last.photos, notices)}
          </p>
          <section className="xp-phone" aria-labelledby="notify-phone-title">
            <h2 id="notify-phone-title">{guide.phoneTitle}</h2>
            <ul key={`${last.notify}:${last.photos}`}>
              {Array.from({ length: notices }, (_, i) => (
                <li key={i} style={{ '--delay': `${i * 200}ms` } as CSSProperties}>
                  <PixelIcon name="bell" />
                  <span>{guide.notice}</span>
                </li>
              ))}
            </ul>
          </section>
          <h2 id="notify-trace-title">{guide.traceTitle}</h2>
          <TraceList
            key={`${last.notify}:${last.photos}:trace`}
            trace={last.trace}
            names={guide.actions}
            round={guide.round}
            afterRound={guide.afterRound}
            marked="notify"
            labelledBy="notify-trace-title"
          />
        </>
      )}

      {state.tried && (
        <section className="xp-compare" aria-labelledby="notify-tested-title">
          <h2 id="notify-tested-title">{guide.testedTitle}</h2>
          <ul>
            {scopes.map((scope) => (
              <li key={scope}>
                <strong>{guide.scopeLabels[scope]}</strong>
                <span>
                  {photoChoices
                    .flatMap((count) => {
                      const notices = state.results[scope][count]
                      return notices === undefined ? [] : [guide.tested(count, notices)]
                    })
                    .join(' / ') || guide.untested}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Shell>
  )
}
