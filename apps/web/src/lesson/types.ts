import type { Practice } from './practice'

export const locales = ['ja', 'en'] as const
export type Locale = (typeof locales)[number]

export type Mood = 'open' | 'happy' | 'wow' | 'hmm'
export type Toy = 'wand' | 'yarn' | 'ball'

export type ProgramLine = {
  readonly value: string
  readonly toy?: Toy
}

export type Program = {
  readonly title: string
  readonly variable: string
  // What the cat's tag shows when the variable holds something other than the name.
  readonly catName?: string
  readonly lines: readonly ProgramLine[]
  readonly action: {
    readonly label: string
    /** `{value}` is replaced with the variable's current value. */
    readonly result: string
  }
}

export function programCode(program: Program) {
  return program.lines.map(
    ({ value }, index) =>
      (index === 0 ? 'let ' : '') + program.variable + ' = ' + JSON.stringify(value) + ';',
  )
}

export type Choice = {
  readonly label: string
  readonly code?: string
} & (
  | { readonly correct: true; readonly why: string }
  | { readonly correct: false; readonly hint: string }
)

export type Step<P extends string = string> = {
  readonly id: string
  readonly title: string
  // What the picture shows, so the lesson reads without seeing it.
  readonly scene: string
  // Paragraphs with inline `code` and **strong** markup.
  readonly say: readonly string[]
  readonly program: P
  // How many lines of the program have run at this step.
  readonly run: number
  readonly mood: Mood
  readonly next: string
  readonly choices?: readonly Choice[]
}

export type AiAsk = {
  readonly id: string
  readonly label: string
  readonly request: string
}

export type Lesson<P extends string = string> = {
  readonly slug: string
  readonly locale: Locale
  readonly number: number
  readonly title: string
  readonly summary: string
  readonly goal: string
  readonly known: readonly string[]
  readonly unknown: readonly string[]
  readonly programs: Readonly<Record<P, Program>>
  readonly steps: readonly Step<P>[]
  readonly project: AiAsk & {
    readonly title: string
    readonly intro: string
    readonly steps: readonly string[]
  }
  readonly asks: readonly AiAsk[]
  // Writing the lesson's idea by hand, after the guided steps.
  readonly practice?: Practice
}

export function lessonRequests(lesson: Lesson) {
  return [...lesson.asks, lesson.project]
}
