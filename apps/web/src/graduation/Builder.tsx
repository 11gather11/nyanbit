import { useId, useMemo, useState, type ReactNode } from 'react'

import type { Toy } from '../lesson/types'
import { codeText, gameCode, type CodeSection } from './code'
import { survey } from './engine'
import { groupParts, type Group, type GraduationGuide } from './guide'
import {
  bounds,
  careIds,
  parseCatName,
  comparisons,
  presetIds,
  presets,
  statIds,
  toyIds,
  type Project,
} from './model'
import type { LogicEdit, WorkshopEvent } from './workshop'

const range = (min: number, max: number) => Array.from({ length: max - min + 1 }, (_, i) => min + i)
const signed = (n: number) => (n > 0 ? `+${n}` : String(n))

function NumberPick({
  label,
  value,
  min,
  max,
  sign = false,
  disabled = false,
  hideLabel = false,
  onChange,
}: {
  readonly label: string
  readonly value: number
  readonly min: number
  readonly max: number
  readonly sign?: boolean
  readonly disabled?: boolean
  readonly hideLabel?: boolean
  readonly onChange: (value: number) => void
}) {
  const id = useId()
  return (
    <span className="grad-pick">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {range(min, max).map((n) => (
          <option key={n} value={n}>
            {sign ? signed(n) : n}
          </option>
        ))}
      </select>
    </span>
  )
}

function Choice<T extends string>({
  label,
  value,
  options,
  names,
  hideLabel = false,
  onChange,
}: {
  readonly label: string
  readonly value: T
  readonly options: readonly T[]
  readonly names: Readonly<Record<T, string>>
  readonly hideLabel?: boolean
  readonly onChange: (value: T) => void
}) {
  const id = useId()
  return (
    <span className="grad-pick">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          const next = options.find((option) => option === event.target.value)
          if (next) onChange(next)
        }}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {names[option]}
          </option>
        ))}
      </select>
    </span>
  )
}

export function Builder({
  guide,
  project,
  nameInput,
  send,
}: {
  readonly guide: GraduationGuide
  readonly project: Project
  readonly nameInput: string
  readonly send: (event: WorkshopEvent) => void
}) {
  const b = guide.builder
  const { stat, care } = guide.code
  const logic = project.game.logic
  const edit = (change: LogicEdit) => send({ type: 'edit', edit: change })
  const [group, setGroup] = useState<Group>('cat')
  const nameId = useId()
  const nameValid = parseCatName(nameInput) !== undefined

  const fieldset = (id: Group, children: ReactNode) => (
    <fieldset
      className={`grad-group${group === id ? ' lit' : ''}`}
      onFocus={() => setGroup(id)}
      onPointerDown={() => setGroup(id)}
    >
      <legend>{b.groups[id].title}</legend>
      <p className="grad-lead">{b.groups[id].lead}</p>
      {children}
    </fieldset>
  )

  return (
    <div className="grad-build">
      <div className="grad-form">
        {fieldset(
          'cat',
          <>
            <div className="grad-row">
              <span className="grad-pick grad-name">
                <label htmlFor={nameId}>{b.name}</label>
                <input
                  id={nameId}
                  type="text"
                  value={nameInput}
                  autoComplete="off"
                  aria-describedby={`${nameId}-help`}
                  aria-invalid={!nameValid}
                  onChange={(event) => send({ type: 'name', raw: event.target.value })}
                />
              </span>
              <Choice<Toy>
                label={b.toy}
                value={project.game.toy}
                options={toyIds}
                names={guide.toy}
                onChange={(toy) => send({ type: 'toy', toy })}
              />
            </div>
            <p className={nameValid ? 'grad-help' : 'grad-help warn'} id={`${nameId}-help`}>
              {nameValid ? b.nameHelp(bounds.name) : b.nameInvalid(bounds.name)}
            </p>
            <div className="grad-presets" role="group" aria-label={b.presets}>
              <span className="grad-small">{b.presets}</span>
              {presetIds.map((id) => {
                const preset = presets[id]
                const on =
                  logic.favorite === preset.favorite &&
                  statIds.every((s) => logic.daily[s] === preset.daily[s])
                return (
                  <button
                    key={id}
                    type="button"
                    className="chip"
                    aria-pressed={on}
                    title={guide.presets[id].say}
                    onClick={() => edit({ kind: 'preset', preset: id })}
                  >
                    {guide.presets[id].label}
                  </button>
                )
              })}
            </div>
            <div className="grad-row">
              <Choice
                label={b.favorite}
                value={logic.favorite}
                options={careIds}
                names={care}
                onChange={(action) => edit({ kind: 'favorite', action })}
              />
            </div>
            <p className="grad-small">{b.start}</p>
            <div className="grad-row">
              {statIds.map((s) => (
                <NumberPick
                  key={s}
                  label={stat[s]}
                  value={logic.start[s]}
                  min={bounds.start.min}
                  max={bounds.start.max}
                  onChange={(value) => edit({ kind: 'start', stat: s, value })}
                />
              ))}
            </div>
          </>,
        )}

        {fieldset(
          'care',
          <table className="grad-table">
            <thead>
              <tr>
                <th scope="col">{b.groups.care.title}</th>
                {statIds.map((s) => (
                  <th key={s} scope="col">
                    {stat[s]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {careIds.map((action) => {
                const inGame = logic.actions.includes(action)
                const last = inGame && logic.actions.length === 1
                return (
                  <tr className={inGame ? undefined : 'off'} key={action}>
                    <th scope="row">
                      <label className="grad-check" title={last ? b.lastAction : undefined}>
                        <input
                          type="checkbox"
                          checked={inGame}
                          disabled={last}
                          aria-label={b.inGame(care[action])}
                          onChange={() => edit({ kind: 'toggle', action })}
                        />
                        <span aria-hidden="true">{care[action]}</span>
                      </label>
                    </th>
                    {statIds.map((s) => (
                      <td key={s}>
                        <NumberPick
                          label={b.effect(care[action], stat[s])}
                          hideLabel
                          sign
                          value={logic.effects[action][s]}
                          min={bounds.change.min}
                          max={bounds.change.max}
                          disabled={!inGame}
                          onChange={(value) => edit({ kind: 'effect', action, stat: s, value })}
                        />
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>,
        )}

        {fieldset(
          'day',
          <>
            <p className="grad-small">{b.daily}</p>
            <div className="grad-row">
              {statIds.map((s) => (
                <NumberPick
                  key={s}
                  label={stat[s]}
                  sign
                  value={logic.daily[s]}
                  min={bounds.change.min}
                  max={bounds.change.max}
                  onChange={(value) => edit({ kind: 'daily', stat: s, value })}
                />
              ))}
            </div>
            <p className="grad-small">{b.rules}</p>
            {logic.rules.length === 0 && <p className="grad-help">{b.noRules}</p>}
            <ol className="grad-rules">
              {logic.rules.map((rule, index) => (
                <li key={index} className="grad-rule">
                  <span className="grad-rule-n">{b.rule(index + 1)}</span>
                  <span className="grad-rule-body">
                    <span aria-hidden="true">{b.ruleIf}</span>
                    <Choice
                      label={`${b.rule(index + 1)} ${b.ruleIf}`}
                      hideLabel
                      value={rule.stat}
                      options={statIds}
                      names={stat}
                      onChange={(value) => edit({ kind: 'rule', index, rule: { stat: value } })}
                    />
                    <span aria-hidden="true">{b.ruleValue}</span>
                    <NumberPick
                      label={`${b.rule(index + 1)} ${b.ruleValue}`}
                      hideLabel
                      value={rule.value}
                      min={bounds.stat.min}
                      max={bounds.stat.max}
                      onChange={(value) => edit({ kind: 'rule', index, rule: { value } })}
                    />
                    <Choice
                      label={`${b.rule(index + 1)} ${b.ruleCompare}`}
                      hideLabel
                      value={rule.compare}
                      options={comparisons}
                      names={b.compare}
                      onChange={(compare) => edit({ kind: 'rule', index, rule: { compare } })}
                    />
                    <span aria-hidden="true">{b.ruleThen}</span>
                    <Choice
                      label={`${b.rule(index + 1)} ${b.ruleThen}`}
                      hideLabel
                      value={rule.change}
                      options={statIds}
                      names={stat}
                      onChange={(change) => edit({ kind: 'rule', index, rule: { change } })}
                    />
                    <NumberPick
                      label={`${b.rule(index + 1)} ${b.ruleBy}`}
                      hideLabel
                      sign
                      value={rule.by}
                      min={bounds.change.min}
                      max={bounds.change.max}
                      onChange={(by) => edit({ kind: 'rule', index, rule: { by } })}
                    />
                    <span aria-hidden="true">{b.ruleBy}</span>
                  </span>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => edit({ kind: 'removeRule', index })}
                  >
                    {b.removeRule(index + 1)}
                  </button>
                </li>
              ))}
            </ol>
            {logic.rules.length < bounds.rules ? (
              <button type="button" className="btn ghost" onClick={() => edit({ kind: 'addRule' })}>
                {b.addRule}
              </button>
            ) : (
              <p className="grad-help">{b.rulesFull(bounds.rules)}</p>
            )}
          </>,
        )}

        {fieldset(
          'goal',
          <>
            <div className="grad-row">
              <Choice
                label={b.goalStat}
                value={logic.goal.stat}
                options={statIds}
                names={stat}
                onChange={(value) => edit({ kind: 'goal', goal: { stat: value } })}
              />
              <NumberPick
                label={b.goalReach}
                value={logic.goal.reach}
                min={bounds.reach.min}
                max={bounds.reach.max}
                onChange={(reach) => edit({ kind: 'goal', goal: { reach } })}
              />
              <NumberPick
                label={b.goalDays}
                value={logic.goal.days}
                min={bounds.days.min}
                max={bounds.days.max}
                onChange={(days) => edit({ kind: 'goal', goal: { days } })}
              />
            </div>
            <button type="button" className="text-link" onClick={() => edit({ kind: 'reset' })}>
              {b.reset}
            </button>
          </>,
        )}
      </div>

      <aside className="grad-side">
        <CodeView guide={guide} project={project} group={group} />
        <RuleCheck guide={guide} project={project} />
      </aside>
    </div>
  )
}

function CodeView({
  guide,
  project,
  group,
}: {
  readonly guide: GraduationGuide
  readonly project: Project
  readonly group: Group
}) {
  const b = guide.builder
  const sections = gameCode(project.game.logic, guide.code)
  const lit = groupParts[group]
  return (
    <section className="grad-code" aria-labelledby="grad-code-title">
      <h3 id="grad-code-title">{b.codeTitle}</h3>
      <p className="grad-help">{b.codeLead}</p>
      <p className="grad-now" aria-live="polite">
        {b.codeNow(b.groups[group].title)}
      </p>
      <pre className="grad-pre" tabIndex={0} aria-labelledby="grad-code-title">
        <code>
          {sections.map((section) => (
            <Section key={section.part} section={section} lit={lit.includes(section.part)} />
          ))}
        </code>
      </pre>
    </section>
  )
}

function Section({ section, lit }: { readonly section: CodeSection; readonly lit: boolean }) {
  return (
    <span className={`grad-part${lit ? ' lit' : ''}`} data-part={section.part}>
      {section.lines.map((line, i) => (
        <span key={i} className={line.trimStart().startsWith('//') ? 'grad-comment' : undefined}>
          {line}
          {'\n'}
        </span>
      ))}
      {'\n'}
    </span>
  )
}

function RuleCheck({
  guide,
  project,
}: {
  readonly guide: GraduationGuide
  readonly project: Project
}) {
  const b = guide.builder
  const logic = project.game.logic
  const result = useMemo(() => survey(logic), [logic])
  const [show, setShow] = useState<string>()
  const key = codeText(gameCode(logic, guide.code))
  const issues = [
    ...(result.shortestWin === undefined ? [b.issues.noWin] : []),
    ...(result.shortestWin?.length === 1 ? [b.issues.instantWin] : []),
    ...(result.shortestWin !== undefined && !result.canFail ? [b.issues.noFail] : []),
    ...result.idleRules.map((i) => b.issues.idleRule(i + 1)),
    ...(logic.actions.includes(logic.favorite)
      ? []
      : [b.issues.favoriteMissing(guide.code.care[logic.favorite])]),
  ]
  return (
    <section className="grad-lint" aria-labelledby="grad-lint-title">
      <h3 id="grad-lint-title">{b.checkTitle}</h3>
      <p className="grad-help">{b.checkLead}</p>
      {issues.length === 0 ? (
        <p className="grad-ok">{b.issues.none}</p>
      ) : (
        <ul className="grad-issues">
          {issues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      )}
      {result.shortestWin &&
        (show === key ? (
          <p className="grad-hint">
            {b.winPath(result.shortestWin.map((id) => guide.code.care[id]).join(' → '))}
          </p>
        ) : (
          <button type="button" className="text-link" onClick={() => setShow(key)}>
            {b.showWin}
          </button>
        ))}
    </section>
  )
}
