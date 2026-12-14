import type { AiAsk, Locale } from './types'

export const sequenceActions = ['tag', 'photo'] as const
export type SequenceAction = (typeof sequenceActions)[number]

// The order that gets the tag into the photo. The lesson starts the other way round.
export const intendedOrder: readonly SequenceAction[] = ['tag', 'photo']
const startOrder: readonly SequenceAction[] = ['photo', 'tag']

// What the picture shows after some prefix of the steps has run.
export type Scene = {
  readonly tagged: boolean
  // A photo keeps the cat as it was when it was taken.
  readonly photo: { readonly tagged: boolean } | undefined
}

export const emptyScene: Scene = { tagged: false, photo: undefined }

export function runAction(scene: Scene, action: SequenceAction): Scene {
  switch (action) {
    case 'tag':
      return { ...scene, tagged: true }
    case 'photo':
      return { ...scene, photo: { tagged: scene.tagged } }
  }
}

export function sceneAfter(actions: readonly SequenceAction[]): Scene {
  return actions.reduce(runAction, emptyScene)
}

export type SequenceState = {
  readonly order: readonly SequenceAction[]
  // How many steps from the top have run.
  readonly ran: number
}

export type SequenceEvent =
  // Swaps the step at `index` with its neighbour above (-1) or below (+1).
  | { readonly type: 'move'; readonly index: number; readonly by: -1 | 1 }
  // Runs the next step; after the last one, starts over from the first.
  | { readonly type: 'step' }

export const initialSequence: SequenceState = { order: startOrder, ran: 0 }

export function reduceSequence(state: SequenceState, event: SequenceEvent): SequenceState {
  switch (event.type) {
    case 'move': {
      const to = event.index + event.by
      const a = state.order[event.index]
      const b = state.order[to]
      if (a === undefined || b === undefined) return state
      const order = [...state.order]
      order[event.index] = b
      order[to] = a
      // A new order has not run yet, so the picture goes back to the start.
      return { order, ran: 0 }
    }
    case 'step':
      return { ...state, ran: state.ran >= state.order.length ? 1 : state.ran + 1 }
  }
}

export type SequenceOutcome = 'ready' | 'running' | 'match' | 'mismatch'

export function viewSequence(state: SequenceState) {
  const scene = sceneAfter(state.order.slice(0, state.ran))
  const finished = state.ran >= state.order.length
  const outcome: SequenceOutcome = !finished
    ? state.ran === 0
      ? 'ready'
      : 'running'
    : scene.photo?.tagged
      ? 'match'
      : 'mismatch'
  return {
    scene,
    outcome,
    // Each step that ran, with the scene right after it.
    trace: state.order.slice(0, state.ran).map((action, i) => ({
      action,
      after: sceneAfter(state.order.slice(0, i + 1)),
    })),
    next: finished ? undefined : state.order[state.ran],
  }
}

export type SequenceView = ReturnType<typeof viewSequence>

// A no-code lesson: two care steps whose order decides what the photo keeps.
export type SequenceGuide = {
  readonly slug: 'sequence'
  readonly locale: Locale
  readonly title: string
  readonly summary: string
  readonly goal: string
  readonly known: readonly string[]
  readonly unknown: readonly string[]
  readonly catName: string
  readonly intro: string
  readonly actions: Readonly<
    Record<SequenceAction, { readonly label: string; readonly result: (after: Scene) => string }>
  >
  readonly listLegend: string
  readonly move: {
    readonly up: (label: string) => string
    readonly down: (label: string) => string
  }
  readonly run: (n: number, label: string) => string
  readonly again: string
  readonly status: { readonly ran: string; readonly next: string }
  readonly live: string
  readonly photo: string
  readonly scene: {
    readonly live: (tagged: boolean) => string
    readonly photo: (photo: Scene['photo']) => string
    readonly noPhoto: string
  }
  readonly stages: Readonly<
    Record<SequenceOutcome, { readonly title: string; readonly say: string }>
  >
  readonly hint: string
  readonly orders: { readonly title: string; readonly label: (order: string) => string }
  readonly project: AiAsk & {
    readonly title: string
    readonly intro: string
    readonly steps: readonly string[]
  }
  readonly asks: readonly AiAsk[]
}
