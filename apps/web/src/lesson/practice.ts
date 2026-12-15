import type { Locale } from './types'

export const codeLanguages = ['js', 'ts', 'python'] as const
export type CodeLanguage = (typeof codeLanguages)[number]

// One row per language: the same two-line program, spelled the way that language spells it.
export type Syntax = {
  readonly label: string
  readonly name: string
  readonly declare: (literal: string) => string
  readonly assign: (literal: string) => string
  readonly mdFence: string
}

export const syntaxes: Readonly<Record<CodeLanguage, Syntax>> = {
  js: {
    label: 'JavaScript',
    name: 'catName',
    declare: (literal) => `let catName = ${literal};`,
    assign: (literal) => `catName = ${literal};`,
    mdFence: 'js',
  },
  ts: {
    label: 'TypeScript',
    name: 'catName',
    declare: (literal) => `let catName: string = ${literal};`,
    assign: (literal) => `catName = ${literal};`,
    mdFence: 'ts',
  },
  python: {
    label: 'Python',
    name: 'cat_name',
    declare: (literal) => `cat_name = ${literal}`,
    assign: (literal) => `cat_name = ${literal}`,
    mdFence: 'python',
  },
}

// The task itself; the same in every code language.
export type Practice = {
  readonly title: string
  readonly intro: string
  readonly first: string
  readonly start: string
  readonly goal: string
  readonly task: string
}

export const maxNameLength = 12

export type PracticeError =
  | 'empty'
  | 'fullWidth'
  | 'declared'
  | 'annotated'
  | 'noAssign'
  | 'compare'
  | 'name'
  | 'noValue'
  | 'backtick'
  | 'unquoted'
  | 'unclosed'
  | 'escape'
  | 'extra'
  | 'tooLong'

export type Parsed =
  | { readonly ok: true; readonly value: string }
  | { readonly ok: false; readonly error: PracticeError; readonly wrote?: string }

/**
 * Reads one line that must assign a plain string literal to the lesson's variable.
 * Anything else is refused with the reason a beginner most likely needs; the line is never run.
 */
export function parseAssignment(source: string, syntax: Pick<Syntax, 'name'>): Parsed {
  const parsed = parseStrict(source.trim(), syntax)
  // Inside quotes any character is fine; outside them a full-width symbol is the likely slip.
  if (!parsed.ok && /[＝；“”‘’＂＇｀「」]/.test(source.replace(/"[^"]*"|'[^']*'/g, '')))
    return { ok: false, error: 'fullWidth' }
  return parsed
}

function parseStrict(line: string, syntax: Pick<Syntax, 'name'>): Parsed {
  let rest = line
  if (rest === '') return { ok: false, error: 'empty' }
  // A trailing semicolon is optional in all three languages.
  if (rest.endsWith(';')) rest = rest.slice(0, -1).trimEnd()
  if (/^(let|const|var)\s/.test(rest)) return { ok: false, error: 'declared' }

  const eq = rest.indexOf('=')
  if (eq < 0) return { ok: false, error: 'noAssign' }
  if (rest[eq + 1] === '=') return { ok: false, error: 'compare' }
  const left = rest.slice(0, eq).trim()
  const right = rest.slice(eq + 1).trim()
  if (/^[A-Za-z_$][\w$]*\s*:/.test(left)) return { ok: false, error: 'annotated' }
  if (left !== syntax.name) return { ok: false, error: 'name', wrote: left }

  const quote = right[0]
  if (quote === undefined) return { ok: false, error: 'noValue' }
  if (quote === '`') return { ok: false, error: 'backtick' }
  if (quote !== '"' && quote !== "'") return { ok: false, error: 'unquoted' }
  const close = right.indexOf(quote, 1)
  if (close < 0) return { ok: false, error: 'unclosed' }
  const value = right.slice(1, close)
  if (value.includes('\\')) return { ok: false, error: 'escape' }
  if (right.slice(close + 1).trim() !== '') return { ok: false, error: 'extra' }
  if ([...value].length > maxNameLength) return { ok: false, error: 'tooLong' }
  return { ok: true, value }
}

export type PracticeState = {
  readonly language: CodeLanguage
  readonly drafts: Readonly<Record<CodeLanguage, string>>
  // What was last run, kept apart from the draft so an edit after running is visibly "not run yet".
  readonly run: { readonly source: string; readonly parsed: Parsed } | undefined
}

export type PracticeAction =
  | { readonly type: 'language'; readonly language: CodeLanguage }
  | { readonly type: 'edit'; readonly draft: string }
  | { readonly type: 'run' }
  | { readonly type: 'reset' }

export function startLine(practice: Practice, language: CodeLanguage): string {
  return syntaxes[language].assign(JSON.stringify(practice.start))
}

export function initialPractice(practice: Practice): PracticeState {
  return {
    language: 'js',
    drafts: {
      js: startLine(practice, 'js'),
      ts: startLine(practice, 'ts'),
      python: startLine(practice, 'python'),
    },
    run: undefined,
  }
}

export function reducePractice(
  practice: Practice,
  state: PracticeState,
  action: PracticeAction,
): PracticeState {
  switch (action.type) {
    case 'language':
      return action.language === state.language
        ? state
        : { ...state, language: action.language, run: undefined }
    case 'edit':
      return { ...state, drafts: { ...state.drafts, [state.language]: action.draft } }
    case 'run': {
      const source = state.drafts[state.language]
      return {
        ...state,
        run: { source, parsed: parseAssignment(source, syntaxes[state.language]) },
      }
    }
    case 'reset':
      return {
        ...state,
        drafts: { ...state.drafts, [state.language]: startLine(practice, state.language) },
        run: undefined,
      }
  }
}

// The finished program in one language, for comparing languages side by side.
export function compareLines(practice: Practice, language: CodeLanguage): readonly string[] {
  const syntax = syntaxes[language]
  return [
    syntax.declare(JSON.stringify(practice.first)),
    syntax.assign(JSON.stringify(practice.goal)),
  ]
}

export type PracticeView = ReturnType<typeof viewPractice>

export type PracticeOutcome = 'notRun' | 'error' | 'ran' | 'reached'

export function viewPractice(practice: Practice, state: PracticeState) {
  const { run } = state
  const draft = state.drafts[state.language]
  const outcome: PracticeOutcome = !run
    ? 'notRun'
    : !run.parsed.ok
      ? 'error'
      : run.parsed.value === practice.goal
        ? 'reached'
        : 'ran'
  return {
    syntax: syntaxes[state.language],
    draft,
    outcome,
    // The tag shows the value line 2 left in the variable; a refused line runs nothing.
    value: run?.parsed.ok ? run.parsed.value : undefined,
    parsed: run?.parsed,
    stale: run !== undefined && run.source !== draft,
  }
}

// What the AI hears by default: the kind of result only. The value and any typo are the
// learner's own text, which reaches a prompt only through the opt-in draft.
export function practiceObserved(view: PracticeView, locale: Locale): string {
  const t = practiceText[locale]
  const said = { notRun: t.notRun, error: t.refused, ran: t.ranOther, reached: t.reached }[
    view.outcome
  ]
  return view.stale ? `${said} ${t.stale}` : said
}

type PracticeText = {
  readonly languageLegend: string
  readonly recommended: string
  readonly notFree: string
  readonly lineFixed: (n: number) => string
  readonly lineEdit: (n: number) => string
  readonly run: string
  readonly reset: string
  readonly notRun: string
  readonly stale: string
  readonly reached: string
  readonly ran: (value: string, goal: string) => string
  // The same result without the learner's own value, for text that leaves the page.
  readonly ranOther: string
  readonly refused: string
  readonly tagLabel: (value: string | undefined) => string
  readonly compare: string
  readonly notes: Readonly<Record<CodeLanguage, string>>
  readonly hint: (error: PracticeError, syntax: Syntax, wrote: string | undefined) => string
  readonly next: string
  readonly task: string
  readonly goTo: string
  readonly toPlayground: string
}

export const practiceText: Readonly<Record<Locale, PracticeText>> = {
  ja: {
    languageLegend: 'コードの言語',
    recommended: 'おすすめ',
    notFree:
      'ここは自由にプログラムを動かす場所ではありません。2行目の「文字列を入れる1行」だけを読み取って、猫の名札に映します。コードはどこにも送られません。',
    lineFixed: (n) => `${n}行目（このまま）`,
    lineEdit: (n) => `${n}行目（書き換える）`,
    run: '2行目を動かす',
    reset: 'もとに戻す',
    notRun: 'まだ動かしていない。書き換えたら「2行目を動かす」を押してね。',
    stale: '書き換えたあと、まだ動かしていないよ。名札は前に動かしたときのまま。',
    reached: 'できた！ 自分で書いた1行で、名札が変わったね。',
    ran: (value, goal) =>
      `動いた！ 名札は「${value}」になった。目標の「${goal}」にするには、" " の中を書き換えよう。`,
    ranOther: '動いた。名札は変わったけれど、目標の名前ではなかった。',
    refused: 'この行は読み取れなかったので、何も動いていないよ。',
    tagLabel: (value) =>
      value === undefined ? '名札が「？」の猫' : `名札に「${value}」と書かれた猫`,
    compare: '3つの言語で同じプログラムを見比べる',
    notes: {
      js: 'JavaScript は1行目の `let` で箱を作り、2行目では箱の名前から書く。行末の `;` は文の終わりの印。',
      ts: 'TypeScript は1行目で `: string`（文字列だけ入れる箱）と決める。2行目の書き方は JavaScript と同じ。',
      python:
        'Python には `let` がなく、1行目も2行目も同じ形。名前は `cat_name` のように `_` でつなぐのがふつうで、行末の `;` も書かない。',
    },
    hint: (error, syntax, wrote) => {
      const example = syntax.assign('"たま"')
      switch (error) {
        case 'empty':
          return `2行目が空っぽだよ。\`${example}\` の形で書いてみよう。`
        case 'fullWidth':
          return '全角の記号（＝ や “ ”、「 」など）が入っているよ。記号と引用符は半角で書こう。'
        case 'declared':
          return syntax.name === 'cat_name'
            ? `Python には \`let\` がないよ。\`${example}\` のように、箱の名前から書きはじめよう。`
            : '`let` は1行目で箱を作るときだけ。2行目で付けると「同じ箱をもう一度作る」ことになって動かないよ。'
        case 'annotated':
          return `この練習では、型を付けない \`${example}\` の形だけを読むよ。`
        case 'noAssign':
          return `箱に入れる記号 \`=\` が見つからないよ。\`${example}\` の形にしよう。`
        case 'compare':
          return '`==` は「同じかどうか比べる」記号。箱に入れるときは `=` を1つだけ書こう。'
        case 'name':
          return wrote && wrote.toLowerCase().replaceAll('_', '') === 'catname'
            ? `箱の名前は1行目と同じ \`${syntax.name}\`。大文字・小文字や \`_\` まで同じにしよう。`
            : `箱の名前は1行目と同じ \`${syntax.name}\` だよ。ちがう名前だと、別の箱になってしまう。`
        case 'noValue':
          return '`=` の右に、入れる値がないよ。`"たま"` のように書こう。'
        case 'backtick':
          return 'この練習では `"` か `\'` で文字列を囲もう。'
        case 'unquoted':
          return '文字列は `"` で囲もう。囲まないと、箱の名前だと思われてしまうよ。'
        case 'unclosed':
          return '文字列のはじまりとおわりの引用符をそろえよう。'
        case 'escape':
          return 'この練習では `\\` を使わないで書こう。'
        case 'extra':
          return '文字列のあとに何か残っているよ。この練習で書けるのは、文字列1つだけ。'
        case 'tooLong':
          return `名札に入るのは${maxNameLength}文字まで。もう少し短くしよう。`
      }
    },
    next: 'ほかの言語でも書いてみよう。書き方がちがっても、名札が変わるしくみは同じだよ。',
    task: '課題',
    goTo: '自分で書く練習へ',
    toPlayground: 'つぎは何行ものコードを本当に動かしてみよう',
  },
  en: {
    languageLegend: 'Code language',
    recommended: 'recommended',
    notFree:
      'This is not a place to run any program you like. It reads only line 2, one line that puts a string in the variable, and shows the result on the cat’s tag. Your code is not sent anywhere.',
    lineFixed: (n) => `Line ${n} (stays as is)`,
    lineEdit: (n) => `Line ${n} (yours to rewrite)`,
    run: 'Run line 2',
    reset: 'Reset',
    notRun: 'Not run yet. Rewrite line 2, then press “Run line 2”.',
    stale: 'You changed the line but have not run it yet. The tag still shows the last run.',
    reached: 'You did it! A line you wrote yourself changed the tag.',
    ran: (value, goal) =>
      `It ran! The tag now says “${value}”. To get “${goal}”, change what is inside the quotes.`,
    ranOther: 'It ran. The tag changed, but not to the goal name.',
    refused: 'This line could not be read, so nothing ran.',
    tagLabel: (value) =>
      value === undefined ? 'A cat whose tag says “?”' : `A cat whose tag says “${value}”`,
    compare: 'Compare the same program in all three languages',
    notes: {
      js: 'JavaScript makes the box with `let` on line 1. Line 2 starts with the box’s name. The `;` marks the end of a statement.',
      ts: 'TypeScript says on line 1 that the box holds only strings (`: string`). Line 2 is written the same as in JavaScript.',
      python:
        'Python has no `let`, so lines 1 and 2 look alike. Names are usually joined with `_`, as in `cat_name`, and lines do not end with `;`.',
    },
    hint: (error, syntax, wrote) => {
      const example = syntax.assign('"Tama"')
      switch (error) {
        case 'empty':
          return `Line 2 is empty. Try writing \`${example}\`.`
        case 'fullWidth':
          return 'There is a full-width or curly symbol (such as ＝ or “ ”). Use plain ASCII symbols and quotes.'
        case 'declared':
          return syntax.name === 'cat_name'
            ? `Python has no \`let\`. Start with the box’s name, as in \`${example}\`.`
            : '`let` belongs only on line 1, where the box is made. On line 2 it would make the same box again, which does not run.'
        case 'annotated':
          return `This practice reads only the form without a type, \`${example}\`.`
        case 'noAssign':
          return `There is no \`=\` to put a value in the box. Write it like \`${example}\`.`
        case 'compare':
          return '`==` compares two things. To put a value in the box, write a single `=`.'
        case 'name':
          return wrote && wrote.toLowerCase().replaceAll('_', '') === 'catname'
            ? `The box is named \`${syntax.name}\`, exactly as on line 1, including capitals and \`_\`.`
            : `The box is named \`${syntax.name}\`, as on line 1. A different name means a different box.`
        case 'noValue':
          return 'There is no value to the right of `=`. Write something like `"Tama"`.'
        case 'backtick':
          return 'In this practice, wrap the string in `"` or `\'`.'
        case 'unquoted':
          return 'Wrap the string in `"`. Without quotes it reads as the name of a box.'
        case 'unclosed':
          return 'Make the opening and closing quotes match.'
        case 'escape':
          return 'In this practice, write the string without `\\`.'
        case 'extra':
          return 'Something is left after the string. This practice takes exactly one string.'
        case 'tooLong':
          return `The tag fits up to ${maxNameLength} characters. Make it a little shorter.`
      }
    },
    next: 'Try the other languages too. The spelling differs, but the tag changes the same way.',
    task: 'Task',
    goTo: 'Practice writing it yourself',
    toPlayground: 'Next, really run a few lines of code',
  },
}
