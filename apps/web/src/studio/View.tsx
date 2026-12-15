import { useState } from 'react'

import { Link } from '../components/Link'
import { change, visibleItems } from '../notebook/model'
import { useNotebook } from '../notebook/session'
import { notebookPath, starters } from '../notebook/starters'
import { Code, Finish, Hint, Options, remember, Results, type Task } from './Bench'
import { showPot, views, type DisplayRule, type View as Scene } from './demos'

const expressions = { unchecked: '!marked', both: 'all && !marked', either: 'all || !marked' }

type Try = Scene & { readonly rule: DisplayRule }

export function View(task: Task) {
  const { locale } = task
  const ja = locale === 'ja'
  const [rule, setRule] = useState<DisplayRule>('unchecked')
  const [marked, setMarked] = useState(true)
  const [all, setAll] = useState(true)
  const [runs, setRuns] = useState<readonly Try[]>([])
  const project = useNotebook()
  const plant = starters[locale].plant
  const sample = (mark: boolean) => (mark ? change(plant, { type: 'toggle', id: 1 }) : plant)
  const current = { rule, marked, all }
  const rows = runs.map((r) => {
    const want = visibleItems(sample(r.marked), r.all).some((item) => item.id === 1)
    const actual = showPot(r.rule, r)
    const display = (shown: boolean) =>
      shown ? (ja ? 'ミントが見える' : 'Mint visible') : ja ? 'ミントが隠れる' : 'Mint hidden'
    return {
      trial: `${describe(r)} · ${expressions[r.rule]}`,
      actual: display(actual),
      wanted: display(want),
      match: actual === want,
    }
  })
  function describe(scene: Scene) {
    return (
      (scene.marked ? (ja ? '水やり済み' : 'Watered') : ja ? 'まだ' : 'Not watered') +
      ' · ' +
      (scene.all ? (ja ? '全部' : 'All') : ja ? '残り' : 'Left')
    )
  }
  const same = (a: Try, b: Try) => a.marked === b.marked && a.all === b.all && a.rule === b.rule
  const check = (scene: Scene) => {
    setMarked(scene.marked)
    setAll(scene.all)
    setRuns(remember(runs, { rule, ...scene }, same))
  }
  const valid = (scene: Scene) => runs.some((r, i) => same(r, { rule, ...scene }) && rows[i]?.match)
  const found = runs.some((r, i) => r.rule === 'unchecked' && !rows[i]?.match)
  const done = found && views.every(valid)
  const show = showPot(rule, current)
  return (
    <>
      <div className="st-board">
        <div className="st-split">
          <label className="st-tick">
            <input type="checkbox" checked={marked} onChange={(e) => setMarked(e.target.checked)} />
            {ja ? '水やり済み' : 'Watered'}
          </label>
          <Options
            legend={ja ? '開く画面' : 'View'}
            values={[
              ['left', ja ? '残り' : 'Left'],
              ['all', ja ? '全部' : 'All'],
            ]}
            selected={all ? 'all' : 'left'}
            onSelect={(v) => setAll(v === 'all')}
          />
        </div>
        <div className="st-garden" aria-live="polite">
          <span className="st-pot">
            <span className="st-sprout" aria-hidden="true" />
            {ja ? 'トマト' : 'Tomato'}
          </span>
          <span className={show ? 'st-pot' : 'st-pot hidden-pot'}>
            {show && <span className="st-sprout" aria-hidden="true" />}
            {show ? (ja ? 'ミント' : 'Mint') : ja ? 'ミントは非表示' : 'Mint hidden'}
            {show && marked && ' ✓'}
          </span>
        </div>
        <Options
          legend={ja ? 'ミントを見せるのは？' : 'When should Mint appear?'}
          selected={rule}
          onSelect={setRule}
          values={[
            ['unchecked', ja ? 'まだのとき' : 'Not watered'],
            ['both', ja ? '「全部」で、しかもまだ' : 'All AND not watered'],
            ['either', ja ? '「全部」か、まだ' : 'All OR not watered'],
          ]}
        />
        <p className="st-expression">
          <code>show = {expressions[rule]}</code>
        </p>
        <button type="button" className="btn primary" onClick={() => check({ all, marked })}>
          {ja ? 'この組み合わせを確かめる' : 'Test this combination'}
        </button>
        <div
          className="st-cases"
          role="group"
          aria-label={ja ? '今のルールで試せる組み合わせ' : 'Checks for this rule'}
        >
          {views.map((scene, i) => (
            <button
              key={i}
              type="button"
              className={valid(scene) ? 'checked' : ''}
              onClick={() => check(scene)}
            >
              <span aria-hidden="true">{valid(scene) ? '✓' : '○'}</span> {describe(scene)}
              <span className="sr-only">
                {valid(scene) ? (ja ? '確認済み' : 'Checked') : ja ? '未確認' : 'Not verified'}
              </span>
            </button>
          ))}
        </div>
      </div>
      <Results locale={locale} rows={rows}>
        {!done &&
          (!found
            ? ja
              ? '最初の「まだのとき」で、水やり済みの鉢を「全部」から探してみよう。'
              : 'Try “Not watered” with a watered pot in All first.'
            : runs[0]?.rule === rule && !rows[0]?.match
              ? ja
                ? '水をあげた印は消さずに、見せる条件を変えるとどうなる？'
                : 'Keep the check. Which rule can change what is visible?'
              : ja
                ? '上の○を押すと、その場面で試せるよ。同じルールで4つとも確かめよう。'
                : 'Pick a circle to test that case. Check all four with one rule.')}
      </Results>
      {done && (
        <Finish {...task}>
          {project.current && !project.current.book.hideMarked && (
            <button
              type="button"
              className="btn nb-mint"
              onClick={() => {
                if (project.current)
                  project.apply(project.current, { type: 'rule', hideMarked: true })
              }}
            >
              {ja ? '自分のメモでも残りだけ見せる' : 'Show only what’s left in my list'}
            </button>
          )}
          <Link href={notebookPath(locale)} className="nb-link">
            {ja ? '自分のメモで試す' : 'Try it on my list'} →
          </Link>
        </Finish>
      )}
      <Hint locale={locale}>
        {ja
          ? '「全部」なら、印を調べなくても見せていいね。「残り」のときにだけ、印を調べよう。'
          : 'In All, the mark needn’t matter. In Left, check whether the pot needs water.'}
      </Hint>
      <Code
        locale={locale}
        notes={
          ja
            ? 'true は「はい」、false は「いいえ」。! で答えが逆になります。&& は両方、|| はどちらか一つでも、という意味です。'
            : 'true means yes and false means no. ! flips an answer. && needs both. || needs at least one.'
        }
      >{`const marked = ${marked}\nconst all = ${all}\nconst show = ${expressions[rule]}\nconsole.log(show)`}</Code>
    </>
  )
}
