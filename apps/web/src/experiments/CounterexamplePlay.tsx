import { useReducer } from 'react'

import { Cat } from '../components/Cat'
import { CodeBlock } from '../components/CodeBlock'
import { ui } from '../i18n'
import { codeLanguages, syntaxes } from '../lesson/practice'
import type { LineStatus } from '../lesson/progress'
import {
  caseView,
  counterexampleCode,
  counterexampleOutcome,
  fits,
  initialCounterexample,
  nameLength,
  operatorLine,
  operators,
  reduceCounterexample,
  suggested,
  type CounterexampleGuide,
  type CounterexampleState,
} from './counterexample'
import { PixelIcon } from './PixelIcon'
import { Pick, Shell, type LabProps } from './Shell'
import type { Status } from './types'

export function counterexampleStatus(
  guide: CounterexampleGuide,
  state: CounterexampleState,
): Status {
  const outcome = counterexampleOutcome(state, guide.names)
  const fixed =
    state.found !== undefined &&
    state.operator !== suggested &&
    caseView(state, state.found).kind === 'pass'
  const lastResult = state.last === undefined ? undefined : state.results[state.last]
  return {
    stage: guide.stages[outcome],
    checks: [
      { label: guide.checks.found, done: state.found !== undefined },
      { label: guide.checks.fixed, done: fixed },
      { label: guide.checks.verified, done: outcome === 'done' },
    ],
    hint:
      outcome === 'wrongRule'
        ? guide.hints.wrongRule
        : outcome === 'fixing'
          ? guide.hints.fixing
          : undefined,
    cleared: outcome === 'done',
    now: `${guide.operatorLabel}: ${counterexampleCode(state.language, state.operator)[operatorLine - 1]?.trim() ?? ''}`,
    observed:
      state.last !== undefined && lastResult
        ? `${state.last}: ${guide.fitsLabel[lastResult.expected ? 'yes' : 'no']} / ${guide.said(
            fits(lastResult.operator, nameLength(state.last)),
          )}`
        : undefined,
  }
}

export function CounterexamplePlay({ guide, cue, ai }: LabProps<CounterexampleGuide>) {
  const [state, dispatch] = useReducer(reduceCounterexample, initialCounterexample)
  const status = counterexampleStatus(guide, state)
  const t = ui[guide.locale]
  const lines = counterexampleCode(state.language, state.operator)
  const changed = state.operator !== suggested
  const statuses = lines.map((_, i): LineStatus =>
    changed && i + 1 === operatorLine ? 'target' : 'waiting',
  )
  const shown = state.last === undefined ? undefined : caseView(state, state.last)

  const run = (name: string) => {
    const next = reduceCounterexample(state, { type: 'run', name })
    const view = caseView(next, name)
    cue(view.kind !== 'pass' || view.expected !== view.fits ? 'hint' : 'step')
    dispatch({ type: 'run', name })
  }

  return (
    <Shell guide={guide} status={status} ai={ai} cue={cue}>
      <p className="xp-sim" role="note">
        {guide.fictional}
      </p>

      <div className="xp-chat">
        <p className="xp-say me">
          <small>{guide.request.who}</small>
          {guide.request.text}
        </p>
        <p className="xp-say ai">
          <PixelIcon name="robot" />
          <span>
            <small>{guide.reply.who}</small>
            {guide.reply.text} {guide.reply.tested}
          </span>
        </p>
      </div>

      <p className="xp-card xp-rule">{guide.rule}</p>

      <Pick
        legend={guide.languageLegend}
        name="cx-language"
        options={codeLanguages.map((l) => ({ value: l, label: syntaxes[l].label }))}
        value={state.language}
        onChange={(language) => dispatch({ type: 'language', language })}
      />

      <div className="code-card">
        <p className="code-head">
          <span>{guide.codeTitle(syntaxes[state.language].label)}</span>
        </p>
        <CodeBlock lines={lines} statuses={statuses} lineLabel={t.lineLabel} />
        <Pick
          legend={guide.operatorLabel}
          name="cx-operator"
          className="xp-operator"
          options={operators.map((operator) => ({
            value: operator,
            label: <code>{operator}</code>,
          }))}
          value={state.operator}
          onChange={(operator) => dispatch({ type: 'operator', operator })}
        />
      </div>

      <section className="xp-tests" aria-labelledby="xp-tests-title">
        <h2 id="xp-tests-title">{guide.testsTitle}</h2>
        <div className="xp-split">
          <div className="pixel-scene xp-tag-scene">
            <Cat
              label={guide.sceneFor(
                state.last ?? '',
                shown && (shown.kind === 'pass' || shown.kind === 'fail') ? shown.fits : undefined,
              )}
              mood={shown?.kind === 'fail' ? 'hmm' : shown?.kind === 'pass' ? 'happy' : 'open'}
              name={
                state.last !== undefined &&
                shown?.kind !== 'unrun' &&
                shown?.kind !== 'stale' &&
                shown?.fits
                  ? state.last
                  : undefined
              }
              pulseKey={state.last ?? 'idle'}
            />
          </div>
          <ul className="xp-cases">
            {guide.names.map((name) => {
              const view = caseView(state, name)
              const expected = state.expected[name]
              return (
                <li key={name} className={`xp-case ${view.kind}`}>
                  <p className="xp-case-name">
                    <strong>{name}</strong>
                    <small>{guide.letters(nameLength(name))}</small>
                  </p>
                  <Pick
                    legend={guide.expectLegend(name)}
                    name={`cx-expect-${name}`}
                    options={[
                      { value: 'yes', label: guide.fitsLabel.yes },
                      { value: 'no', label: guide.fitsLabel.no },
                    ]}
                    value={expected === undefined ? undefined : expected ? 'yes' : 'no'}
                    onChange={(answer) =>
                      dispatch({ type: 'expect', name, fits: answer === 'yes' })
                    }
                  />
                  <button type="button" className="btn" onClick={() => run(name)}>
                    {guide.runButton(name)}
                  </button>
                  <p className="xp-case-result" role="status">
                    {(view.kind === 'pass' || view.kind === 'fail') && (
                      <>
                        <span>{guide.said(view.fits)}</span>
                        <span>{guide.predictMatch(view.fits === view.expected)}</span>
                      </>
                    )}
                    <span className="xp-verdict">
                      {view.kind === 'stale' && view.reason === 'expectation'
                        ? guide.revised
                        : guide.verdict[view.kind]}
                    </span>
                  </p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </Shell>
  )
}
