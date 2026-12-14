import { useReducer } from 'react'

import { Cat } from '../components/Cat'
import { CodeBlock } from '../components/CodeBlock'
import { ui } from '../i18n'
import { codeLanguages, syntaxes } from '../lesson/practice'
import type { LineStatus } from '../lesson/progress'
import {
  branchLine,
  conditionCode,
  conditionPrograms,
  conditionsOutcome,
  functionName,
  initialConditions,
  ranLines,
  reduceConditions,
  type Branch,
  type ConditionsGuide,
  type ConditionsState,
} from './conditions'
import { PixelIcon } from './PixelIcon'
import { Pick, Shell, type LabProps } from './Shell'
import type { Status } from './types'

const branches: readonly Branch[] = ['match', 'otherwise']

function literal(language: ConditionsState['language'], value: boolean): string {
  if (language === 'python') return value ? 'True' : 'False'
  return String(value)
}

export function conditionsStatus(guide: ConditionsGuide, state: ConditionsState): Status {
  const outcome = conditionsOutcome(state)
  const text = guide.programs[state.program]
  const value = state.values[state.program]
  const valueText = (v: boolean) =>
    guide.valueLabel(literal(state.language, v), v ? text.values.true : text.values.false)
  const { last } = state
  return {
    stage: guide.stages[outcome],
    checks: [
      { label: guide.checks.mealTrue, done: state.proved.mealTrue },
      { label: guide.checks.mealFalse, done: state.proved.mealFalse },
      { label: guide.checks.weather, done: state.proved.weather },
    ],
    hint:
      outcome === 'miss' && last ? guide.hints.miss(text.test, valueText(last.value)) : undefined,
    cleared: outcome === 'done',
    now: `${text.tab} / ${syntaxes[state.language].label} / ${guide.caseLegend(text.test)}: ${valueText(value)}`,
    observed:
      last &&
      guide.ranResult(branchLine[last.branch], guide.programs[last.program].does[last.branch]),
  }
}

export function ConditionsPlay({ guide, cue, ai }: LabProps<ConditionsGuide>) {
  const [state, dispatch] = useReducer(reduceConditions, initialConditions)
  const status = conditionsStatus(guide, state)
  const t = ui[guide.locale]
  const { program, language, last } = state
  const value = state.values[program]
  const text = guide.programs[program]
  const lines = conditionCode(language, program, value)
  const ran = ranLines(last)
  const statuses = lines.map((_, i): LineStatus => {
    const line = i + 1
    if (last)
      return line === branchLine[last.branch] ? 'current' : ran.includes(line) ? 'ran' : 'waiting'
    if (state.prediction && line === branchLine[state.prediction]) return 'target'
    return 'waiting'
  })

  const run = () => {
    const next = reduceConditions(state, { type: 'run' })
    if (next.last) cue(conditionsOutcome(next) === 'miss' ? 'hint' : 'step')
    dispatch({ type: 'run' })
  }

  return (
    <Shell guide={guide} status={status} ai={ai} cue={cue}>
      <div className="xp-controls">
        <Pick
          legend={guide.programLegend}
          name="cond-program"
          options={conditionPrograms.map((p) => ({ value: p, label: guide.programs[p].tab }))}
          value={program}
          onChange={(p) => dispatch({ type: 'program', program: p })}
        />
        <Pick
          legend={guide.languageLegend}
          name="cond-language"
          options={codeLanguages.map((l) => ({ value: l, label: syntaxes[l].label }))}
          value={language}
          onChange={(l) => dispatch({ type: 'language', language: l })}
        />
      </div>

      <div className="xp-split">
        <div className="pixel-scene xp-cond-scene">
          <PixelIcon
            name={program === 'meal' ? 'bowl' : value ? 'rain' : 'sun'}
            className="xp-scene-prop"
          />
          <Cat
            label={text.scene(value, last?.branch)}
            mood={last ? 'happy' : value && program === 'meal' ? 'hmm' : 'open'}
            name={undefined}
            toy={last?.branch === 'otherwise' && program === 'meal' ? 'yarn' : undefined}
            pulseKey={last ? `${last.program}:${String(last.value)}:${last.branch}` : 'idle'}
          />
        </div>

        <div className="code-card">
          <p className="code-head">
            <span>{guide.codeTitle(syntaxes[language].label)}</span>
            <span>{t.ranLines(ran.length, lines.length)}</span>
          </p>
          <CodeBlock lines={lines} statuses={statuses} lineLabel={t.lineLabel} />
        </div>
      </div>

      <Pick
        legend={guide.caseLegend(text.test)}
        name="cond-value"
        options={[true, false].map((v) => ({
          value: v ? 'true' : 'false',
          label: (
            <>
              <code>{literal(language, v)}</code> {v ? text.values.true : text.values.false}
            </>
          ),
        }))}
        value={value ? 'true' : 'false'}
        onChange={(v) => dispatch({ type: 'set', value: v === 'true' })}
      />

      <Pick
        legend={guide.predictLegend}
        name="cond-predict"
        className="xp-predict"
        options={branches.map((branch) => ({
          value: branch,
          label: guide.predictOption(branchLine[branch], `${functionName(program, branch)}()`),
        }))}
        value={state.prediction}
        onChange={(branch) => dispatch({ type: 'predict', branch })}
      />

      <button type="button" className="btn primary big xp-wide" onClick={run}>
        {guide.runButton}
      </button>
      {last && (
        <p className={last.predicted === last.branch ? 'xp-result ok' : 'xp-result off'}>
          {guide.ranResult(branchLine[last.branch], guide.programs[last.program].does[last.branch])}
        </p>
      )}
    </Shell>
  )
}
