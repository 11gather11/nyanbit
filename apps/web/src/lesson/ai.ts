import { helpAskIds, ui } from '../i18n'
import type { ActivityId } from './activities'
import type { AiAsk, Locale } from './types'

/**
 * Everything an AI needs to help with one activity, as the learner sees it right now.
 * Each page builds one from its own state; a later playground can build the same shape.
 */
export type AiContext = {
  readonly locale: Locale
  readonly activity: ActivityId
  readonly title: string
  readonly path: string
  readonly markdownPath?: string
  readonly goal: string
  // The step on screen and what it shows.
  readonly now: string
  // What the learner's last action produced, in the words the page showed.
  readonly observed: string | undefined
  readonly known: readonly string[]
  readonly unknown: readonly string[]
  // Present where the learner writes code. The draft goes into a prompt only when they opt in.
  readonly code?: {
    readonly language: string
    // The Markdown info string for a fenced block, such as `python`.
    readonly fence: string
    readonly unit: 'line' | 'program'
    readonly draft: string
    // What the last run printed. Present only when that run ran exactly this draft.
    readonly output?: string
  }
  // The lesson text. Without answers it stops at the current step and never says which
  // choice, order or line is right.
  readonly material: (answers: boolean) => string
}

export type HelpAsk = AiAsk & {
  // A hint must not hand over the answer, so it gets the material without answers.
  readonly hidesAnswers?: true
}

export function helpAsks(locale: Locale): readonly HelpAsk[] {
  return helpAskIds.map((id) => ({
    id,
    ...ui[locale].ai.asks[id],
    ...(id === 'hint' ? { hidesAnswers: true } : {}),
  }))
}

export function aiPrompt(
  context: AiContext,
  ask: HelpAsk,
  { shareDraft }: { readonly shareDraft: boolean },
): string {
  const t = ui[context.locale]
  const list = (items: readonly string[]) => items.join(context.locale === 'ja' ? '、' : ', ')
  const answers = ask.hidesAnswers !== true
  const shared = shareDraft ? context.code : undefined
  const situation = [
    `- ${t.ai.locale}: ${t.ai.localeName}`,
    `- ${t.md.material}: ${context.title} (${context.path})`,
    `- ${t.ai.goal}: ${context.goal}`,
    `- ${t.ai.now}: ${context.now}`,
    ...(context.observed ? [`- ${t.ai.observed}: ${context.observed}`] : []),
    ...(context.code ? [`- ${t.ai.codeLanguage}: ${context.code.language}`] : []),
    ...(shared?.unit === 'line' ? [`- ${t.ai.draft}: ${inlineCode(shared.draft)}`] : []),
    ...(context.known.length > 0 ? [`- ${t.ai.known}: ${list(context.known)}`] : []),
    ...(shared?.unit === 'program'
      ? [
          '',
          `${t.ai.program}:`,
          '',
          fenced(shared.draft, shared.fence),
          ...(shared.output === undefined
            ? []
            : [
                '',
                `${t.ai.output}:`,
                '',
                shared.output ? fenced(shared.output, 'text') : t.ai.noOutput,
              ]),
        ]
      : []),
  ]
  return [
    ask.request,
    ...(answers ? [] : [t.ai.noAnswer]),
    ...(context.unknown.length > 0 ? [t.md.notYet(list(context.unknown))] : []),
    '',
    '---',
    `${t.ai.situation}:`,
    '',
    ...situation,
    '',
    '---',
    `${t.md.material}:`,
    '',
    context.material(answers),
  ].join('\n')
}

// The learner's text may hold backticks of its own; a longer run of them always encloses it.
function longestRun(text: string): number {
  return Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length))
}

/** Markdown inline code that shows `text` exactly, whatever backticks it contains. */
export function inlineCode(text: string): string {
  const ticks = '`'.repeat(longestRun(text) + 1)
  const pad = /^[` ]|[` ]$/.test(text) ? ' ' : ''
  return `${ticks}${pad}${text}${pad}${ticks}`
}

/** A Markdown fenced block that no line of `text` can close early. */
export function fenced(text: string, info: string): string {
  const ticks = '`'.repeat(Math.max(3, longestRun(text) + 1))
  return `${ticks}${info}\n${text.replace(/\n$/, '')}\n${ticks}`
}
