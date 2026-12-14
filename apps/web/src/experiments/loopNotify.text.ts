import type { LoopNotifyGuide } from './loopNotify'

export const loopNotifyJa: LoopNotifyGuide = {
  slug: 'loop-notify',
  locale: 'ja',
  title: '通知を1回にする',
  summary:
    'まねっこの写真アプリで、3枚整理したら通知が3回来た。通知の行をくり返しのあとへ動かし、枚数を変えても1回か確かめる4分のレッスン。JavaScript・TypeScript・Python で読める。',
  minutes: 4,
  clear: '通知を1回にして、別の枚数でも1回か確かめる',
  goal: '全部終わってから1回だけしたいことは、くり返しのあとに置く。直したら、別の回数でも確かめる',
  known: [
    'くり返しの中の行は1周ごとに動くこと',
    'くり返しのあとの行は1回だけ動くこと',
    'for で、回数を決めてくり返しを書けること',
  ],
  unknown: ['配列', 'アプリに本物の通知を送る方法', '関数を自分で作ること'],
  intro: 'AIが書いたコードで、通知は何回来るかな。',
  checksTitle: 'クリアの条件',
  simulation: 'これは教材の中のまねっこアプリ。本物の写真も通知も使わないよ。',
  request: 'AIにたのんだこと：「写真を全部整理したら、終わったと1回だけ知らせて」',
  actions: { tidy: '写真を整理', notify: '通知を送る' },
  scopeLabels: { inside: 'くり返しの中', after: 'くり返しのあと' },
  languageLegend: 'コードの言語',
  moveLegend: 'notifyDone() の行を置く場所',
  photosLegend: '整理する写真の枚数',
  photosOption: (count) => `${count}枚`,
  runButton: 'アプリを動かす',
  bracketLabel: (photos) => `写真の枚数（${photos}回）くり返す`,
  afterLabel: 'くり返しが終わったあと',
  codeTitle: (language) => `${language} のコード`,
  lineLabel: (line, inLoop) => `${line}行目${inLoop ? '（くり返しの範囲）' : ''}`,
  traceTitle: '動いた順番',
  round: (round) => `${round}周目`,
  afterRound: 'くり返しのあと',
  phoneTitle: 'スマホに届いた通知',
  notice: '写真の整理が終わりました',
  untested: 'まだ動かしていない',
  photoLabel: (n, tidied) => `${n}枚目の写真${tidied ? '（整理ずみ）' : ''}`,
  ran: (photos, notices) => `写真${photos}枚で、通知が${notices}回来た`,
  testedTitle: '試した記録',
  tested: (photos, notices) => `${photos}枚 → 通知${notices}回`,
  stages: {
    ready: { title: '通知は何回来る？', say: 'まずは、そのまま動かしてみよう。' },
    changed: {
      title: '動かして確かめよう',
      say: 'コードか枚数を変えたね。動かすと、通知は何回かな。',
    },
    tooMany: {
      title: '通知が何回も来た！',
      say: '全部終わってから1回だけ知らせてほしい。notifyDone() の行をどこに置くといいかな。',
    },
    onePhoto: {
      title: '1枚だと、通知は1回',
      say: '1枚だと、くり返しは1周だけ。枚数を増やしても1回かな？',
    },
    oneNotice: {
      title: '通知が1回になった！',
      say: '写真の枚数を変えても1回のままかな？ ほかの枚数でも動かそう。',
    },
    done: {
      title: '何枚でも、通知は1回',
      say: '全部終わってから1回だけしたいことは、くり返しのあとに置く。直したら、回数を変えてもう一度試すと安心だよ。',
    },
  },
  hints: {
    tooMany: [
      '「動いた順番」で、通知の前にいつも何が起きているか見てみよう。',
      'notifyDone() の行は、色のついた枠の中？ 外？ 枠の中の行は、写真1枚ごとに動くよ。',
    ],
  },
  checks: {
    seen: 'AIのコードで、通知が何回来るか見る',
    fixed: '写真が2枚以上でも、通知を1回にする',
    otherCount: '別の枚数でも、通知が1回か確かめる',
  },
  project: {
    id: 'project',
    title: '自分のアプリで試す',
    intro:
      'メールの一斉送信、ファイルのまとめ変換。「全部終わったら1回」の処理は、くり返しの中に入りやすいよ。',
    steps: [
      '練習用のコピーで、まとめて処理したあとに出るメッセージや通知を1つ探す。',
      '件数を1つ、3つと変えて、メッセージが何回出るか数える。',
      '期待とちがったら、その行がくり返しの中にあるかをAIと確かめる。まだ直させない。',
    ],
    label: 'まとめて処理する場面をAIと確かめる',
    request:
      '私のアプリに、まとめて処理したあとに通知やメッセージを出す場所があります。まだコードは直さないでください。まず、何件のときに何回出てほしいかを私に質問してください。そのあと、件数を1件と3件にして一緒に試し、その行がくり返しの中にあるか、あとにあるかを確かめてください。推測と観察を分けてください。個人情報や秘密の鍵は聞かないでください。',
  },
  asks: [
    {
      id: 'explain',
      label: 'わからないところを聞く',
      request:
        'このレッスンでわからないところがあります。まず私がどこでつまずいているかを1つだけ質問して、そのあと短く説明してください。',
    },
  ],
}

export const loopNotifyEn: LoopNotifyGuide = {
  slug: 'loop-notify',
  locale: 'en',
  title: 'Send one notice, not three',
  summary:
    'In a pretend photo app, tidying three photos sends three notices. Move the notice line after the loop, then check it still sends one for a different number of photos. A 4-minute lesson in JavaScript, TypeScript or Python.',
  minutes: 4,
  clear: 'Make it one notice, and check a different photo count too',
  goal: 'Something that should happen once, when everything is done, goes after the loop. After a fix, try a different count too',
  known: [
    'A line inside a loop runs every round',
    'A line after a loop runs once',
    'A for loop can repeat a set number of times',
  ],
  unknown: ['Arrays', 'Sending real notifications from an app', 'Writing your own functions'],
  intro: 'How many notices does the AI’s code send?',
  checksTitle: 'To clear it',
  simulation: 'This is a pretend app inside the lesson. No real photos or notifications are used.',
  request: 'What you asked the AI: “When every photo is tidied, tell me once that it is done.”',
  actions: { tidy: 'Tidy a photo', notify: 'Send a notice' },
  scopeLabels: { inside: 'Inside the loop', after: 'After the loop' },
  languageLegend: 'Code language',
  moveLegend: 'Where the notifyDone() line goes',
  photosLegend: 'Photos to tidy',
  photosOption: (count) => `${count} ${count === 1 ? 'photo' : 'photos'}`,
  runButton: 'Run the app',
  bracketLabel: (photos) => `Repeat once per photo (${photos})`,
  afterLabel: 'After the loop ends',
  codeTitle: (language) => `${language} code`,
  lineLabel: (line, inLoop) => `Line ${line}${inLoop ? ' (in the loop)' : ''}`,
  traceTitle: 'What ran, in order',
  round: (round) => `Round ${round}`,
  afterRound: 'After the loop',
  phoneTitle: 'Notices on the phone',
  notice: 'Your photos are tidied',
  untested: 'Not run yet',
  photoLabel: (n, tidied) => `Photo ${n}${tidied ? ' (tidied)' : ''}`,
  ran: (photos, notices) =>
    `${photos} ${photos === 1 ? 'photo' : 'photos'}, ${notices} ${notices === 1 ? 'notice' : 'notices'}`,
  testedTitle: 'Runs so far',
  tested: (photos, notices) =>
    `${photos} ${photos === 1 ? 'photo' : 'photos'} → ${notices} ${notices === 1 ? 'notice' : 'notices'}`,
  stages: {
    ready: { title: 'How many notices?', say: 'First, run it as it is.' },
    changed: {
      title: 'Run it to check',
      say: 'You changed the code or the photo count. How many notices now?',
    },
    tooMany: {
      title: 'Notices everywhere!',
      say: 'We want one notice, once everything is done. Where should the notifyDone() line go?',
    },
    onePhoto: {
      title: 'One photo, one notice',
      say: 'With one photo the loop runs only one round. Still one notice with more photos?',
    },
    oneNotice: {
      title: 'One notice!',
      say: 'Is it still one with a different number of photos? Run it with another count.',
    },
    done: {
      title: 'Any number of photos, one notice',
      say: 'Something that should happen once, when everything is done, goes after the loop. After a fix, run it again with a different count to be sure.',
    },
  },
  hints: {
    tooMany: [
      'In “What ran, in order”, look at what always happens just before each notice.',
      'Is the notifyDone() line inside the coloured frame, or outside? Lines inside run once per photo.',
    ],
  },
  checks: {
    seen: 'See how many notices the AI’s code sends',
    fixed: 'Get one notice with two or more photos',
    otherCount: 'Check a different photo count also sends one',
  },
  project: {
    id: 'project',
    title: 'Try it on your own app',
    intro:
      'Bulk emails, converting a batch of files. Work that should happen “once, when all is done” easily ends up inside a loop.',
    steps: [
      'In a practice copy, find a message or notice that appears after a batch of work.',
      'Try it with one item, then three, and count how often the message appears.',
      'If it is not what you expected, check with an AI whether that line is inside a loop. Do not let it fix anything yet.',
    ],
    label: 'Check a batch job with an AI',
    request:
      'My app shows a notice or message after processing a batch. Do not fix the code yet. First ask me how many times I expect it for how many items. Then try it with one item and with three items together, and check whether that line is inside a loop or after it. Keep guesses and observations apart. Do not ask for personal information or secret keys.',
  },
  asks: [
    {
      id: 'explain',
      label: 'Ask about a confusing part',
      request:
        'Something in this lesson confuses me. First ask me one question to find where I am stuck, then explain briefly.',
    },
  ],
}
