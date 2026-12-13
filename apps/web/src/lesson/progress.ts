import type { Choice, Lesson, Program, Step } from './types'

export type Progress = {
  readonly index: number
  readonly picks: Readonly<Record<string, readonly number[]>>
}

export type ProgressAction =
  | { readonly type: 'next' }
  | { readonly type: 'back' }
  | { readonly type: 'pick'; readonly choice: number }
  | { readonly type: 'retry' }
  | { readonly type: 'restart' }

export const initialProgress: Progress = { index: 0, picks: {} }

export function reduceProgress(
  lesson: Lesson,
  progress: Progress,
  action: ProgressAction,
): Progress {
  const view = viewProgress(lesson, progress)
  switch (action.type) {
    case 'next':
      return view.canNext ? { ...progress, index: progress.index + 1 } : progress
    case 'back':
      return view.canBack ? { ...progress, index: progress.index - 1 } : progress
    case 'pick': {
      const { step } = view
      if (!step.choices || view.solved || step.choices[action.choice] === undefined) return progress
      if (view.picked.includes(action.choice)) return progress
      return {
        ...progress,
        picks: { ...progress.picks, [step.id]: [...view.picked, action.choice] },
      }
    }
    case 'retry': {
      const { [view.step.id]: _cleared, ...picks } = progress.picks
      return { ...progress, picks }
    }
    case 'restart':
      return initialProgress
  }
}

export type Feedback =
  | { readonly kind: 'hint'; readonly choice: Choice; readonly text: string }
  | { readonly kind: 'correct'; readonly choice: Choice; readonly text: string }

export type ProgressView = {
  readonly step: Step
  readonly program: Program
  readonly position: number
  readonly total: number
  readonly picked: readonly number[]
  readonly solved: boolean
  readonly feedback: Feedback | undefined
  readonly canBack: boolean
  readonly canNext: boolean
  readonly isLast: boolean
  readonly memory: Memory
}

export function viewProgress(lesson: Lesson, progress: Progress): ProgressView {
  const total = lesson.steps.length
  const position = Math.min(Math.max(progress.index, 0), total - 1)
  const step = lesson.steps[position]
  if (!step) throw new Error(`Lesson ${lesson.slug} has no steps`)
  const program = lesson.programs[step.program]
  if (!program) throw new Error(`Step ${step.id} names unknown program ${step.program}`)

  const picked = progress.picks[step.id] ?? []
  const choices = step.choices ?? []
  const solved = choices.length === 0 || picked.some((i) => choices[i]?.correct === true)
  const lastPick = picked.at(-1)
  const lastChoice = lastPick === undefined ? undefined : choices[lastPick]
  const isLast = position === total - 1

  return {
    step,
    program,
    position,
    total,
    picked,
    solved,
    feedback: lastChoice && feedbackFor(lastChoice),
    canBack: position > 0,
    canNext: solved && !isLast,
    isLast,
    memory: memoryAt(program, step.run),
  }
}

function feedbackFor(choice: Choice): Feedback {
  return choice.correct
    ? { kind: 'correct', choice, text: choice.why }
    : { kind: 'hint', choice, text: choice.hint }
}

export type Memory = {
  readonly ran: number
  readonly current: number | undefined
  readonly value: string | undefined
  readonly replaced: string | undefined
  readonly toy: Program['lines'][number]['toy']
}

export function memoryAt(program: Program, run: number): Memory {
  const ran = Math.min(Math.max(run, 0), program.lines.length)
  const line = ran > 0 ? program.lines[ran - 1] : undefined
  const before = ran > 1 ? program.lines[ran - 2] : undefined
  return {
    ran,
    current: line ? ran - 1 : undefined,
    value: line?.value,
    replaced: before && before.value !== line?.value ? before.value : undefined,
    toy: line?.toy,
  }
}

export function actionResult(program: Program, value: string): string {
  return program.action.result.replaceAll('{value}', value)
}
