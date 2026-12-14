import type { StateGuide } from './stateLab'

export const stateJa: StateGuide = {
  slug: 'state',
  locale: 'ja',
  title: '同じボタン、ちがう結果',
  summary:
    'ランプのスイッチとおやつのびん。同じボタンを押しても、いまの状態によって結果が変わることを、予想してから押して確かめる4分のレッスン。',
  minutes: 4,
  clear: 'ランプの2つの状態と、空のびんで、押した結果を予想どおりに当てる',
  goal: '同じ入力でも、装置がいま覚えている状態によって結果が変わること',
  known: ['ボタン（入力）がどの動きにつながっているかで、出力が決まること'],
  unknown: ['コードの書き方', '変数', '条件分岐（if）'],
  intro: 'ボタンは1つだけ。押す前に「いまの状態」を見て、押したら何が起きるかを予想しよう。',
  checksTitle: 'クリアの条件',
  lamp: {
    title: 'ランプ',
    button: 'スイッチを押す',
    now: (on) => (on ? 'ついている' : '消えている'),
    results: { on: 'つく', off: '消える' },
  },
  jar: {
    title: 'おやつのびん',
    button: 'おやつボタンを押す',
    refill: 'びんをいっぱいにする',
    now: (left) => (left === 0 ? 'からっぽ' : `おやつが${left}こ`),
    results: { snack: 'おやつが1こ出る', empty: '何も出ない' },
  },
  predictLegend: '押したらどうなる？',
  nowLabel: 'いまの状態',
  history: { title: '押した記録', empty: 'まだ押していない' },
  pressed: (before, result, guess) => `押す前: ${before} → 結果: ${result}（予想: ${guess}）`,
  stages: {
    ready: {
      title: 'いまの状態を見てから押そう',
      say: 'ランプのスイッチは、押すたびに同じことが起きるかな？ 予想してから押してみて。',
    },
    unpredicted: {
      title: '押す前に予想しよう',
      say: '「押したらどうなる？」から1つ選んでから押してね。',
    },
    lampMiss: {
      title: '予想とちがった',
      say: '同じスイッチなのに、さっきとちがう結果になったかも。押す前の状態がカギだよ。',
    },
    lampHit: {
      title: '予想どおり！',
      say: 'もう一度押したら、同じ結果になる？ 押す前の状態をよく見て予想しよう。',
    },
    jarMiss: {
      title: 'おやつのびんは予想とちがった',
      say: '同じおやつボタンでも、いつも同じとはかぎらないね。',
    },
    jarHit: {
      title: 'びんも予想どおり',
      say: 'びんが空になるまで押してみよう。最後の1回は何が起きる？',
    },
    done: {
      title: '同じボタン、ちがう結果！',
      say: 'ボタンは同じでも、ランプが覚えている「ついている・消えている」や、びんに残った数で結果が変わった。これが「状態」。押す前に状態を見れば、結果を言い当てられるね。',
    },
  },
  hints: {
    lamp: (before) =>
      `押す前のランプは「${before}」だったね。スイッチを押すと、その状態から何が変わる？`,
    jar: (before) => `押す前のびんは「${before}」だったよ。出せるおやつは残っていた？`,
  },
  checks: {
    fromOff: '消えているランプで、押した結果を当てる',
    fromOn: 'ついているランプで、押した結果を当てる',
    empty: '空のびんで、押した結果を当てる',
  },
  project: {
    id: 'project',
    title: '自分のアプリで試す',
    intro:
      '「いいね」を押したら外れた、再生ボタンを押したら止まった。アプリにも、同じボタンで結果が変わる場所があるよ。結果を決めているのは、押す前の状態だね。',
    steps: [
      '練習用のコピーで、押すたびに結果が変わるボタンを1つ探す。',
      '押す前の状態（数、色、オン・オフ）を書いてから、結果を予想して押す。',
      'その状態がどこに覚えられているかを探す。まだ直さない。',
    ],
    label: '自分のアプリをAIと調べる',
    request:
      '私のアプリに、同じボタンでも押すたびに結果が変わる場所があります。まだコードは直さないでください。まず、押す前にどんな状態だったかを1つ質問してください。そのあと、その状態がどこに覚えられ、ボタンがそれをどう読んでいるかを、一緒に1つずつ確かめてください。推測と観察を分けてください。個人情報や秘密の鍵は聞かないでください。',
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

export const stateEn: StateGuide = {
  slug: 'state',
  locale: 'en',
  title: 'Same button, different result',
  summary:
    'A lamp switch and a snack jar. Predict, then press, to see that the same button can do different things depending on the current state. A 4-minute lesson.',
  minutes: 4,
  clear: 'Predict a press from both lamp states and from an empty jar',
  goal: 'The same input can give a different result, depending on the state a gadget holds now',
  known: ['What a button (input) is wired to decides the output'],
  unknown: ['How to write code', 'Variables', 'Conditions (if)'],
  intro:
    'Each gadget has one button. Look at its current state, predict what the press will do, then press.',
  checksTitle: 'To clear it',
  lamp: {
    title: 'Lamp',
    button: 'Press the switch',
    now: (on) => (on ? 'on' : 'off'),
    results: { on: 'turns on', off: 'turns off' },
  },
  jar: {
    title: 'Snack jar',
    button: 'Press the snack button',
    refill: 'Fill the jar',
    now: (left) => (left === 0 ? 'empty' : `${left} ${left === 1 ? 'snack' : 'snacks'}`),
    results: { snack: 'one snack comes out', empty: 'nothing comes out' },
  },
  predictLegend: 'What will the press do?',
  nowLabel: 'Current state',
  history: { title: 'Presses so far', empty: 'Nothing pressed yet' },
  pressed: (before, result, guess) => `Before: ${before} → Result: ${result} (predicted: ${guess})`,
  stages: {
    ready: {
      title: 'Look at the state, then press',
      say: 'Does the lamp switch do the same thing every time? Predict, then press.',
    },
    unpredicted: {
      title: 'Predict before you press',
      say: 'Pick one answer under “What will the press do?” first.',
    },
    lampMiss: {
      title: 'Not what you predicted',
      say: 'The same switch may have done something different from last time. The state before the press is the key.',
    },
    lampHit: {
      title: 'Just as you predicted!',
      say: 'If you press again, will the result be the same? Look at the state before you predict.',
    },
    jarMiss: {
      title: 'The jar surprised you',
      say: 'The same snack button does not always do the same thing.',
    },
    jarHit: {
      title: 'The jar did what you predicted',
      say: 'Keep pressing until the jar is empty. What happens on the last press?',
    },
    done: {
      title: 'Same button, different result!',
      say: 'The button stayed the same. What changed the result was what the gadget held: the lamp being on or off, the snacks left in the jar. That is “state”. Look at it before you press, and you can say the result in advance.',
    },
  },
  hints: {
    lamp: (before) =>
      `Before the press, the lamp was ${before}. What does the switch change from there?`,
    jar: (before) => `Before the press, the jar held: ${before}. Was there a snack left to give?`,
  },
  checks: {
    fromOff: 'Predict a press while the lamp is off',
    fromOn: 'Predict a press while the lamp is on',
    empty: 'Predict a press while the jar is empty',
  },
  project: {
    id: 'project',
    title: 'Try it in your own app',
    intro:
      'Pressing “like” again takes the like away; the play button pauses music that is playing. Apps have buttons whose result depends on the state before the press.',
    steps: [
      'In a practice copy, find one button that does something different from press to press.',
      'Write down the state before pressing (a number, a colour, on or off), predict, then press.',
      'Find where that state is kept. Do not fix anything yet.',
    ],
    label: 'Look into your app with AI',
    request:
      'My app has a button that does something different from press to press. Please do not change any code yet. First ask me one question about the state before I pressed it. Then help me check, one step at a time, where that state is kept and how the button reads it. Keep guesses apart from what we observed. Do not ask for personal information or secret keys.',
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
