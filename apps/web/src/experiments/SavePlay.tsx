import { useReducer, useState } from 'react'

import { Cat } from '../components/Cat'
import { PixelIcon } from './PixelIcon'
import {
  initialSave,
  isDirty,
  reduceSave,
  saveOutcome,
  saveToys,
  type SaveEvent,
  type SaveGuide,
  type SaveState,
} from './save'
import { Pick, Shell, type LabProps } from './Shell'
import type { Status } from './types'

export function saveStatus(guide: SaveGuide, state: SaveState): Status {
  const outcome = saveOutcome(state)
  const { last } = state
  return {
    stage: guide.stages[outcome],
    checks: [
      { label: guide.checks.lost, done: state.proved.lost },
      { label: guide.checks.kept, done: state.proved.kept },
    ],
    hint:
      outcome === 'lostMiss'
        ? guide.hints.lost
        : outcome === 'keptMiss'
          ? guide.hints.kept
          : outcome === 'unchanged'
            ? guide.hints.unchanged
            : undefined,
    cleared: outcome === 'done',
    now: [
      `${guide.favorite}: ${guide.toys[state.screen]}`,
      `${guide.storage.title}: ${guide.storage.holds(guide.toys[state.disk])}`,
      isDirty(state) ? guide.unsaved : guide.saved,
    ].join(' / '),
    observed: last && guide.reopened(guide.toys[last.shown], guide.toys[last.predicted]),
  }
}

export function SavePlay({ guide, cue, ai }: LabProps<SaveGuide>) {
  const [state, dispatch] = useReducer(reduceSave, initialSave)
  // Each reopen replays the window opening, even when it shows the same toy.
  const [opens, setOpens] = useState(0)
  const status = saveStatus(guide, state)
  const dirty = isDirty(state)

  const send = (event: SaveEvent) => {
    if (event.type === 'reopen') {
      const next = reduceSave(state, event)
      if (next.last !== state.last) {
        setOpens((n) => n + 1)
        const outcome = saveOutcome(next)
        cue(outcome === 'lostMiss' || outcome === 'keptMiss' ? 'hint' : 'step')
      }
    }
    if (event.type === 'save' && dirty) cue('step')
    dispatch(event)
  }

  return (
    <Shell guide={guide} status={status} ai={ai} cue={cue}>
      <p className="xp-sim" role="note">
        {guide.simulation}
      </p>

      <div className="xp-save">
        <section className="xp-window" aria-labelledby="xp-app-title" key={opens}>
          <h2 className="xp-window-bar" id="xp-app-title">
            <span className="xp-window-dots" aria-hidden="true" />
            {guide.appTitle}
            {dirty && (
              <span className="xp-dirty" aria-hidden="true">
                ●
              </span>
            )}
          </h2>
          <div className="xp-window-body">
            <div className="pixel-scene xp-save-cat">
              <Cat
                label={guide.scene(guide.toys[state.screen])}
                mood="happy"
                name={undefined}
                toy={state.screen}
              />
            </div>
            <p className="xp-now">
              <small>{guide.favorite}</small>
              <strong>{guide.toys[state.screen]}</strong>
            </p>
            <Pick
              legend={guide.pickLegend}
              name="save-toy"
              options={saveToys.map((toy) => ({ value: toy, label: guide.toys[toy] }))}
              value={state.screen}
              onChange={(toy) => send({ type: 'choose', toy })}
            />
            <div className="xp-save-row">
              <button type="button" className="btn" onClick={() => send({ type: 'save' })}>
                {guide.saveButton}
              </button>
              <span className={dirty ? 'xp-save-state dirty' : 'xp-save-state'} role="status">
                {dirty ? guide.unsaved : guide.saved}
              </span>
            </div>
          </div>
        </section>

        <section className="xp-card xp-disk" aria-labelledby="xp-disk-title">
          <h2 id="xp-disk-title">
            <PixelIcon name="disk" />
            {guide.storage.title}
          </h2>
          <p>
            <strong>{guide.storage.holds(guide.toys[state.disk])}</strong>
          </p>
        </section>
      </div>

      <Pick
        legend={guide.predictLegend}
        name="save-predict"
        className="xp-predict"
        options={saveToys.map((toy) => ({ value: toy, label: guide.toys[toy] }))}
        value={state.prediction}
        onChange={(toy) => send({ type: 'predict', toy })}
      />
      <button
        type="button"
        className="btn primary big xp-wide"
        onClick={() => send({ type: 'reopen' })}
      >
        {guide.reopenButton}
      </button>
      {state.last && (
        <p className={state.last.predicted === state.last.shown ? 'xp-result ok' : 'xp-result off'}>
          {guide.reopened(guide.toys[state.last.shown], guide.toys[state.last.predicted])}
        </p>
      )}
    </Shell>
  )
}
