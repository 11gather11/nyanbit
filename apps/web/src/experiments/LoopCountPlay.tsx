import { useReducer } from 'react'

import { Cat } from '../components/Cat'
import {
  byHandGoal,
  countChoices,
  imagined,
  initialLoopCount,
  lastTrace,
  loopCountOutcome,
  petsIn,
  purrsIn,
  reduceLoopCount,
  type LoopCountEvent,
  type LoopCountGuide,
  type LoopCountState,
} from './loopCount'
import { PawTally } from './RepeatView'
import { Pick, Shell, type LabProps } from './Shell'
import type { Status } from './types'

export function loopCountStatus(guide: LoopCountGuide, state: LoopCountState): Status {
  const outcome = loopCountOutcome(state)
  const trace = lastTrace(state)
  const pets = petsIn(trace)
  const purrs = purrsIn(trace)
  const asked = state.phase === 'ask' ? state.runs : []
  return {
    stage: guide.stages[outcome],
    checks: [
      { label: guide.checks.byHand, done: state.phase !== 'byHand' || pets >= byHandGoal },
      { label: guide.checks.asked, done: asked.length > 0 },
      { label: guide.checks.changed, done: outcome === 'done' },
    ],
    hint: outcome === 'sameCount' ? guide.hints.sameCount : undefined,
    cleared: outcome === 'done',
    now:
      state.phase === 'ask'
        ? `${guide.countLegend} ${guide.countOption(state.count)}`
        : state.phase === 'imagine'
          ? guide.imagineTally(byHandGoal, imagined)
          : guide.tally(state.pets, byHandGoal),
    observed: trace && guide.result(pets, purrs),
  }
}

export function LoopCountPlay({ guide, cue, ai }: LabProps<LoopCountGuide>) {
  const [state, dispatch] = useReducer(reduceLoopCount, initialLoopCount)
  const status = loopCountStatus(guide, state)
  const trace = lastTrace(state)
  const pets = petsIn(trace)
  const purred = purrsIn(trace) > 0
  const act = (event: LoopCountEvent) => {
    cue('step')
    dispatch(event)
  }

  return (
    <Shell guide={guide} status={status} ai={ai} cue={cue}>
      <div className="pixel-scene xp-count-scene">
        <Cat
          label={guide.scene(pets, purred)}
          mood={purred ? 'happy' : pets > 0 ? 'wow' : 'open'}
          name={undefined}
          pulseKey={state.phase === 'ask' ? `ask:${state.runs.length}` : `${state.phase}:${pets}`}
        />
        {purred && (
          <p className="xp-bubble xp-purr" aria-hidden="true">
            {guide.purrLabel}
          </p>
        )}
      </div>

      {state.phase === 'byHand' && (
        <>
          <p className="xp-count">
            {guide.petsLabel}: <strong>{guide.tally(state.pets, byHandGoal)}</strong>
          </p>
          {state.pets < byHandGoal ? (
            <button
              type="button"
              className="btn primary big xp-wide"
              onClick={() => act({ type: 'pet' })}
            >
              {guide.petButton}
            </button>
          ) : (
            <button
              type="button"
              className="btn primary big xp-wide"
              onClick={() => act({ type: 'imagine' })}
            >
              {guide.imagineButton}
            </button>
          )}
        </>
      )}

      {state.phase === 'imagine' && (
        <>
          <p className="xp-count">{guide.imagineTally(byHandGoal, imagined)}</p>
          <PawTally
            done={byHandGoal}
            total={imagined}
            label={guide.imagineTally(byHandGoal, imagined)}
          />
          <button
            type="button"
            className="btn primary big xp-wide"
            onClick={() => act({ type: 'toAsk' })}
          >
            {guide.toAskButton}
          </button>
        </>
      )}

      {state.phase === 'ask' && (
        <>
          <Pick
            legend={guide.countLegend}
            name="loop-count"
            options={countChoices.map((count) => ({
              value: String(count),
              label: guide.countOption(count),
            }))}
            value={String(state.count)}
            onChange={(value) =>
              dispatch({
                type: 'count',
                count: countChoices.find((count) => String(count) === value) ?? state.count,
              })
            }
          />
          <button
            type="button"
            className="btn primary big xp-wide"
            onClick={() => act({ type: 'run' })}
          >
            {guide.runButton(state.count)}
          </button>
          {trace && (
            <div className="xp-count-result" key={state.runs.length}>
              <p className="xp-count">
                {guide.petsLabel}: <strong>{pets}</strong> / {guide.purrLabel}:{' '}
                <strong>{purrsIn(trace)}</strong>
              </p>
              <PawTally done={pets} total={pets} label={guide.result(pets, purrsIn(trace))} />
            </div>
          )}
        </>
      )}
    </Shell>
  )
}
