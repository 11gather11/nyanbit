import type { GuideCommon, Stage } from './types'

export const ioInputs = ['bell', 'lever'] as const
export type IoInput = (typeof ioInputs)[number]

export const ioActions = ['meow', 'light', 'jump'] as const
export type IoAction = (typeof ioActions)[number]

// Each action shows up in exactly one place on the gadget.
export const ioOutputs = ['speaker', 'lamp', 'cat'] as const
export type IoOutput = (typeof ioOutputs)[number]

export const ioOutputOf: Readonly<Record<IoAction, IoOutput>> = {
  meow: 'speaker',
  light: 'lamp',
  jump: 'cat',
}

// The order card on the gadget. The wiring starts different from it.
export const ioGoal: Readonly<Record<IoInput, IoAction>> = { bell: 'meow', lever: 'light' }
const startWires: Readonly<Record<IoInput, IoAction>> = { bell: 'light', lever: 'jump' }

export type IoPress = {
  readonly input: IoInput
  readonly action: IoAction
  readonly predicted: IoOutput
}

export type IoState = {
  readonly wires: Readonly<Record<IoInput, IoAction>>
  readonly prediction: IoOutput | undefined
  readonly last: IoPress | undefined
  // An input counts once it was pressed, wired as the order asks, with the right prediction.
  readonly proved: Readonly<Record<IoInput, boolean>>
  // The learner pressed before predicting.
  readonly unpredicted: boolean
}

export type IoEvent =
  | { readonly type: 'wire'; readonly input: IoInput; readonly action: IoAction }
  | { readonly type: 'predict'; readonly output: IoOutput }
  | { readonly type: 'press'; readonly input: IoInput }

export const initialIo: IoState = {
  wires: startWires,
  prediction: undefined,
  last: undefined,
  proved: { bell: false, lever: false },
  unpredicted: false,
}

export function reduceIo(state: IoState, event: IoEvent): IoState {
  switch (event.type) {
    case 'wire':
      if (state.wires[event.input] === event.action) return state
      // A rewired input behaves differently, so what it showed before no longer counts.
      return {
        ...state,
        wires: { ...state.wires, [event.input]: event.action },
        proved: { ...state.proved, [event.input]: false },
        unpredicted: false,
      }
    case 'predict':
      return { ...state, prediction: event.output, unpredicted: false }
    case 'press': {
      if (state.prediction === undefined) return { ...state, unpredicted: true }
      const action = state.wires[event.input]
      const press: IoPress = { input: event.input, action, predicted: state.prediction }
      const good = action === ioGoal[event.input] && ioOutputOf[action] === state.prediction
      return {
        ...state,
        prediction: undefined,
        last: press,
        proved: good ? { ...state.proved, [event.input]: true } : state.proved,
        unpredicted: false,
      }
    }
  }
}

export type IoOutcome = 'ready' | 'unpredicted' | 'wrongWire' | 'wrongGuess' | 'half' | 'done'

export function ioOutcome(state: IoState): IoOutcome {
  if (state.unpredicted) return 'unpredicted'
  if (ioInputs.every((input) => state.proved[input])) return 'done'
  const { last } = state
  if (!last) return 'ready'
  if (last.action !== ioGoal[last.input]) return 'wrongWire'
  if (ioOutputOf[last.action] !== last.predicted) return 'wrongGuess'
  return 'half'
}

export type InputOutputGuide = GuideCommon<'input-output'> & {
  readonly inputs: Readonly<Record<IoInput, { readonly label: string; readonly press: string }>>
  readonly actions: Readonly<Record<IoAction, string>>
  readonly outputs: Readonly<
    Record<IoOutput, { readonly label: string; readonly shows: string; readonly idle: string }>
  >
  readonly order: { readonly title: string; readonly lines: Readonly<Record<IoInput, string>> }
  readonly wireLegend: (input: string) => string
  readonly predictLegend: string
  readonly lastTitle: string
  readonly meow: string
  readonly chainLabel: { readonly input: string; readonly action: string; readonly output: string }
  readonly pressed: (press: { input: string; action: string; shows: string }) => string
  readonly guessed: (guess: string, got: string) => string
  readonly stages: Readonly<Record<IoOutcome, Stage>>
  readonly hints: {
    readonly wire: (input: string, shows: string) => string
    readonly guess: (input: string) => string
  }
  readonly checks: Readonly<Record<IoInput, string>>
}
