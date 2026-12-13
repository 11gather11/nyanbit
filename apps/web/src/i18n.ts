import type { Locale } from './lesson/types'

export type UiText = {
  readonly lessonLabel: (n: number) => string
  readonly progress: string
  readonly stepOf: (position: number, total: number) => string
  readonly back: string
  readonly retry: string
  readonly restart: string
  readonly chooseOne: string
  readonly tryAgain: string
  readonly correct: string
  readonly memoryTitle: string
  readonly empty: string
  readonly code: string
  readonly ranLines: (ran: number, total: number) => string
  readonly justRan: string
  readonly settings: string
  readonly calm: string
  readonly sound: string
  readonly close: string
  readonly learnWithAi: string
  readonly aiLead: string
  readonly aiAskLegend: string
  readonly aiTextLabel: string
  readonly copy: string
  readonly copied: string
  readonly copyFailed: string
  readonly openMarkdown: string
  readonly manuscript: string
  readonly manuscriptLead: string
  readonly home: string
  readonly otherLanguage: { readonly locale: Locale; readonly label: string }
  readonly md: {
    readonly goal: string
    readonly known: string
    readonly unknown: string
    readonly code: string
    readonly steps: string
    readonly scene: string
    readonly choices: string
    readonly answer: string
    readonly hint: string
    readonly asks: string
    readonly material: string
    readonly notYet: (topics: string) => string
  }
}

export const ui: Record<Locale, UiText> = {
  ja: {
    lessonLabel: (n) => `レッスン${n}`,
    progress: 'すすみぐあい',
    stepOf: (p, t) => `${t}ステップ中 ${p}`,
    back: 'もどる',
    retry: 'もう一度答える',
    restart: '最初からやり直す',
    chooseOne: 'えらんでね',
    tryAgain: 'ちがうみたい。もう一度えらんでみよう',
    correct: '正解！',
    memoryTitle: 'おぼえておく場所',
    empty: 'まだ空っぽ',
    code: 'コード',
    ranLines: (r, t) => `${t}行中 ${r}行 動いた`,
    justRan: 'いま動いた行',
    settings: '設定',
    calm: '動きをへらす',
    sound: '効果音を鳴らす',
    close: 'とじる',
    learnWithAi: 'AIと学ぶ',
    aiLead:
      'ふだん使っているAIに、このレッスンの内容とお願いをまとめて渡せます。中身を確かめてからコピーしてね。',
    aiAskLegend: 'AIへのお願い',
    aiTextLabel: 'AIにわたす文章',
    copy: 'コピーする',
    copied: 'コピーしました',
    copyFailed: 'コピーできませんでした。文章を選んでコピーしてください',
    openMarkdown: 'Markdownで開く',
    manuscript: '原稿を文章で読む',
    manuscriptLead: '動きや絵を見なくても、同じ内容をここで読めます。',
    home: 'トップへ',
    otherLanguage: { locale: 'en', label: 'English' },
    md: {
      goal: 'このレッスンで学ぶこと',
      known: 'もう知っていること',
      unknown: 'まだ習っていないこと',
      code: 'このレッスンのコード',
      steps: 'すすめかた',
      scene: '画面',
      choices: '選択肢',
      answer: '正解',
      hint: 'ヒント',
      asks: 'AIへのお願い',
      material: '教材',
      notYet: (topics) => `まだ${topics}は習っていません。`,
    },
  },
  en: {
    lessonLabel: (n) => `Lesson ${n}`,
    progress: 'Progress',
    stepOf: (p, t) => `Step ${p} of ${t}`,
    back: 'Back',
    retry: 'Answer again',
    restart: 'Start over',
    chooseOne: 'Pick one',
    tryAgain: 'Not quite. Try another one',
    correct: 'Correct!',
    memoryTitle: 'Where it is remembered',
    empty: 'empty',
    code: 'Code',
    ranLines: (r, t) => `${r} of ${t} lines ran`,
    justRan: 'line that just ran',
    settings: 'Settings',
    calm: 'Reduce motion',
    sound: 'Play sounds',
    close: 'Close',
    learnWithAi: 'Learn with AI',
    aiLead:
      'Hand this lesson and a request to the AI you already use. Read it over before you copy it.',
    aiAskLegend: 'What to ask',
    aiTextLabel: 'Text for the AI',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Could not copy. Select the text and copy it yourself',
    openMarkdown: 'Open as Markdown',
    manuscript: 'Read the lesson as text',
    manuscriptLead: 'The same lesson, readable without the pictures or motion.',
    home: 'Home',
    otherLanguage: { locale: 'ja', label: '日本語' },
    md: {
      goal: 'What this lesson teaches',
      known: 'Already learned',
      unknown: 'Not learned yet',
      code: 'Code in this lesson',
      steps: 'Steps',
      scene: 'On screen',
      choices: 'Choices',
      answer: 'answer',
      hint: 'hint',
      asks: 'Requests for an AI',
      material: 'Lesson',
      notYet: (topics) => `I have not learned ${topics} yet.`,
    },
  },
}
