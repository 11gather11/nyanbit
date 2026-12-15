import { ChevronDown, SquareTerminal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { printed } from '../lesson/playground'
import { limits } from '../runtime/protocol'
import { browserRunner, type RunResult } from '../runtime/runner'
import { errorOf, strayCharacter } from '../workshop/model'
import { runnerText, stopText, workshopUi } from '../workshop/ui'
import { another, referenceUrl, type TestCase } from './another'
import type { Task } from './Bench'
import { YourCase } from './YourCase'

type Reading = { readonly input: TestCase; readonly outputs: readonly string[] }

export function AnotherTask({ locale, station }: Task) {
  const ja = locale === 'ja'
  const task = another(station.id, locale)
  const t = runnerText[locale]
  const [runner] = useState(browserRunner)
  const [mine, write] = useState<string>()
  const [running, setRunning] = useState<string>()
  const [problem, warn] = useState('')
  const [readings, show] = useState<readonly Reading[]>([])
  const open = useRef<HTMLDetailsElement>(null)
  const result = useRef<HTMLDivElement>(null)
  const comparing = mine === undefined
  const [last] = readings
  useEffect(() => () => runner.stop(), [runner])
  useEffect(() => {
    if (!running && (problem || last) && open.current?.open)
      result.current?.scrollIntoView({ block: 'nearest' })
  }, [running, problem, last])
  function change(next: string | undefined) {
    warn('')
    show([])
    write(next)
  }
  function explain(at: TestCase, source: string, run: RunResult) {
    const error = errorOf(run)
    if (!error) return stopText(locale, run) ?? t.unavailable
    const offset = at.setup.split('\n').length
    const line = error.line && error.line > offset ? error.line - offset : undefined
    const symbol = line && error.kind === 'syntax' && strayCharacter(source, line, 'js')
    if (line && symbol) return workshopUi[locale].stray(line, symbol.found, symbol.plain)
    return t.error(line) + ' ' + t.errorHints[error.kind](line)
  }
  async function tryCase(input: TestCase) {
    if (running) return
    warn('')
    setRunning(input.name)
    const outputs: string[] = []
    const versions = mine === undefined ? [task.A, task.B] : [mine]
    for (const source of versions) {
      const run = await runner.run({ language: 'js', source: input.setup + '\n' + source })
      if (run.status !== 'ok') {
        if (run.status === 'stopped' || run.status === 'superseded')
          warn(
            ja
              ? '途中で止めました。この回は記録しません。'
              : 'Stopped. This attempt wasn’t recorded.',
          )
        else warn(explain(input, source, run))
        setRunning(undefined)
        return
      }
      outputs.push(printed(run.output).replace(/\n$/, ''))
    }
    show([{ input, outputs }, ...readings.filter((row) => row.input.name !== input.name)])
    setRunning(undefined)
  }

  function prompt() {
    if (!last) return ''
    if (last.input.own)
      return ja
        ? '予想と、依頼に合うかどうかは別です。どちらの動きが必要か、相談した人にどう聞く？'
        : 'A prediction can match even when the request is unmet. How would you ask which behavior is needed?'
    const examples = readings.filter((row) => !row.input.own)
    const found = examples.some((row) => row.outputs.some((value) => value !== row.input.wanted))
    const allSeen = examples.length === task.examples.length
    if (comparing) {
      if (!found)
        return ja
          ? '両方とも合ったね。違いが見える場面を探そう。'
          : 'Both fit. Look for a case that separates them.'
      if (!allSeen)
        return ja
          ? '違いが見えたね。他の場面でも同じ案を使えそう？'
          : 'There’s a difference. Will the same version work for the other cases?'
      return ja
        ? '全部の場面に合うのはどっち？ 見分けられた場面を指してみよう。'
        : 'Which version fits every case? Point to the result that tells them apart.'
    }
    if (last.outputs[0] !== last.input.wanted)
      return ja
        ? 'ほしい結果と見比べて、一か所だけ直してみよう。'
        : 'Compare your output with the request. Change just one thing.'
    if (!allSeen)
      return ja
        ? 'この場面では合っています。他の場面でも試してみよう。'
        : 'Your code worked here. Try the other cases too.'
    if (found)
      return ja
        ? 'ちがう結果が出た場面も見返そう。'
        : 'Look back at the cases where the result was different.'
    return ja
      ? '試した場面では全部合いました。この他に、何を試す？'
      : 'Every case you tested matches. What else could you try?'
  }

  function compare(input: TestCase, word: string) {
    if (!input.own)
      return input.wanted === word ? (ja ? '一致' : 'Match') : ja ? 'ちがう' : 'Differs'
    if (!input.wanted) return ''
    if (input.wanted === word) return ja ? '予想と一致' : 'As predicted'
    const guess = input.wanted.trimEnd()
    const output = word.trimEnd()
    if (guess === output)
      return ja
        ? '予想と一致（末尾の空白や改行を除く）'
        : 'Matches your prediction except for trailing spaces or line breaks'
    if (guess.toLowerCase() === output.toLowerCase())
      return ja ? '大文字と小文字を見比べよう' : 'Compare the uppercase and lowercase letters'
    return ja ? '予想とちがう' : 'Different from prediction'
  }
  const label = (input: TestCase) =>
    input.own ? (ja ? '自分の予想' : 'My prediction') : ja ? 'ほしい結果' : 'Wanted'
  return (
    <details
      className="st-extra"
      ref={open}
      onToggle={(e) => {
        if (!e.currentTarget.open) runner.stop()
      }}
    >
      <summary>
        <SquareTerminal size={20} aria-hidden="true" />
        {ja ? '別の相談をコードで試す' : 'Try another problem in code'}
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      <div className="st-stack">
        <p className="st-legend">{task.question}</p>
        <p>{task.read}</p>
        {comparing ? (
          <>
            {(['A', 'B'] as const).map((key) => (
              <div className="st-snippet" key={key}>
                <b>{key}</b>
                <pre className="st-source">
                  <code>{task[key]}</code>
                </pre>
              </div>
            ))}
          </>
        ) : (
          <label className="st-field">
            {ja ? '自分の案（JavaScript）' : 'Your version (JavaScript)'}
            <textarea
              rows={Math.max(4, task.A.split('\n').length + 1)}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              readOnly={!!running}
              value={mine}
              onChange={(e) => change(e.target.value)}
            />
          </label>
        )}
        <details>
          <summary>{ja ? '場面ごとの入力とほしい結果' : 'Inputs and expected results'}</summary>
          {task.examples.map((e) => (
            <div className="st-result" key={e.name}>
              <strong>{e.name}</strong>
              <pre>
                <code>{e.setup}</code>
              </pre>
              <p>{ja ? 'ほしい結果' : 'Wanted'}</p>
              <pre>{e.wanted}</pre>
            </div>
          ))}
        </details>
        <p className="st-caption st-interactive">
          {comparing
            ? ja
              ? '場面を押すと、同じ入力で二つの案を動かします。'
              : 'Choose a case to run both versions on the same input.'
            : ja
              ? '場面の入力は自動で先頭につきます。変更は練習用です。このページを離れると消えます。'
              : 'We add the input above your code. Edits are for practice and disappear when you leave this page.'}
        </p>
        <div className="st-row st-interactive">
          {task.examples.map((e) => (
            <button
              className="btn"
              type="button"
              key={e.name}
              disabled={!!running}
              onClick={() => void tryCase(e)}
            >
              {readings.some((r) => r.input.name === e.name) && <span aria-hidden="true">• </span>}
              {e.name}
            </button>
          ))}
        </div>
        <YourCase
          locale={locale}
          initial={task.examples[0].given}
          busy={!!running}
          edited={() => {
            warn('')
            show((current) => current.filter((row) => !row.input.own))
          }}
          run={(input) => void tryCase(input)}
        />
        {running && (
          <button type="button" className="btn" onClick={() => runner.stop()}>
            {t.stop}
          </button>
        )}
        <div ref={result} role="status">
          {running ? (
            <p>
              {running} · {t.phase.running}
            </p>
          ) : problem ? (
            <p className="st-error">{problem}</p>
          ) : (
            last && (
              <>
                <div className="st-result">
                  <strong>{last.input.name}</strong>
                  <pre>
                    <code>{last.input.setup}</code>
                  </pre>
                  {last.input.wanted && (
                    <div className="st-observation">
                      <b>{label(last.input)}</b>
                      <pre>{last.input.wanted}</pre>
                    </div>
                  )}
                  {last.outputs.map((word, i) => (
                    <div className="st-observation" key={i}>
                      <b>{comparing ? (i ? 'B' : 'A') : ja ? '自分' : 'Mine'}</b>
                      <pre>{word || t.noOutput}</pre>
                      <span>{compare(last.input, word)}</span>
                    </div>
                  ))}
                </div>
                <p className="st-next">{prompt()}</p>
              </>
            )
          )}
        </div>
        {readings.length > 1 && (
          <details className="st-history">
            <summary>{ja ? '試した場面を見比べる' : 'Compare tested cases'}</summary>
            {readings.map((row) => (
              <div key={row.input.name} className="st-result">
                <p>
                  <strong>{row.input.name}</strong>
                </p>
                {row.input.own && <pre>{row.input.setup}</pre>}
                {row.input.wanted && (
                  <p>
                    {label(row.input)} · {row.input.wanted}
                  </p>
                )}
                {row.outputs.map((word, i) => (
                  <p key={i}>
                    {comparing ? (i ? 'B' : 'A') : ja ? '自分' : 'Mine'} · {word || t.noOutput}
                  </p>
                ))}
              </div>
            ))}
          </details>
        )}
        <div className="st-row">
          {comparing ? (
            (['A', 'B'] as const).map((key) => (
              <button
                type="button"
                className="nb-link"
                disabled={!!running}
                onClick={() => change(task[key])}
                key={key}
              >
                {ja ? `${key}をもとに自分で書く` : `Write my own version from ${key}`}
              </button>
            ))
          ) : (
            <button
              type="button"
              className="nb-plain"
              disabled={!!running}
              onClick={() => {
                if (
                  mine === task.A ||
                  mine === task.B ||
                  confirm(
                    ja
                      ? '書いたコードと試した記録を消して、二案に戻りますか？'
                      : 'Discard your code and tests to return to the two examples?',
                  )
                )
                  change(undefined)
              }}
            >
              {ja ? '二つの案に戻す' : 'Back to both versions'}
            </button>
          )}
        </div>
        <details>
          <summary>{ja ? '見分ける手がかり' : 'What tells the versions apart?'}</summary>
          <p>{task.reason}</p>
          {task.reference && (
            <a
              className="text-link"
              target="_blank"
              rel="noreferrer"
              href={referenceUrl(locale, task.reference)}
            >
              MDN · {task.reference} ↗
            </a>
          )}
        </details>
        <p className="st-caption st-interactive">
          {ja
            ? `練習用のJavaScriptです。画面の部品や外部の通信は使えません。${limits.runMs / 1000}秒を超えると止まります。工房の記録には入りません。`
            : `Practice JavaScript runs without page elements or network access. It stops after ${limits.runMs / 1000} seconds. It won’t change studio progress.`}
        </p>
      </div>
    </details>
  )
}
