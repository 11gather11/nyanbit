import { playgroundEn } from '../lesson/playground.en'
import { playgroundJa } from '../lesson/playground.ja'
import type { Locale } from '../lesson/types'
import { limits } from '../runtime/protocol'
import type { RunResult } from '../runtime/runner'

// What every workshop page says around its lesson, in one language.
export type WorkshopUi = {
  readonly steps: readonly [string, string, string]
  readonly predictTitle: string
  readonly exerciseTitle: string
  readonly taskTitle: string
  readonly exampleTitle: string
  readonly exampleSummary: string
  readonly sampleLabel: (language: string) => string
  readonly runSample: string
  readonly chooseFirst: string
  readonly right: string
  readonly wrong: (actual: string) => string
  readonly none: string
  readonly predictCat: (tag: string | undefined) => string
  readonly harnessLabel: string
  readonly lineNumber: (line: number) => string
  readonly checksTitle: string
  readonly checkState: { readonly pass: string; readonly fail: string; readonly wait: string }
  readonly allPassed: string
  readonly inHarness: (line: number) => string
  readonly probing: (label: string) => string
  readonly probeFailed: (label: string) => string
  readonly probeStopped: string
  readonly stray: (line: number, found: string, plain: string) => string
  readonly tagLabel: (passed: number, total: number) => string
  readonly observed: {
    readonly checks: (passed: number, total: number) => string
    readonly error: (kind: string, line: number | undefined) => string
  }
  readonly now: (stage: string, language: string) => string
  readonly md: {
    readonly choices: string
    readonly explain: string
    readonly starter: string
    readonly harness: string
    readonly checks: string
    readonly success: string
    readonly answers: string
  }
}

export const workshopUi: Readonly<Record<Locale, WorkshopUi>> = {
  ja: {
    steps: [
      '予想してから、見本を動かす',
      '書いて動かし、全部の確認を通す',
      'できたら自由に書きかえて試す',
    ],
    predictTitle: '1. 予想してから動かす',
    exerciseTitle: '2. 書いて確かめる',
    taskTitle: '書いて確かめる',
    exampleTitle: '見本で考える（なくてもOK）',
    exampleSummary: '迷ったら、見本を予想してから動かしてみる',
    sampleLabel: (language) => `見本のコード（${language}）`,
    runSample: '動かして確かめる',
    chooseFirst: '先に予想を1つ選んでね。',
    right: '予想どおり！',
    wrong: (actual) => `予想とちがった！ 実際は「${actual}」だった。`,
    none: '選択肢のどれともちがう結果になった。出力を見てみよう。',
    predictCat: (tag) => (tag ? `「${tag}」の札を持った猫` : '札が「？」の猫'),
    harnessLabel: 'ページが足す確認の行（書きかえられない）',
    lineNumber: (line) => `${line}行目`,
    checksTitle: '確認',
    checkState: { pass: '期待どおり', fail: 'まだ', wait: 'まだ動かしていない' },
    allPassed: 'できた！ 全部の確認が期待どおり。',
    inHarness: (line) =>
      `${line}行目は、ページが足した確認の行。そこから呼ばれた、あなたのコードを確かめよう。`,
    probing: (label) => `もう一度動かして確かめています（${label}）…`,
    probeFailed: (label) => `「${label}」の確認が通らなかったよ。`,
    probeStopped: '追加の確認が終わる前に止まったよ。もう一度「動かす」で確かめよう。',
    stray: (line, found, plain) =>
      `${line}行目の「${found}」は、コードでは読めない文字だよ。半角の「${plain}」に書きかえよう。`,
    tagLabel: (passed, total) => `確認${total}つのうち${passed}つを通った猫`,
    observed: {
      checks: (passed, total) => `最後まで動き、確認${total}つのうち${passed}つが期待どおりだった`,
      error: (kind, line) => `エラーで止まった（種類: ${kind}${line ? `、${line}行目` : ''}）`,
    },
    now: (stage, language) => `${stage}（${language}）`,
    md: {
      choices: '選択肢',
      explain: '動かしたあとの説明',
      starter: '書きはじめのコード',
      harness: 'ページが足す確認',
      checks: '確認すること',
      success: 'できたら',
      answers: '動かしたあとの説明を読む（答えが書いてあるよ）',
    },
  },
  en: {
    steps: [
      'Predict, then run the sample',
      'Write, run, and pass every check',
      'Then change it freely and try',
    ],
    predictTitle: '1. Predict, then run',
    exerciseTitle: '2. Write and check',
    taskTitle: 'Write and check',
    exampleTitle: 'Think it through with a sample (optional)',
    exampleSummary: 'Stuck? Predict what a sample does, then run it',
    sampleLabel: (language) => `Sample code (${language})`,
    runSample: 'Run to check',
    chooseFirst: 'Pick a prediction first.',
    right: 'Just as you predicted!',
    wrong: (actual) => `Not what you predicted! It was “${actual}”.`,
    none: 'The result matches none of the choices. Look at the output.',
    predictCat: (tag) => (tag ? `A cat holding a “${tag}” sign` : 'A cat holding a “?” sign'),
    harnessLabel: 'Lines the page adds to check (read only)',
    lineNumber: (line) => `Line ${line}`,
    checksTitle: 'Checks',
    checkState: { pass: 'as expected', fail: 'not yet', wait: 'not run yet' },
    allPassed: 'Done! Every check came out as expected.',
    inHarness: (line) =>
      `Line ${line} is one the page added to check. Look at your code that it called.`,
    probing: (label) => `Running it again to check: ${label}…`,
    probeFailed: (label) => `The check “${label}” did not pass.`,
    probeStopped: 'The extra checks stopped before they finished. Press Run to check again.',
    stray: (line, found, plain) =>
      `Line ${line} has ${found}, which code cannot read. Type ${plain} instead.`,
    tagLabel: (passed, total) => `A cat that passed ${passed} of ${total} checks`,
    observed: {
      checks: (passed, total) =>
        `Ran to the end; ${passed} of ${total} checks came out as expected`,
      error: (kind, line) => `Stopped with an error (kind: ${kind}${line ? `, line ${line}` : ''})`,
    },
    now: (stage, language) => `${stage} (${language})`,
    md: {
      choices: 'Choices',
      explain: 'After running it',
      starter: 'Starting code',
      harness: 'What the page adds to check',
      checks: 'What is checked',
      success: 'Once it works',
      answers: 'Read what happens when it runs (gives the answer away)',
    },
  },
}

// Run, stop, error and limit wording is shared with the playground so every runner reads alike.
export const runnerText = { ja: playgroundJa, en: playgroundEn } as const

export function stopText(locale: Locale, result: RunResult): string | undefined {
  const r = runnerText[locale]
  switch (result.status) {
    case 'timeout':
      return r.timeout(limits.runMs / 1000)
    case 'outputLimit':
      return r.outputLimit(limits.outputChars)
    case 'stopped':
    case 'superseded':
      return r.stopped
    case 'unavailable':
      return r.unavailable
    case 'invalid':
      return r.invalid[result.reason](limits.sourceChars)
    case 'ok':
    case 'error':
      return undefined
  }
}
