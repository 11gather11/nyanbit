import type { LineStatus } from './lesson/progress'
import type { AiAsk, Locale } from './lesson/types'
import type { Release } from './releases'

type ReleaseDate = Release['date']
const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

export const helpAskIds = ['hint', 'analogy', 'exercise'] as const
export type HelpAskId = (typeof helpAskIds)[number]

export type UiText = {
  readonly unit: (n: number, title: string) => string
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
  // Beside a variable's value just after a line replaced it.
  readonly valueWas: string
  readonly valueNow: string
  readonly code: string
  readonly ranLines: (ran: number, total: number) => string
  // Read by screen readers before each line of code; never part of copied code.
  readonly lineLabel: (line: number, status: LineStatus) => string
  readonly lineLegend: Readonly<Record<Exclude<LineStatus, 'waiting'>, string>>
  readonly theme: { readonly label: string; readonly day: string; readonly night: string }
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
  readonly mapLink: string
  readonly changelog: {
    readonly title: string
    readonly lead: string
    readonly latest: string
    readonly date: (date: ReleaseDate) => string
    readonly pr: (n: number) => string
    readonly thanks: string
    readonly release: (version: string) => string
    readonly empty: string
  }
  readonly footer: {
    readonly nav: string
    readonly tagline: string
    readonly latest: (version: string) => string
    readonly changelog: string
    readonly source: string
    readonly licenseScope: string
  }
  readonly map: {
    readonly title: string
    readonly lead: (units: number, activities: number) => string
    readonly goal: (goal: string) => string
    readonly project: string
    readonly buildsOn: string
    readonly enables: (what: string) => string
    readonly ways: string
    readonly troubles: { readonly title: string; readonly lead: string }
    readonly skills: { readonly title: string; readonly lead: string }
    readonly count: (cleared: number, total: number) => string
    readonly start: (name: string) => string
    readonly next: (name: string) => string
    readonly revisit: string
    readonly cleared: string
    readonly upNext: string
    readonly minutes: (n: number) => string
    readonly history: {
      readonly title: string
      readonly empty: string
      readonly firstCleared: string
      readonly replay: (name: string) => string
    }
  }
  readonly clear: {
    readonly badge: string
    readonly saved: (name: string) => string
    readonly again: (name: string) => string
    readonly next: (name: string) => string
    readonly map: string
    readonly allDone: string
  }
  readonly ai: {
    readonly open: string
    readonly asks: Readonly<Record<HelpAskId, Omit<AiAsk, 'id'>>>
    readonly situation: string
    readonly locale: string
    readonly localeName: string
    readonly goal: string
    readonly now: string
    readonly observed: string
    readonly codeLanguage: string
    readonly draft: string
    readonly program: string
    readonly output: string
    readonly noOutput: string
    readonly known: string
    readonly noAnswer: string
    readonly share: string
    readonly shareProgram: string
    readonly shareNote: string
    readonly edited: string
    readonly resetText: string
  }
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
    unit: (n, title) => `ステージ${n} ${title}`,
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
    valueWas: 'まえ',
    valueNow: 'いま',
    code: 'コード',
    ranLines: (r, t) => `全${t}行中 ${r}行 動いた`,
    lineLabel: (n, status) =>
      `${n}行目（${{ ran: '動いた', current: 'いま動いた', target: '予想する行', waiting: 'まだ動いていない' }[status]}）`,
    lineLegend: { ran: '動いた行', current: 'いま動いた行', target: '予想する行' },
    theme: { label: '画面の明るさ', day: 'ひる', night: 'よる' },
    settings: '設定',
    calm: '動きをへらす',
    sound: '効果音を鳴らす',
    close: 'とじる',
    learnWithAi: 'AIと学ぶ',
    aiLead:
      'ふだん使っているAIに、いまの様子とお願いをまとめて渡せます。中身を確かめて、書き換えてからコピーしてもいいよ。',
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
    mapLink: 'コース',
    changelog: {
      title: '更新履歴',
      lead: 'Nyanbitで新しくできるようになったことと、手伝ってくれた人たちです。',
      latest: '最新',
      date: ({ year, month, day }) => `${year}年${month}月${day}日`,
      pr: (n) => `プルリクエスト #${n}`,
      thanks: 'ありがとう',
      release: (v) => `v${v} のリリースをGitHubで見る`,
      empty: 'まだリリースはありません。',
    },
    footer: {
      nav: 'サイト情報',
      tagline: '猫と学ぶ無料のWeb教材',
      latest: (v) => `最新版 v${v}`,
      changelog: '更新履歴',
      source: 'ソースコード（GitHub）',
      licenseScope: '（レッスン本文とピクセルアート。コードはMIT）',
    },
    map: {
      title: 'コース',
      lead: (units, activities) =>
        `${units}つのステージに${activities}の課題。上から順に進むと、最後にゲームを作れます。`,
      goal: (g) => `ゴール：${g}`,
      project: 'どんなゲーム？',
      buildsOn: 'ステージで覚えた考え方を使って、最後のゲームは自分で組み立てます。',
      enables: (what) => `ゲームでは：${what}`,
      ways: 'ほかの探し方',
      troubles: {
        title: '困りごとから探す',
        lead: 'AIと作ったアプリで起きていることに近いものを選ぶと、原因を確かめる課題へ行けます。',
      },
      skills: {
        title: 'スキルから探す',
        lead: '知りたい言葉を選ぶと、その考え方を使う課題へ行けます。',
      },
      count: (c, t) => `全${t}課題中 ${c}つクリア`,
      start: (name) => `はじめる：${name}`,
      next: (name) => `つづき：${name}`,
      revisit: '最初の課題をもう一度',
      cleared: 'クリア',
      upNext: 'つぎ',
      minutes: (n) => `約${n}分`,
      history: {
        title: 'クリアの記録',
        empty:
          'まだクリアした課題はありません。クリアすると、はじめてクリアした日がここに残ります。',
        firstCleared: 'はじめてクリアした日',
        replay: (name) => `「${name}」をもう一度`,
      },
    },
    clear: {
      badge: 'クリア！',
      saved: (name) => `「${name}」をコースに記録したよ。`,
      again: (name) => `「${name}」はもうクリアしているよ。もう一度できたね。`,
      next: (name) => `つぎへ：${name}`,
      map: 'コースを見る',
      allDone: '猫と暮らすコースの全課題をクリアしたよ！',
    },
    ai: {
      open: 'AIに聞く',
      asks: {
        hint: {
          label: 'ヒントを少しだけ',
          request:
            'ここまでの結果に合わせて、次に試せることを1つだけ短く教えてください。できていたら、条件を変えて確かめる問いをください。答えや完成したコードは書かないでください。',
        },
        analogy: {
          label: 'たとえ話で説明して',
          request:
            'このレッスンの考え方を、猫やプログラミング以外の身近なたとえで短く説明してください。習っていない言葉は使わないでください。',
        },
        exercise: {
          label: '似た問題を1問出して',
          request:
            'このレッスンと同じ考え方を使う新しい問題を、猫以外の場面で1問だけ出してください。答えは私が返事をするまで書かないでください。',
        },
      },
      situation: 'いまの様子',
      locale: '画面の言語',
      localeName: '日本語',
      goal: '目標',
      now: 'いまいるところ',
      observed: 'さっき起きたこと',
      codeLanguage: 'コードの言語',
      draft: '私が書いた行',
      program: '私が書いたコード',
      output: '動かしたときの出力',
      noOutput: '（何も出力されませんでした）',
      known: '習ったこと',
      noAnswer: '答えは書かないでください。',
      share: '自分で書いた行も文章に入れる',
      shareProgram: '自分で書いたコードと出力も文章に入れる',
      shareNote: 'チェックしたときだけ入ります。この画面からどこかへ送られることはありません。',
      edited: '文章を書き換えました。コピーすると、書き換えたほうが入ります。',
      resetText: '元の文章に戻す',
    },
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
    unit: (n, title) => `Stage ${n}: ${title}`,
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
    valueWas: 'was',
    valueNow: 'now',
    code: 'Code',
    ranLines: (r, t) => `${r} of ${t} lines ran`,
    lineLabel: (n, status) =>
      `Line ${n} (${{ ran: 'ran', current: 'just ran', target: 'to predict', waiting: 'not run yet' }[status]})`,
    lineLegend: { ran: 'ran', current: 'just ran', target: 'to predict' },
    theme: { label: 'Day or night', day: 'Day', night: 'Night' },
    settings: 'Settings',
    calm: 'Reduce motion',
    sound: 'Play sounds',
    close: 'Close',
    learnWithAi: 'Learn with AI',
    aiLead:
      'Hand where you are and a request to the AI you already use. Read it over, edit it if you like, then copy it.',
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
    mapLink: 'Course',
    changelog: {
      title: 'What’s new',
      lead: 'What you can now do in Nyanbit, and the people who helped.',
      latest: 'Latest',
      date: ({ year, month, day }) => `${months[month - 1]} ${day}, ${year}`,
      pr: (n) => `Pull request #${n}`,
      thanks: 'Thank you',
      release: (v) => `See the v${v} release on GitHub`,
      empty: 'No releases yet.',
    },
    footer: {
      nav: 'About this site',
      tagline: 'Free lessons for learning to code with a cat',
      latest: (v) => `Latest v${v}`,
      changelog: 'What’s new',
      source: 'Source code (GitHub)',
      licenseScope: '(lessons and pixel art; code is MIT)',
    },
    map: {
      title: 'Course',
      lead: (units, activities) =>
        `${units} stages, ${activities} activities. Go from the top and you can build the game at the end.`,
      goal: (g) => `Goal: ${g}`,
      project: 'What game?',
      buildsOn: 'You build the final game yourself, using the ideas from each stage.',
      enables: (what) => `In your game: ${what}`,
      ways: 'Other ways in',
      troubles: {
        title: 'Find by problem',
        lead: 'Pick what is happening in an app you made with AI to reach the lessons that show the cause.',
      },
      skills: {
        title: 'Find by skill',
        lead: 'Pick a term to reach the lessons that use it.',
      },
      count: (c, t) => `${c} of ${t} activities completed`,
      start: (name) => `Start: ${name}`,
      next: (name) => `Continue: ${name}`,
      revisit: 'Replay the first activity',
      cleared: 'Cleared',
      upNext: 'Next',
      minutes: (n) => `about ${n} min`,
      history: {
        title: 'Your clears',
        empty:
          'Nothing cleared yet. When you clear an activity, the day you first cleared it appears here.',
        firstCleared: 'First cleared',
        replay: (name) => `Replay “${name}”`,
      },
    },
    clear: {
      badge: 'Cleared!',
      saved: (name) => `“${name}” is now marked in your course.`,
      again: (name) => `You had already cleared “${name}”, and you did it again.`,
      next: (name) => `Next: ${name}`,
      map: 'See the course',
      allDone: 'You completed every activity in the cat course!',
    },
    ai: {
      open: 'Ask AI',
      asks: {
        hint: {
          label: 'Just a small hint',
          request:
            'Based on my results, give me one short hint. If it already works, ask me to change one condition and test again. Leave out the answer and finished code.',
        },
        analogy: {
          label: 'Explain it with an analogy',
          request:
            'Explain the idea of this lesson briefly with an everyday analogy that is not about cats or programming. Do not use words I have not learned yet.',
        },
        exercise: {
          label: 'Give me one similar question',
          request:
            'Give me one new question that uses the same idea as this lesson, set somewhere other than with cats. Do not write the answer until I reply.',
        },
      },
      situation: 'Where I am',
      locale: 'Page language',
      localeName: 'English',
      goal: 'Goal',
      now: 'Current step',
      observed: 'What just happened',
      codeLanguage: 'Code language',
      draft: 'The line I wrote',
      program: 'The code I wrote',
      output: 'What it printed when I ran it',
      noOutput: '(Nothing was printed.)',
      known: 'Already learned',
      noAnswer: 'Please do not write the answer.',
      share: 'Include the line I wrote',
      shareProgram: 'Include the code I wrote and its output',
      shareNote: 'It is added only while this is checked. Nothing is sent anywhere from this page.',
      edited: 'You edited the text. Copy will use your version.',
      resetText: 'Restore the original text',
    },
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
