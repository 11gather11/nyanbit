import type { CodeLanguage } from '../lesson/practice'
import {
  repeatCode,
  repeatTrace,
  timesRun,
  type RepeatCode,
  type RepeatNames,
  type RepeatPlan,
  type Scope,
  type TraceEvent,
} from './repeat'
import type { GuideCommon, Stage } from './types'

export type NotifyAction = 'tidy' | 'notify'

export const photoChoices = [1, 3, 5] as const
export type PhotoCount = (typeof photoChoices)[number]

export const notifyNames: RepeatNames<NotifyAction> = {
  count: 'photos',
  calls: { tidy: 'tidyPhoto', notify: 'notifyDone' },
}

export function notifyPlan(photos: number, notify: Scope): RepeatPlan<NotifyAction> {
  return {
    count: photos,
    steps: [
      { action: 'tidy', scope: 'inside' },
      { action: 'notify', scope: notify },
    ],
  }
}

export function notifyCode(
  language: CodeLanguage,
  photos: number,
  notify: Scope,
): RepeatCode<NotifyAction> {
  return repeatCode(language, notifyPlan(photos, notify), notifyNames)
}

export type NotifyRun = {
  readonly notify: Scope
  readonly photos: PhotoCount
  readonly trace: readonly TraceEvent<NotifyAction>[]
}

export const noticesIn = (run: NotifyRun) => timesRun(run.trace, 'notify')

export type LoopNotifyState = {
  readonly language: CodeLanguage
  readonly notify: Scope
  readonly photos: PhotoCount
  readonly phase: { readonly kind: 'editing' } | { readonly kind: 'ran'; readonly run: NotifyRun }
  readonly results: Readonly<Record<Scope, Readonly<Partial<Record<PhotoCount, number>>>>>
  readonly tooMany: number
  readonly tried: boolean
}

export type LoopNotifyEvent =
  | { readonly type: 'language'; readonly language: CodeLanguage }
  | { readonly type: 'move'; readonly notify: Scope }
  | { readonly type: 'photos'; readonly photos: PhotoCount }
  | { readonly type: 'run' }

export const initialLoopNotify: LoopNotifyState = {
  language: 'js',
  notify: 'inside',
  photos: 3,
  phase: { kind: 'editing' },
  results: { inside: {}, after: {} },
  tooMany: 0,
  tried: false,
}

export function reduceLoopNotify(state: LoopNotifyState, event: LoopNotifyEvent): LoopNotifyState {
  switch (event.type) {
    case 'language':
      return { ...state, language: event.language }
    case 'move':
      return event.notify === state.notify
        ? state
        : { ...state, notify: event.notify, phase: { kind: 'editing' } }
    case 'photos':
      return event.photos === state.photos
        ? state
        : { ...state, photos: event.photos, phase: { kind: 'editing' } }
    case 'run': {
      const run: NotifyRun = {
        notify: state.notify,
        photos: state.photos,
        trace: repeatTrace(notifyPlan(state.photos, state.notify)),
      }
      const notices = noticesIn(run)
      return {
        ...state,
        phase: { kind: 'ran', run },
        results: {
          ...state.results,
          [state.notify]: { ...state.results[state.notify], [state.photos]: notices },
        },
        tooMany: notices === 1 ? 0 : state.tooMany + 1,
        tried: true,
      }
    }
  }
}

export function verified(results: Readonly<Partial<Record<PhotoCount, number>>>): boolean {
  const passed = photoChoices.filter((count) => results[count] === 1)
  return passed.length >= 2 && passed.some((count) => count > 1)
}

export type LoopNotifyOutcome = 'ready' | 'changed' | 'tooMany' | 'onePhoto' | 'oneNotice' | 'done'

export function loopNotifyOutcome(state: LoopNotifyState): LoopNotifyOutcome {
  if (verified(state.results[state.notify])) return 'done'
  const { phase } = state
  if (phase.kind === 'editing') return state.tried ? 'changed' : 'ready'
  if (noticesIn(phase.run) > 1) return 'tooMany'
  return phase.run.photos === 1 ? 'onePhoto' : 'oneNotice'
}

export type LoopNotifyGuide = GuideCommon<'loop-notify'> & {
  readonly simulation: string
  readonly request: string
  readonly actions: Readonly<Record<NotifyAction, string>>
  readonly scopeLabels: Readonly<Record<Scope, string>>
  readonly languageLegend: string
  readonly moveLegend: string
  readonly photosLegend: string
  readonly photosOption: (count: number) => string
  readonly runButton: string
  readonly bracketLabel: (photos: number) => string
  readonly afterLabel: string
  readonly codeTitle: (language: string) => string
  readonly lineLabel: (line: number, inLoop: boolean) => string
  readonly traceTitle: string
  readonly round: (round: number) => string
  readonly afterRound: string
  readonly phoneTitle: string
  readonly notice: string
  readonly untested: string
  readonly photoLabel: (n: number, tidied: boolean) => string
  readonly ran: (photos: number, notices: number) => string
  readonly testedTitle: string
  readonly tested: (photos: number, notices: number) => string
  readonly stages: Readonly<Record<LoopNotifyOutcome, Stage>>
  readonly hints: { readonly tooMany: readonly string[] }
  readonly checks: {
    readonly seen: string
    readonly fixed: string
    readonly otherCount: string
  }
}
