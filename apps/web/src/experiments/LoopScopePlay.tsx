import { useReducer } from 'react'

import { Cat } from '../components/Cat'
import { codeLanguages, syntaxes } from '../lesson/practice'
import {
  initialLoopScope,
  loopScopeOutcome,
  purrGuesses,
  reduceLoopScope,
  scopeCode,
  scopePlan,
  type LoopScopeGuide,
  type LoopScopeState,
} from './loopScope'
import { repeatTrace, scopes } from './repeat'
import { RepeatBlock, RepeatListing, TraceList } from './RepeatView'
import { Pick, Shell, type LabProps } from './Shell'
import type { Status } from './types'

export function loopScopeStatus(guide: LoopScopeGuide, state: LoopScopeState): Status {
  const outcome = loopScopeOutcome(state)
  const { phase } = state
  const ladder = guide.hints.miss
  return {
    stage: guide.stages[outcome],
    checks: scopes.map((scope) => ({ label: guide.checks[scope], done: state.proved[scope] })),
    hint:
      outcome === 'miss'
        ? ladder[Math.min(Math.max(state.misses - 1, 0), ladder.length - 1)]
        : undefined,
    cleared: outcome === 'done',
    now: `${syntaxes[state.language].label} / ${guide.moveLegend}: ${guide.scopeLabels[state.purr]}`,
    observed: phase.kind === 'ran' ? guide.ran(phase.run.purrs, phase.run.guess) : undefined,
  }
}

export function LoopScopePlay({ guide, cue, ai }: LabProps<LoopScopeGuide>) {
  const [state, dispatch] = useReducer(reduceLoopScope, initialLoopScope)
  const status = loopScopeStatus(guide, state)
  const { phase, language } = state
  const plan = scopePlan(state.purr)
  const code = scopeCode(language, state.purr)
  const last = phase.kind === 'ran' ? phase.run : undefined
  const trace = last ? repeatTrace(scopePlan(last.scope)) : undefined

  const run = () => {
    const next = reduceLoopScope(state, { type: 'run' })
    if (next.phase.kind === 'ran')
      cue(next.phase.run.guess === next.phase.run.purrs ? 'step' : 'hint')
    dispatch({ type: 'run' })
  }

  return (
    <Shell guide={guide} status={status} ai={ai} cue={cue}>
      <div className="xp-split">
        <div className="xp-loop-picture">
          <div className="pixel-scene xp-count-scene">
            <Cat
              label={guide.scene(last?.purrs)}
              mood={last ? (last.purrs === 1 ? 'happy' : 'wow') : 'open'}
              name={undefined}
              pulseKey={last ? `${last.scope}:${last.guess}` : 'idle'}
            />
          </div>
          <RepeatBlock
            label={guide.bracketLabel(plan.count)}
            afterLabel={guide.afterLabel}
            steps={plan.steps}
            names={guide.actions}
            moving="purr"
          />
        </div>
        <div className="code-card">
          <p className="code-head" id="scope-code-title">
            {guide.codeTitle(syntaxes[language].label)}
          </p>
          <RepeatListing
            code={code}
            moving="purr"
            lineLabel={guide.lineLabel}
            labelledBy="scope-code-title"
          />
          <Pick
            legend={guide.languageLegend}
            name="scope-language"
            className="xp-language"
            options={codeLanguages.map((l) => ({ value: l, label: syntaxes[l].label }))}
            value={language}
            onChange={(l) => dispatch({ type: 'language', language: l })}
          />
        </div>
      </div>

      <Pick
        legend={guide.moveLegend}
        name="scope-move"
        options={scopes.map((scope) => ({ value: scope, label: guide.scopeLabels[scope] }))}
        value={state.purr}
        onChange={(purr) => dispatch({ type: 'move', purr })}
      />
      <Pick
        legend={guide.guessLegend}
        name="scope-guess"
        className="xp-predict"
        options={purrGuesses.map((guess) => ({
          value: String(guess),
          label: guide.guessOption(guess),
        }))}
        value={phase.kind === 'predicting' ? phase.guess?.toString() : undefined}
        onChange={(value) => {
          const guess = purrGuesses.find((g) => String(g) === value)
          if (guess !== undefined) dispatch({ type: 'guess', guess })
        }}
      />
      <button type="button" className="btn primary big xp-wide" onClick={run}>
        {guide.runButton}
      </button>

      {last && trace && (
        <>
          <p className={last.guess === last.purrs ? 'xp-result ok' : 'xp-result off'}>
            {guide.ran(last.purrs, last.guess)}
          </p>
          <h2 id="scope-trace-title">{guide.traceTitle}</h2>
          <TraceList
            key={`${last.scope}:${last.guess}`}
            trace={trace}
            names={guide.actions}
            round={guide.round}
            afterRound={guide.afterRound}
            marked="purr"
            labelledBy="scope-trace-title"
          />
        </>
      )}

      {Object.keys(state.shown).length > 0 && (
        <section className="xp-compare" aria-labelledby="scope-compare-title">
          <h2 id="scope-compare-title">{guide.compareTitle}</h2>
          <ul>
            {scopes.map((scope) => {
              const shown = state.shown[scope]
              return (
                <li key={scope} className={shown ? undefined : 'empty'}>
                  <strong>{guide.scopeLabels[scope]}</strong>
                  <span>{shown ? guide.ran(shown.purrs, shown.guess) : guide.compareEmpty}</span>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </Shell>
  )
}
