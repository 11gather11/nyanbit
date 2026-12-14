import type { GuideCommon, Stage } from './types'

// Two gadgets with one button each. What the button does depends on what the gadget holds now.
export type LampResult = 'on' | 'off'
export type JarResult = 'snack' | 'empty'

export const lampResults: readonly LampResult[] = ['on', 'off']
export const jarResults: readonly JarResult[] = ['snack', 'empty']
export const jarSize = 2

export type StatePress =
  | {
      readonly device: 'lamp'
      readonly before: boolean
      readonly result: LampResult
      readonly predicted: LampResult
    }
  | {
      readonly device: 'jar'
      readonly before: number
      readonly result: JarResult
      readonly predicted: JarResult
    }

export type StateDevice = StatePress['device']

export type StateLab = {
  readonly lamp: { readonly on: boolean; readonly prediction: LampResult | undefined }
  readonly jar: { readonly left: number; readonly prediction: JarResult | undefined }
  // Most recent last, so the learner can compare presses of the same button.
  readonly history: readonly StatePress[]
  readonly proved: {
    // A right prediction from each lamp state: the same press, both results.
    readonly fromOff: boolean
    readonly fromOn: boolean
    // A right prediction that the press does nothing once the jar is empty.
    readonly empty: boolean
  }
  readonly unpredicted: StateDevice | undefined
}

export type StateEvent =
  | { readonly type: 'predictLamp'; readonly result: LampResult }
  | { readonly type: 'predictJar'; readonly result: JarResult }
  | { readonly type: 'press'; readonly device: StateDevice }
  | { readonly type: 'refill' }

export const initialStateLab: StateLab = {
  lamp: { on: false, prediction: undefined },
  jar: { left: jarSize, prediction: undefined },
  history: [],
  proved: { fromOff: false, fromOn: false, empty: false },
  unpredicted: undefined,
}

export function reduceStateLab(state: StateLab, event: StateEvent): StateLab {
  switch (event.type) {
    case 'predictLamp':
      return { ...state, lamp: { ...state.lamp, prediction: event.result }, unpredicted: undefined }
    case 'predictJar':
      return { ...state, jar: { ...state.jar, prediction: event.result }, unpredicted: undefined }
    case 'refill':
      return { ...state, jar: { ...state.jar, left: jarSize } }
    case 'press':
      return event.device === 'lamp' ? pressLamp(state) : pressJar(state)
  }
}

function pressLamp(state: StateLab): StateLab {
  const { on, prediction } = state.lamp
  if (prediction === undefined) return { ...state, unpredicted: 'lamp' }
  const result: LampResult = on ? 'off' : 'on'
  const right = prediction === result
  return {
    ...state,
    lamp: { on: !on, prediction: undefined },
    history: remember(state.history, { device: 'lamp', before: on, result, predicted: prediction }),
    proved: {
      ...state.proved,
      fromOff: state.proved.fromOff || (right && !on),
      fromOn: state.proved.fromOn || (right && on),
    },
    unpredicted: undefined,
  }
}

function pressJar(state: StateLab): StateLab {
  const { left, prediction } = state.jar
  if (prediction === undefined) return { ...state, unpredicted: 'jar' }
  const result: JarResult = left > 0 ? 'snack' : 'empty'
  return {
    ...state,
    jar: { left: Math.max(0, left - 1), prediction: undefined },
    history: remember(state.history, {
      device: 'jar',
      before: left,
      result,
      predicted: prediction,
    }),
    proved: {
      ...state.proved,
      empty: state.proved.empty || (result === 'empty' && prediction === 'empty'),
    },
    unpredicted: undefined,
  }
}

const historySize = 6

function remember(history: readonly StatePress[], press: StatePress): readonly StatePress[] {
  return [...history, press].slice(-historySize)
}

export function lastPress(state: StateLab): StatePress | undefined {
  return state.history.at(-1)
}

export type StateOutcome =
  | 'ready'
  | 'unpredicted'
  | 'lampMiss'
  | 'lampHit'
  | 'jarMiss'
  | 'jarHit'
  | 'done'

export function stateOutcome(state: StateLab): StateOutcome {
  if (state.unpredicted) return 'unpredicted'
  const { fromOff, fromOn, empty } = state.proved
  if (fromOff && fromOn && empty) return 'done'
  const last = lastPress(state)
  if (!last) return 'ready'
  const right = last.predicted === last.result
  if (last.device === 'lamp') return right ? 'lampHit' : 'lampMiss'
  return right ? 'jarHit' : 'jarMiss'
}

export type StateGuide = GuideCommon<'state'> & {
  readonly lamp: {
    readonly title: string
    readonly button: string
    readonly now: (on: boolean) => string
    readonly results: Readonly<Record<LampResult, string>>
  }
  readonly jar: {
    readonly title: string
    readonly button: string
    readonly refill: string
    readonly now: (left: number) => string
    readonly results: Readonly<Record<JarResult, string>>
  }
  readonly predictLegend: string
  readonly nowLabel: string
  readonly history: { readonly title: string; readonly empty: string }
  readonly pressed: (before: string, result: string, guess: string) => string
  readonly stages: Readonly<Record<StateOutcome, Stage>>
  readonly hints: {
    readonly lamp: (before: string) => string
    readonly jar: (before: string) => string
  }
  readonly checks: { readonly fromOff: string; readonly fromOn: string; readonly empty: string }
}
