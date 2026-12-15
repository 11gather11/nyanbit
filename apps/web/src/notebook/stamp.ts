import { parseAssignment, type Parsed, type PracticeError } from '../lesson/practice'
import type { Locale } from '../lesson/types'
import { label, limits } from './model'

export const stampLine = (stamp: string) => `stamp = ${JSON.stringify(stamp)}`

type StampResult = Parsed | { readonly ok: false; readonly error: 'padding' }

export function readStamp(line: string): StampResult {
  const parsed = parseAssignment(line, { name: 'stamp' })
  if (parsed.ok) return clean(parsed.value)
  const escaped = /^stamp\s*=\s*(".*")\s*;?$/u.exec(line.trim())?.[1]
  if (escaped?.includes('\\')) {
    try {
      const text: unknown = JSON.parse(escaped)
      if (typeof text === 'string') return clean(text)
    } catch {
      return { ok: false, error: 'escape' }
    }
  }
  return parsed
}

function clean(text: string): StampResult {
  const value = label(text, limits.stamp)
  if ([...text].length > limits.stamp) return { ok: false, error: 'tooLong' }
  if (!value) return { ok: false, error: 'noValue' }
  if (value !== text) return { ok: false, error: 'padding' }
  return { ok: true, value }
}

export function stampHint(error: PracticeError | 'padding', locale: Locale) {
  const ja = locale === 'ja'
  switch (error) {
    case 'padding':
      return ja
        ? '引用符の中の空白も文字です。このメモでは印の前後に空白を入れずに書こう。'
        : 'Spaces inside quotes count too. This checklist needs a label with no spaces at either end.'
    case 'name':
    case 'declared':
    case 'annotated':
      return ja
        ? '左に書くのは stamp だけ。印の言葉を入れる場所の名前です。'
        : 'Write just stamp on the left. It names the place that holds your label.'
    case 'fullWidth':
      return ja
        ? '＝ や “ ” が全角です。半角の = と " " で試そう。'
        : 'Use a plain = and straight quotes " " around the words.'
    case 'compare':
      return ja
        ? '== は比べる記号です。言葉を入れるときは = を一つに。'
        : 'Two equals signs compare values. Use one = to set the label.'
    case 'noAssign':
      return ja ? 'stamp と印の言葉を = でつなごう。' : 'Put = between stamp and your label.'
    case 'empty':
    case 'noValue':
    case 'tooLong':
      return ja
        ? `印は1〜${limits.stamp}文字。短い言葉を " " に入れよう。`
        : `Put 1–${limits.stamp} characters between the quotes.`
    case 'unclosed':
    case 'unquoted':
    case 'backtick':
      return ja
        ? '言葉の前と後ろを、同じ引用符 " で囲もう。'
        : 'Put matching quotes " " around the words.'
    case 'extra':
      return ja
        ? '言葉の後ろに文字が残っています。ここでは印を一つだけ指定できます。'
        : 'There is more after the label. This line accepts just one label.'
    case 'escape':
      return ja
        ? '記号がうまく読めません。「言葉だけ」に戻すと、記号は自動で入ります。'
        : 'Try “Words only” to add special characters automatically.'
  }
}
