import { useReducer, useState } from 'react'

import { Cat } from '../components/Cat'
import {
  initialIo,
  ioActions,
  ioGoal,
  ioInputs,
  ioOutcome,
  ioOutputOf,
  ioOutputs,
  reduceIo,
  type InputOutputGuide,
  type IoInput,
  type IoState,
} from './inputOutput'
import { PixelIcon } from './PixelIcon'
import { Pick, Shell, type LabProps } from './Shell'
import type { Status } from './types'

export function ioStatus(guide: InputOutputGuide, state: IoState): Status {
  const outcome = ioOutcome(state)
  const { last } = state
  const inputLabel = last ? guide.inputs[last.input].label : ''
  return {
    stage: guide.stages[outcome],
    checks: ioInputs.map((input) => ({ label: guide.checks[input], done: state.proved[input] })),
    hint:
      last && outcome === 'wrongWire'
        ? guide.hints.wire(inputLabel, guide.outputs[ioOutputOf[last.action]].shows)
        : outcome === 'wrongGuess'
          ? guide.hints.guess(inputLabel)
          : undefined,
    cleared: outcome === 'done',
    now: ioInputs
      .map((input) => `${guide.inputs[input].label} → ${guide.actions[state.wires[input]]}`)
      .join(' / '),
    observed: last
      ? `${guide.pressed({
          input: inputLabel,
          action: guide.actions[last.action],
          shows: guide.outputs[ioOutputOf[last.action]].shows,
        })} (${guide.guessed(
          guide.outputs[last.predicted].label,
          guide.outputs[ioOutputOf[last.action]].label,
        )})`
      : undefined,
  }
}

export function InputOutputPlay({ guide, cue, ai }: LabProps<InputOutputGuide>) {
  const [state, dispatch] = useReducer(reduceIo, initialIo)
  // Replays the output's animation on every press, even a repeat of the same one.
  const [presses, setPresses] = useState(0)
  const status = ioStatus(guide, state)
  const active = state.last && ioOutputOf[state.last.action]

  const press = (input: IoInput) => {
    const next = reduceIo(state, { type: 'press', input })
    if (next.last !== state.last) setPresses((n) => n + 1)
    const outcome = ioOutcome(next)
    cue(
      outcome === 'unpredicted' || outcome === 'wrongWire' || outcome === 'wrongGuess'
        ? 'hint'
        : 'step',
    )
    dispatch({ type: 'press', input })
  }

  return (
    <Shell guide={guide} status={status} ai={ai} cue={cue}>
      <div className="xp-card xp-order">
        <h2>{guide.order.title}</h2>
        <ul>
          {ioInputs.map((input) => (
            <li key={input} className={state.proved[input] ? 'done' : undefined}>
              {guide.order.lines[input]}
            </li>
          ))}
        </ul>
      </div>

      <div className="xp-board">
        <div className="xp-wires">
          {ioInputs.map((input) => (
            <div key={input} className="xp-wire">
              <p className="xp-wire-from">
                <PixelIcon name={input} />
                <span>
                  <small>{guide.chainLabel.input}</small>
                  {guide.inputs[input].label}
                </span>
              </p>
              <Pick
                legend={
                  <>
                    <small>{guide.chainLabel.action}</small>
                    {guide.wireLegend(guide.inputs[input].label)}
                  </>
                }
                name={`io-wire-${input}`}
                options={ioActions.map((action) => ({
                  value: action,
                  label: guide.actions[action],
                }))}
                value={state.wires[input]}
                onChange={(action) => dispatch({ type: 'wire', input, action })}
              />
            </div>
          ))}
        </div>

        <div className="xp-outputs" role="group" aria-label={guide.chainLabel.output}>
          {ioOutputs.map((output) => {
            const on = active === output
            return (
              <figure key={`${output}:${on ? presses : 0}`} className={on ? 'xp-out on' : 'xp-out'}>
                {output === 'cat' ? (
                  <div
                    className={on ? 'pixel-scene xp-out-cat react-jump' : 'pixel-scene xp-out-cat'}
                  >
                    <Cat
                      label={on ? guide.outputs.cat.shows : guide.outputs.cat.idle}
                      mood={on ? 'happy' : 'open'}
                      name={undefined}
                    />
                  </div>
                ) : (
                  <PixelIcon name={output === 'lamp' ? (on ? 'lampOn' : 'lampOff') : 'speaker'} />
                )}
                {output === 'speaker' && on && (
                  <span className="xp-bubble" aria-hidden="true">
                    {guide.meow}
                  </span>
                )}
                <figcaption>
                  {guide.outputs[output].label}
                  <span className="xp-out-state">
                    {on ? guide.outputs[output].shows : guide.outputs[output].idle}
                  </span>
                </figcaption>
              </figure>
            )
          })}
        </div>
      </div>

      <Pick
        legend={guide.predictLegend}
        name="io-predict"
        className="xp-predict"
        options={ioOutputs.map((output) => ({ value: output, label: guide.outputs[output].label }))}
        value={state.prediction}
        onChange={(output) => dispatch({ type: 'predict', output })}
      />

      {state.unpredicted && (
        <p className="xp-result off" role="alert">
          {guide.locale === 'ja'
            ? '上の3つから予想を選んで、もう一度押そう。'
            : 'Pick one of the three predictions above, then press again.'}
        </p>
      )}
      <div className="xp-actions">
        {ioInputs.map((input) => (
          <button
            key={input}
            type="button"
            className="btn primary big"
            onClick={() => press(input)}
          >
            <PixelIcon name={input} />
            {guide.inputs[input].press}
          </button>
        ))}
      </div>

      {state.last && (
        <div className="xp-last">
          <h2>{guide.lastTitle}</h2>
          <ol className="xp-chain">
            <li>
              <small>{guide.chainLabel.input}</small>
              {guide.inputs[state.last.input].label}
            </li>
            <li className={state.last.action === ioGoal[state.last.input] ? 'ok' : 'off'}>
              <small>{guide.chainLabel.action}</small>
              {guide.actions[state.last.action]}
            </li>
            <li>
              <small>{guide.chainLabel.output}</small>
              {guide.outputs[ioOutputOf[state.last.action]].shows}
            </li>
          </ol>
          <p className="xp-guess">
            {guide.guessed(
              guide.outputs[state.last.predicted].label,
              guide.outputs[ioOutputOf[state.last.action]].label,
            )}
          </p>
        </div>
      )}
    </Shell>
  )
}
