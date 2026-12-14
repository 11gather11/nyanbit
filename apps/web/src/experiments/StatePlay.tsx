import { useReducer } from 'react'

import { PixelIcon } from './PixelIcon'
import { Pick, Shell, type LabProps } from './Shell'
import {
  initialStateLab,
  jarResults,
  lampResults,
  lastPress,
  reduceStateLab,
  stateOutcome,
  type StateEvent,
  type StateGuide,
  type StateLab,
  type StatePress,
} from './stateLab'
import type { Status } from './types'

function describe(guide: StateGuide, press: StatePress): string {
  return press.device === 'lamp'
    ? guide.pressed(
        guide.lamp.now(press.before),
        guide.lamp.results[press.result],
        guide.lamp.results[press.predicted],
      )
    : guide.pressed(
        guide.jar.now(press.before),
        guide.jar.results[press.result],
        guide.jar.results[press.predicted],
      )
}

export function stateStatus(guide: StateGuide, state: StateLab): Status {
  const outcome = stateOutcome(state)
  const last = lastPress(state)
  const { proved } = state
  return {
    stage: guide.stages[outcome],
    checks: [
      { label: guide.checks.fromOff, done: proved.fromOff },
      { label: guide.checks.fromOn, done: proved.fromOn },
      { label: guide.checks.empty, done: proved.empty },
    ],
    hint:
      outcome === 'lampMiss' && last?.device === 'lamp'
        ? guide.hints.lamp(guide.lamp.now(last.before))
        : outcome === 'jarMiss' && last?.device === 'jar'
          ? guide.hints.jar(guide.jar.now(last.before))
          : undefined,
    cleared: outcome === 'done',
    now: `${guide.lamp.title}: ${guide.lamp.now(state.lamp.on)} / ${guide.jar.title}: ${guide.jar.now(state.jar.left)}`,
    observed:
      last &&
      `${last.device === 'lamp' ? guide.lamp.title : guide.jar.title}: ${describe(guide, last)}`,
  }
}

export function StatePlay({ guide, cue, ai }: LabProps<StateGuide>) {
  const [state, dispatch] = useReducer(reduceStateLab, initialStateLab)
  const status = stateStatus(guide, state)
  const last = lastPress(state)

  const send = (event: StateEvent) => {
    if (event.type === 'press') {
      const next = reduceStateLab(state, event)
      const press = lastPress(next)
      cue(press && press !== last && press.predicted !== press.result ? 'hint' : 'step')
    }
    dispatch(event)
  }

  return (
    <Shell guide={guide} status={status} ai={ai} cue={cue}>
      <div className="xp-devices">
        <section className="xp-card xp-device" aria-labelledby="xp-lamp-title">
          <h2 id="xp-lamp-title">{guide.lamp.title}</h2>
          <div className={state.lamp.on ? 'xp-device-view lit' : 'xp-device-view'}>
            <PixelIcon name={state.lamp.on ? 'lampOn' : 'lampOff'} key={String(state.lamp.on)} />
          </div>
          <p className="xp-now">
            <small>{guide.nowLabel}</small>
            <strong>{guide.lamp.now(state.lamp.on)}</strong>
          </p>
          <Pick
            legend={guide.predictLegend}
            name="state-lamp"
            options={lampResults.map((result) => ({
              value: result,
              label: guide.lamp.results[result],
            }))}
            value={state.lamp.prediction}
            onChange={(result) => send({ type: 'predictLamp', result })}
          />
          <button
            type="button"
            className="btn primary"
            onClick={() => send({ type: 'press', device: 'lamp' })}
          >
            {guide.lamp.button}
          </button>
        </section>

        <section className="xp-card xp-device" aria-labelledby="xp-jar-title">
          <h2 id="xp-jar-title">{guide.jar.title}</h2>
          <div className="xp-device-view">
            <PixelIcon name="jar" snacks={state.jar.left} key={state.jar.left} />
          </div>
          <p className="xp-now">
            <small>{guide.nowLabel}</small>
            <strong>{guide.jar.now(state.jar.left)}</strong>
          </p>
          <Pick
            legend={guide.predictLegend}
            name="state-jar"
            options={jarResults.map((result) => ({
              value: result,
              label: guide.jar.results[result],
            }))}
            value={state.jar.prediction}
            onChange={(result) => send({ type: 'predictJar', result })}
          />
          <button
            type="button"
            className="btn primary"
            onClick={() => send({ type: 'press', device: 'jar' })}
          >
            {guide.jar.button}
          </button>
          {state.jar.left === 0 && (
            <button type="button" className="text-link" onClick={() => send({ type: 'refill' })}>
              {guide.jar.refill}
            </button>
          )}
        </section>
      </div>

      <section className="xp-history" aria-labelledby="xp-history-title">
        <h2 id="xp-history-title">{guide.history.title}</h2>
        {state.history.length === 0 ? (
          <p>{guide.history.empty}</p>
        ) : (
          <ol>
            {state.history.map((press, i) => (
              <li key={i} className={press.predicted === press.result ? 'ok' : 'off'}>
                <small>{press.device === 'lamp' ? guide.lamp.title : guide.jar.title}</small>
                {describe(guide, press)}
              </li>
            ))}
          </ol>
        )}
      </section>
    </Shell>
  )
}
