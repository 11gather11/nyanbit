import type { LoopCountGuide } from './loopCount'

export const loopCountJa: LoopCountGuide = {
  slug: 'loop-count',
  locale: 'ja',
  title: '回数を決めてなでる',
  summary:
    '猫を3回なでてから、100回ならどうなるかを想像し、回数を決めてまとめてたのむ3分の体験。コードはまだ出てこない。',
  minutes: 3,
  clear: '回数を2通りに変えて、まとめてたのむ',
  goal: '同じ動きは、回数を決めて「まとめてたのむ」ことができる',
  known: ['コードは上から1行ずつ動くこと', 'if は、いまの値を見て道を1つ選ぶこと'],
  unknown: ['くり返しのコードの書き方', 'くり返しの中と、そのあとのちがい', '関数'],
  intro: 'きなこは3回なでると、ごろごろ言うよ。',
  checksTitle: 'クリアの条件',
  petButton: 'なでる',
  imagineButton: '100回なでるなら？',
  toAskButton: 'まとめてたのんでみる',
  countLegend: '何回なでてもらう？',
  countOption: (count) => `${count}回`,
  runButton: (count) => `「${count}回なでて」とたのむ`,
  petsLabel: 'なでた回数',
  purrLabel: 'ごろごろ',
  tally: (done, goal) => `${done} / ${goal}回`,
  scene: (pets, purred) =>
    pets === 0
      ? 'なでられるのを待っている猫'
      : purred
        ? `${pets}回なでられて、ごろごろ言っている猫`
        : `${pets}回なでられた猫`,
  imagineTally: (done, total) => `${total}回のうち${done}回。あと${total - done}回`,
  result: (pets, purrs) => `${pets}回なでて、そのあと${purrs}回ごろごろ`,
  stages: {
    ready: { title: '3回なでてみよう', say: '「なでる」を押すたびに、1回なでるよ。' },
    petting: { title: 'その調子！', say: '3回になるまで、もう少し。' },
    byHandDone: {
      title: 'ごろごろ！',
      say: '3回なでたら、ごろごろ言ったね。では、100回なでたいときは？',
    },
    imagine: {
      title: '100回なら、100回押す？',
      say: '同じボタンを、あと97回。「100回なでて」と1回でたのめたら楽だよね。',
    },
    ask: { title: '回数を決めて、たのもう', say: '回数を選んで、たのむボタンを1回だけ押そう。' },
    ranOnce: {
      title: '1回押しただけで、全部なでた！',
      say: '回数を変えて、もう一度たのんでみよう。',
    },
    sameCount: { title: 'さっきと同じ回数だね', say: '回数を変えると、どうなるかな。' },
    done: {
      title: 'これが「くり返し」',
      say: '同じ動きを、回数を決めてまとめてたのむことを「くり返し（ループ）」というよ。回数を変えるだけで、何回でもたのめる。',
    },
  },
  hints: { sameCount: '「何回なでてもらう？」で、さっきとちがう回数を選んでから押してみよう。' },
  checks: {
    byHand: '手で3回なでる',
    asked: '回数を決めて、まとめてたのむ',
    changed: '回数を変えて、もう一度たのむ',
  },
  project: {
    id: 'project',
    title: '自分のアプリで探す',
    intro:
      'メールを1通ずつ送る、写真を1枚ずつ小さくする。「全部に同じことをする」場面は、くり返しかもしれないよ。',
    steps: [
      'ふだん使うアプリで、同じ動きを何回もしている場面を1つ探す。',
      '「何を」「何回」しているのかを、言葉で書いてみる。',
      '回数が0回や1回のときはどうなりそうか、予想だけしておく。',
    ],
    label: 'くり返しの場面をAIと探す',
    request:
      'ふだん使っているアプリの中で、同じ動きを何回もくり返している場面を一緒に探したいです。まだコードの話はしないでください。まず、私がよく使うアプリを1つ質問してください。そのあと「何を」「何回」くり返していそうかを、私に考えさせる質問を1つずつしてください。個人情報や秘密の鍵は聞かないでください。',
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

export const loopCountEn: LoopCountGuide = {
  slug: 'loop-count',
  locale: 'en',
  title: 'Pet a set number of times',
  summary:
    'Pet the cat three times, imagine doing it a hundred times, then ask for a number of pets all at once. A 3-minute activity with no code yet.',
  minutes: 3,
  clear: 'Ask for pets all at once, with two different counts',
  goal: 'The same action can be asked for all at once, with a count',
  known: [
    'Code runs one line at a time, from the top',
    'An if looks at a value now and picks one path',
  ],
  unknown: [
    'How to write a loop in code',
    'The difference between inside a loop and after it',
    'Functions',
  ],
  intro: 'Kinako purrs after being petted three times.',
  checksTitle: 'To clear it',
  petButton: 'Pet',
  imagineButton: 'What about 100 pets?',
  toAskButton: 'Ask all at once',
  countLegend: 'How many pets?',
  countOption: (count) => `${count} times`,
  runButton: (count) => `Ask: “pet ${count} times”`,
  petsLabel: 'Pets',
  purrLabel: 'Purrs',
  tally: (done, goal) => `${done} / ${goal}`,
  scene: (pets, purred) =>
    pets === 0
      ? 'A cat waiting to be petted'
      : purred
        ? `A cat petted ${pets} ${pets === 1 ? 'time' : 'times'}, purring`
        : `A cat petted ${pets} ${pets === 1 ? 'time' : 'times'}`,
  imagineTally: (done, total) => `${done} of ${total}. ${total - done} to go`,
  result: (pets, purrs) =>
    `Petted ${pets} ${pets === 1 ? 'time' : 'times'}, then purred ${purrs} ${purrs === 1 ? 'time' : 'times'}`,
  stages: {
    ready: { title: 'Pet the cat three times', say: 'Each press of “Pet” is one pet.' },
    petting: { title: 'Keep going!', say: 'A little more, up to three.' },
    byHandDone: {
      title: 'Purr!',
      say: 'Three pets, and the cat purred. What if you wanted a hundred?',
    },
    imagine: {
      title: 'A hundred presses?',
      say: 'The same button, 97 more times. It would be easier to ask “pet 100 times” once.',
    },
    ask: { title: 'Pick a count and ask', say: 'Choose a count, then press the ask button once.' },
    ranOnce: {
      title: 'One press did every pet!',
      say: 'Change the count and ask again.',
    },
    sameCount: { title: 'Same count as before', say: 'What happens with a different count?' },
    done: {
      title: 'That is a “loop”',
      say: 'Asking for the same action a set number of times, all at once, is called a loop. Change only the count to ask for as many as you like.',
    },
  },
  hints: { sameCount: 'Under “How many pets?”, pick a different count before you ask.' },
  checks: {
    byHand: 'Pet the cat three times by hand',
    asked: 'Pick a count and ask all at once',
    changed: 'Change the count and ask again',
  },
  project: {
    id: 'project',
    title: 'Look for it in your own apps',
    intro:
      'Sending emails one by one, shrinking photos one by one. When an app does the same thing to everything, it may be a loop.',
    steps: [
      'Find one place in an app you use where the same action happens many times.',
      'Write in words what is repeated, and how many times.',
      'Guess what would happen with zero items, or with one.',
    ],
    label: 'Find loops with an AI',
    request:
      'I want to find a place in an app I use where the same action repeats many times. Do not talk about code yet. First ask me one app I use often. Then ask me one question at a time that makes me think about what repeats and how many times. Do not ask for personal information or secret keys.',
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
