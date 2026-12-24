import { MessageCircle, Pencil, Send, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'

import { instruction, isRuleFor, MAX_TEXT, type Ask, type Rule } from '../consult'
import { Hint, Next, Notice } from '../Frame'
import type { Plan } from './tomorrowModel'

type Options = {
  draft: string
  onEdit: (value: string) => void
  onSample: () => void
  sampleLabel?: string
} & (
  | { kind: 'tomorrow'; onAnswer: (plan: Plan) => void }
  | { kind: 'packed'; onAnswer: (plan: 'hide' | 'delete') => void }
)

type Mode = 'choose' | 'check' | 'edit' | 'review' | 'waiting' | 'failure'

async function canAsk(check: AbortController): Promise<boolean> {
  const timer = setTimeout(() => check.abort(), 6000)
  try {
    const response = await fetch('/api/ask', { signal: check.signal })
    const data: unknown = await response.json()
    return (
      response.ok &&
      typeof data === 'object' &&
      data !== null &&
      'available' in data &&
      data.available === true
    )
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

async function ask(question: Ask, request: AbortController): Promise<Rule | 'limit' | undefined> {
  const timer = setTimeout(() => request.abort(), 20000)
  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      signal: request.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(question),
    })
    if (response.status === 429) return 'limit'
    if (!response.ok) return undefined
    const result: unknown = await response.json()
    if (typeof result !== 'object' || result === null || !('rule' in result)) return undefined
    const { rule } = result
    return typeof rule === 'string' && isRuleFor(question.kind, rule) ? rule : undefined
  } catch {
    return undefined
  } finally {
    clearTimeout(timer)
  }
}

export function Consult(props: Options) {
  const { kind, draft, onEdit, onSample, sampleLabel = '返事の見本を試す' } = props
  const [mode, setMode] = useState<Mode>('choose')
  const [message, setMessage] = useState('')
  const latest = useRef<AbortController | null>(null)
  const container = useRef<HTMLDivElement>(null)
  useEffect(() => () => latest.current?.abort(), [])
  useEffect(() => {
    if (mode === 'choose') return
    container.current?.focus({ preventScroll: true })
    container.current?.scrollIntoView({ block: 'nearest' })
  }, [mode])
  function failure(note: string) {
    setMode('failure')
    setMessage(note)
  }
  async function open() {
    setMode('check')
    const check = new AbortController()
    latest.current = check
    if (await canAsk(check)) setMode('edit')
    else failure('今はAIを利用できません。文は送っていません。見本で同じように練習できます。')
  }
  async function send() {
    if (mode !== 'review' || !draft.trim()) return
    setMode('waiting')
    const request = new AbortController()
    latest.current = request
    const rule = await ask({ kind, text: draft }, request)
    if (rule === 'limit') {
      failure('今日の相談回数の上限に達しました。ここからは見本を使えます。')
    } else if (rule === 'unsure') {
      failure('AIの返事は「この文では決められない」でした。書き直すか、見本で続けましょう。')
    } else if (props.kind === 'packed' && (rule === 'hide' || rule === 'delete')) {
      props.onAnswer(rule)
    } else if (props.kind === 'tomorrow' && rule && rule !== 'hide' && rule !== 'delete') {
      props.onAnswer(rule)
    } else {
      failure(
        '試せる返事を受け取れませんでした。文は届いているかもしれません。見本で続けられます。',
      )
    }
  }
  return (
    <div className="flex min-w-0 flex-col gap-sheet small:text-sheet" ref={container} tabIndex={-1}>
      {mode === 'choose' && (
        <>
          <h2>相談に使う文</h2>
          {draft ? (
            <blockquote>{draft}</blockquote>
          ) : (
            <p>相談文は空です。実際に相談するなら、次の画面で書けます。</p>
          )}
          <p>見本は教材が用意した返事です。外に送らず、最後まで試せます。</p>
          <Next onClick={onSample}>{sampleLabel}</Next>
          <Button variant="secondary" onClick={() => void open()}>
            <MessageCircle aria-hidden size={19} />
            実際のAIに相談するには
          </Button>
        </>
      )}
      {(mode === 'check' || mode === 'waiting') && (
        <p role="status">
          {mode === 'check'
            ? '今、相談できるか確かめています。文はまだ送っていません。'
            : '文を送りました。返事を待っています…'}
        </p>
      )}
      {mode === 'edit' && (
        <>
          <h2>AIへの相談文</h2>
          <p>この練習の話だけにしましょう。本名や本当の予定は書かないでください。</p>
          <label>
            このままでも、書き直してもOKです。
            <textarea
              rows={4}
              maxLength={MAX_TEXT}
              value={draft}
              onChange={(e) => onEdit(e.target.value)}
            />
          </label>
          {draft.length === MAX_TEXT && (
            <Notice>入力欄はここまでです。文の最後を確認してください。</Notice>
          )}
          <Next disabled={!draft.trim()} onClick={() => setMode('review')}>
            何を送るか確かめる
          </Next>
        </>
      )}
      {mode === 'review' && (
        <>
          <h2>
            <ShieldCheck size={23} aria-hidden />
            送る前に確認
          </h2>
          <blockquote>{draft}</blockquote>
          <p>
            この文と、メモの仕組み・答えの候補を<strong>CloudflareのWorkers AI</strong>
            に渡します。画面やファイルは送りません。
          </p>
          <Hint title="一緒に送る指示の全文">
            <pre>{instruction(kind)}</pre>
          </Hint>
          <p className="text-caption text-muted-foreground">
            教材のサーバーは日付と件数だけを記録します。Cloudflareは通常、返答に必要な処理が終わると文と返事を保持しません。法令などによる例外があります。
            <a
              href="https://developers.cloudflare.com/workers-ai/platform/data-usage/"
              target="_blank"
              rel="noreferrer"
            >
              Cloudflareの説明（英語・別タブ）
            </a>
            を確認し、不明な点があれば見本を選びましょう。
          </p>
          <Button variant="secondary" onClick={() => setMode('edit')}>
            <Pencil size={17} aria-hidden />
            文を直す
          </Button>
          <Button onClick={() => void send()}>
            <Send size={18} aria-hidden />
            この文をAIに送る
          </Button>
        </>
      )}
      {mode === 'failure' && (
        <>
          <Notice>{message}</Notice>
          <Next onClick={onSample}>見本の案を試す</Next>
          <Button variant="text" onClick={() => setMode('choose')}>
            相談に戻る
          </Button>
        </>
      )}
      {(mode === 'edit' || mode === 'review' || mode === 'check') && (
        <Button variant="secondary" onClick={onSample}>
          送らずに見本で続ける
        </Button>
      )}
    </div>
  )
}
