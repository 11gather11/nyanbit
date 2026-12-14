import type { LoopScopeGuide } from './loopScope'

export const loopScopeJa: LoopScopeGuide = {
  slug: 'loop-scope',
  locale: 'ja',
  title: 'ごろごろは何回？',
  summary:
    'くり返しの中に置いた行と、そのあとに置いた行。動く回数を予想してから動かし、2つを並べて見比べる4分のレッスン。JavaScript・TypeScript・Python で読める。',
  minutes: 4,
  clear: 'ごろごろを中とあとに置いて、それぞれの回数を当てる',
  goal: 'くり返しの中の行は1周ごとに動き、くり返しのあとの行は全部の周が終わってから1回だけ動く',
  known: [
    '同じ動きを、回数を決めてまとめてたのむことを「くり返し」ということ',
    'コードは上から1行ずつ動くこと',
  ],
  unknown: ['くり返しを自分で書くこと', '関数', '配列'],
  intro: '「3回なでたら、1回ごろごろ」のつもりで書いたコードだよ。',
  checksTitle: 'クリアの条件',
  actions: { pet: 'なでる', purr: 'ごろごろ' },
  scopeLabels: { inside: 'くり返しの中', after: 'くり返しのあと' },
  languageLegend: 'コードの言語',
  moveLegend: 'purr() の行を置く場所',
  guessLegend: '動かしたら、ごろごろは何回？',
  guessOption: (count) => `${count}回`,
  runButton: 'コードを動かす',
  bracketLabel: (times) => `${times}回くり返す`,
  afterLabel: 'くり返しが終わったあと',
  codeTitle: (language) => `${language} のコード`,
  lineLabel: (line, inLoop) => `${line}行目${inLoop ? '（くり返しの範囲）' : ''}`,
  traceTitle: '動いた順番',
  round: (round) => `${round}周目`,
  afterRound: 'くり返しのあと',
  compareTitle: '置き場所で比べる',
  compareEmpty: 'まだ動かしていない',
  ran: (purrs, guess) => `ごろごろは${purrs}回（予想は${guess}回）`,
  scene: (purrs) =>
    purrs === undefined
      ? 'なでられるのを待っている猫'
      : `3回なでられて、${purrs}回ごろごろ言った猫`,
  stages: {
    ready: {
      title: 'ごろごろは何回？',
      say: '色のついた枠が、くり返す範囲だよ。予想してから動かそう。',
    },
    unpredicted: { title: '動かす前に予想しよう', say: 'ごろごろが何回になるか、1つ選んでね。' },
    moved: {
      title: '置き場所を変えたら？',
      say: 'purr() の行が動いたね。今度は何回になるか予想しよう。',
    },
    miss: { title: '予想とちがった', say: '「動いた順番」を、1周ずつ見てみよう。' },
    insideHit: {
      title: '予想どおり！',
      say: 'でも、ごろごろは1回にしたい。purr() を「くり返しのあと」へ動かそう。',
    },
    afterHit: {
      title: '予想どおり！',
      say: '「くり返しの中」のときも当てたら、両方を見比べられるよ。',
    },
    done: {
      title: '中は毎回、あとは1回',
      say: 'くり返しの中の行は、1周ごとに動く。くり返しのあとの行は、全部の周が終わってから1回だけ動く。置く場所で回数が決まるよ。',
    },
  },
  hints: {
    miss: [
      'purr() の行は、色のついた枠の中にある？ 外にある？',
      '「動いた順番」で、1周目・2周目・3周目のそれぞれに、ごろごろがあるか数えてみよう。',
    ],
  },
  checks: {
    inside: 'ごろごろが「くり返しの中」のとき、回数を当てる',
    after: 'ごろごろが「くり返しのあと」のとき、回数を当てる',
  },
  project: {
    id: 'project',
    title: '自分のアプリで試す',
    intro:
      '同じメッセージが何度も出る、保存が何回も走る。そんなときは、その行がくり返しの中にあるかを見てみよう。',
    steps: [
      '練習用のコピーで、同じ表示が何度も出る場所を1つ探す。',
      'その近くの for を探し、くり返す範囲（{ } や字下げ）を指でなぞる。',
      '気になる行が中にあるか、あとにあるかを書き出す。まだ直さない。',
    ],
    label: '自分のコードをAIと読む',
    request:
      '私のアプリで、同じ表示が何度も出る場所があります。まだコードは直さないでください。まず、何回出てほしかったかを私に質問してください。そのあと、その行がくり返しの中にあるか、あとにあるかを、私が自分で見つけられるように質問を1つずつしてください。推測と観察を分けてください。個人情報や秘密の鍵は聞かないでください。',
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

export const loopScopeEn: LoopScopeGuide = {
  slug: 'loop-scope',
  locale: 'en',
  title: 'How many purrs?',
  summary:
    'A line inside a loop and a line after it. Predict how often each runs, run it, and compare the two side by side. A 4-minute lesson in JavaScript, TypeScript or Python.',
  minutes: 4,
  clear: 'Put the purr inside and after the loop, and predict both counts',
  goal: 'A line inside a loop runs every round; a line after it runs once, when every round is done',
  known: [
    'Asking for the same action a set number of times is called a loop',
    'Code runs one line at a time, from the top',
  ],
  unknown: ['Writing a loop yourself', 'Functions', 'Arrays'],
  intro: 'This code was meant to say “three pets, then one purr”.',
  checksTitle: 'To clear it',
  actions: { pet: 'pet', purr: 'purr' },
  scopeLabels: { inside: 'Inside the loop', after: 'After the loop' },
  languageLegend: 'Code language',
  moveLegend: 'Where the purr() line goes',
  guessLegend: 'When it runs, how many purrs?',
  guessOption: (count) => `${count} ${count === 1 ? 'time' : 'times'}`,
  runButton: 'Run the code',
  bracketLabel: (times) => `Repeat ${times} times`,
  afterLabel: 'After the loop ends',
  codeTitle: (language) => `${language} code`,
  lineLabel: (line, inLoop) => `Line ${line}${inLoop ? ' (in the loop)' : ''}`,
  traceTitle: 'What ran, in order',
  round: (round) => `Round ${round}`,
  afterRound: 'After the loop',
  compareTitle: 'Compare the two places',
  compareEmpty: 'Not run yet',
  ran: (purrs, guess) => `${purrs} ${purrs === 1 ? 'purr' : 'purrs'} (you predicted ${guess})`,
  scene: (purrs) =>
    purrs === undefined
      ? 'A cat waiting to be petted'
      : `A cat petted three times that purred ${purrs} ${purrs === 1 ? 'time' : 'times'}`,
  stages: {
    ready: {
      title: 'How many purrs?',
      say: 'The coloured frame is what repeats. Predict, then run.',
    },
    unpredicted: { title: 'Predict before you run', say: 'Pick how many purrs you expect.' },
    moved: {
      title: 'Moved it. Now what?',
      say: 'The purr() line moved. Predict how many purrs this time.',
    },
    miss: {
      title: 'Not what you predicted',
      say: 'Read “What ran, in order” one round at a time.',
    },
    insideHit: {
      title: 'Just as you predicted!',
      say: 'But we wanted one purr. Move purr() to “After the loop”.',
    },
    afterHit: {
      title: 'Just as you predicted!',
      say: 'Predict the “Inside the loop” case too, and compare both.',
    },
    done: {
      title: 'Inside: every round. After: once',
      say: 'A line inside the loop runs once per round. A line after the loop runs once, when every round is done. Where a line sits decides how often it runs.',
    },
  },
  hints: {
    miss: [
      'Is the purr() line inside the coloured frame, or outside it?',
      'In “What ran, in order”, check rounds 1, 2 and 3: is there a purr in each?',
    ],
  },
  checks: {
    inside: 'Predict the purrs with purr() inside the loop',
    after: 'Predict the purrs with purr() after the loop',
  },
  project: {
    id: 'project',
    title: 'Try it on your own app',
    intro:
      'The same message shows up again and again, or a save runs many times. Check whether that line is inside a loop.',
    steps: [
      'In a practice copy, find one place where the same thing shows up many times.',
      'Find the nearby for, and trace with your finger what it repeats ({ } or indentation).',
      'Write down whether the line is inside or after it. Do not fix it yet.',
    ],
    label: 'Read my code with an AI',
    request:
      'In my app, the same thing shows up many times. Do not fix the code yet. First ask me how many times I expected it. Then ask me one question at a time so I can find out myself whether the line is inside a loop or after it. Keep guesses and observations apart. Do not ask for personal information or secret keys.',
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
