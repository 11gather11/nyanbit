import type { InputOutputGuide } from './inputOutput'

export const inputOutputJa: InputOutputGuide = {
  slug: 'input-output',
  locale: 'ja',
  title: 'ボタンと動きをつなぐ',
  summary:
    'からくり装置のベルとレバーを、鳴く・光る・はねる動きにつなぎ直す。押す前に何が起きるか予想して、入力から出力までを目で追う4分のレッスン。',
  minutes: 4,
  clear: 'ベルで「にゃー」、レバーでランプがつくようにつなぎ、予想どおりに動かす',
  goal: 'ボタン（入力）がどの動きにつながっているかで、出てくる結果（出力）が決まること',
  known: ['ボタンを押すと、決めておいた動きが起きること', '手順は上から順に動くこと'],
  unknown: ['コードの書き方', '変数', '条件分岐（if）'],
  intro:
    'からくり装置の注文カードどおりに動かそう。線をつなぎ直して、押す前に「どこが変わるか」を予想してから押してね。',
  checksTitle: 'クリアの条件',
  inputs: {
    bell: { label: 'ベル', press: 'ベルを押す' },
    lever: { label: 'レバー', press: 'レバーを引く' },
  },
  actions: { meow: '鳴く', light: '光る', jump: 'はねる' },
  outputs: {
    speaker: { label: 'スピーカー', shows: 'スピーカーが「にゃー」と鳴った', idle: '静か' },
    lamp: { label: 'ランプ', shows: 'ランプがついた', idle: '消えている' },
    cat: { label: '猫', shows: '猫がぴょんとはねた', idle: 'すわっている' },
  },
  order: {
    title: '注文カード',
    lines: {
      bell: 'ベルを押したら、スピーカーが「にゃー」',
      lever: 'レバーを引いたら、ランプがつく',
    },
  },
  wireLegend: (input) => `${input}の線をつなぐ先`,
  predictLegend: '押したら、どこが変わる？',
  lastTitle: 'さっき押した結果',
  meow: 'にゃー',
  chainLabel: { input: '入力', action: '動き', output: '出力' },
  pressed: ({ input, action, shows }) => `${input} → ${action} → ${shows}`,
  guessed: (guess, got) => `予想: ${guess} / 結果: ${got}`,
  stages: {
    ready: {
      title: '注文どおりに動かそう',
      say: 'いまの線のまま押すと、注文とちがうことが起きるかも。まず予想してから押してみて。',
    },
    unpredicted: {
      title: '押す前に予想しよう',
      say: '「押したら、どこが変わる？」から1つ選んでから押してね。予想があると、ちがいに気づけるよ。',
    },
    wrongWire: {
      title: '注文とちがう結果が出た',
      say: '押したボタンは合っているのに、出てきた結果が注文とちがうね。',
    },
    wrongGuess: {
      title: '結果は注文どおり。でも予想が外れた',
      say: '装置は注文どおりに動いたよ。次は、線をたどってから予想してみよう。',
    },
    half: {
      title: '1つ、注文どおりに動いた！',
      say: '予想も結果もぴったり。もう1つのボタンも、つなぎ直して確かめよう。',
    },
    done: {
      title: '入力から出力まで、つながった！',
      say: '押したボタンが入力、つないだ動きが処理、目に見える変化が出力。線をたどれば、押す前に結果を言い当てられるね。',
    },
  },
  hints: {
    wire: (input, shows) =>
      `${input}を使ったら「${shows}」。${input}の線がどの動きにつながっているか、注文カードと見くらべよう。`,
    guess: (input) =>
      `${input}の線の先にある動きは、装置のどこに出てくる？ 線を指でたどってから選ぼう。`,
  },
  checks: {
    bell: 'ベルで「にゃー」と鳴らし、予想も当てる',
    lever: 'レバーでランプをつけ、予想も当てる',
  },
  project: {
    id: 'project',
    title: '自分のアプリで試す',
    intro:
      'アプリのボタンも同じ。押した（入力）→何かの処理→画面の変化（出力）。思ったのとちがう変化が出たら、ボタンの線がどこにつながっているかを探そう。',
    steps: [
      '練習用のコピーで、ボタンを1つ選ぶ。押す前に、画面のどこが変わるか予想して書く。',
      '押して、変わった場所を書く。予想とのちがいがあれば、そこに印をつける。',
      'そのボタンがどの処理につながっているかを探す。まだ直さない。',
    ],
    label: '自分のアプリをAIと調べる',
    request:
      '私のアプリで、あるボタンを押したら予想とちがう場所が変わりました。まだコードは直さないでください。まず、私が何を予想していたかを1つ質問してください。そのあと、ボタンからつながっている処理を、入力→処理→出力の順に一緒にたどってください。推測と観察を分けてください。個人情報や秘密の鍵は聞かないでください。',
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

export const inputOutputEn: InputOutputGuide = {
  slug: 'input-output',
  locale: 'en',
  title: 'Wire a button to an action',
  summary:
    'Rewire a gadget’s bell and lever to meow, light up or jump. Predict what changes before each press and follow input to output. A 4-minute lesson.',
  minutes: 4,
  clear: 'Wire the bell to “meow” and the lever to the lamp, and predict both',
  goal: 'What a button (input) is wired to decides the result you see (output)',
  known: [
    'Pressing a button makes a chosen action happen',
    'Steps run from the top, one at a time',
  ],
  unknown: ['How to write code', 'Variables', 'Conditions (if)'],
  intro:
    'Make the gadget do what its order card says. Rewire it, then predict what will change before you press.',
  checksTitle: 'To clear it',
  inputs: {
    bell: { label: 'Bell', press: 'Ring the bell' },
    lever: { label: 'Lever', press: 'Pull the lever' },
  },
  actions: { meow: 'Meow', light: 'Light up', jump: 'Jump' },
  outputs: {
    speaker: { label: 'Speaker', shows: 'the speaker said “meow”', idle: 'quiet' },
    lamp: { label: 'Lamp', shows: 'the lamp lit up', idle: 'off' },
    cat: { label: 'Cat', shows: 'the cat jumped', idle: 'sitting' },
  },
  order: {
    title: 'Order card',
    lines: {
      bell: 'Ring the bell: the speaker says “meow”',
      lever: 'Pull the lever: the lamp lights up',
    },
  },
  wireLegend: (input) => `Wire the ${input.toLowerCase()} to`,
  predictLegend: 'What will change when you press?',
  lastTitle: 'Your last press',
  meow: 'Meow',
  chainLabel: { input: 'Input', action: 'Action', output: 'Output' },
  pressed: ({ input, action, shows }) => `${input} → ${action} → ${shows}`,
  guessed: (guess, got) => `Predicted: ${guess} / Result: ${got}`,
  stages: {
    ready: {
      title: 'Follow the order card',
      say: 'Pressed as it is wired now, the gadget may not do what the card asks. Predict first, then press.',
    },
    unpredicted: {
      title: 'Predict before you press',
      say: 'Pick one answer under “What will change when you press?” first. A prediction helps you notice a difference.',
    },
    wrongWire: {
      title: 'Not what the order asked for',
      say: 'You used the right control, but the result does not match the order card.',
    },
    wrongGuess: {
      title: 'Right result, wrong prediction',
      say: 'The gadget did what the card asked. Next time, follow the wire before you predict.',
    },
    half: {
      title: 'One order done!',
      say: 'Prediction and result both match. Rewire and check the other control too.',
    },
    done: {
      title: 'Input to output, all connected!',
      say: 'The control you use is the input, the action it is wired to is the processing, and the change you see is the output. Follow the wire and you can say the result before you press.',
    },
  },
  hints: {
    wire: (input, shows) =>
      `Using the ${input.toLowerCase()}, ${shows}. Which action is the ${input.toLowerCase()} wired to? Compare it with the order card.`,
    guess: (input) =>
      `Where on the gadget does the ${input.toLowerCase()}’s action show up? Follow the wire before you choose.`,
  },
  checks: {
    bell: 'Make the bell say “meow”, and predict it',
    lever: 'Make the lever light the lamp, and predict it',
  },
  project: {
    id: 'project',
    title: 'Try it in your own app',
    intro:
      'Buttons in apps work the same way: you press (input), something runs (processing), and the screen changes (output). When the wrong thing changes, find what that button is wired to.',
    steps: [
      'In a practice copy, pick one button. Before pressing, write down which part of the screen you expect to change.',
      'Press it and write down what changed. Mark any difference from your prediction.',
      'Find which code that button is wired to. Do not fix anything yet.',
    ],
    label: 'Look into your app with AI',
    request:
      'In my app, pressing a button changed a different part of the screen than I expected. Please do not change any code yet. First ask me one question about what I expected. Then help me follow the button’s code step by step, as input → processing → output. Keep guesses apart from what we observed. Do not ask for personal information or secret keys.',
  },
  asks: [
    {
      id: 'explain',
      label: 'Ask about something unclear',
      request:
        'Something in this lesson is unclear to me. First ask me one question to find where I am stuck, then explain briefly.',
    },
  ],
}
