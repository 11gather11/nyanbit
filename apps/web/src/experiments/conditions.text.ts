import type { ConditionsGuide } from './conditions'

export const conditionsJa: ConditionsGuide = {
  slug: 'conditions',
  locale: 'ja',
  title: 'おなかがすいていたら？',
  summary:
    '「おなかがすいていたら、ごはん。そうでなければ、遊ぶ」。if の2つの場合を両方ためし、どの行が動くかを予想して確かめる5分のレッスン。JavaScript・TypeScript・Python で読める。',
  minutes: 5,
  clear: 'if の2つの場合と、雨の日のコードで、動く行を予想どおりに当てる',
  goal: 'if は、いまの値を見て、2つの道のうち1つだけを動かすこと',
  known: [
    'コードは上から1行ずつ動くこと',
    '変数は名前をつけて値をしまっておく場所であること',
    '同じ入力でも、いまの状態によって結果が変わること',
  ],
  unknown: ['関数の作り方', 'くり返し', '3つ以上に分ける書き方'],
  intro:
    'きなこのおなかの様子を決めてから、どの行が動くかを予想して動かそう。両方の場合を試してね。',
  checksTitle: 'クリアの条件',
  programs: {
    meal: {
      tab: 'ごはんの時間',
      test: 'hungry（おなかがすいている）',
      values: { true: 'すいている', false: 'いっぱい' },
      does: { match: 'ごはんを食べた', otherwise: '毛糸で遊んだ' },
      scene: (value, ran) =>
        ran === undefined
          ? `おなかが${value ? 'すいている' : 'いっぱいの'}猫`
          : ran === 'match'
            ? 'ごはんを食べて満足した猫'
            : '毛糸で遊んでいる猫',
    },
    weather: {
      tab: '雨の日（応用）',
      test: 'raining（雨がふっている）',
      values: { true: 'ふっている', false: 'ふっていない' },
      does: { match: '家でお昼寝した', otherwise: 'お散歩に出かけた' },
      scene: (value, ran) =>
        ran === undefined
          ? value
            ? '窓の外で雨がふっている'
            : '窓の外は晴れている'
          : ran === 'match'
            ? '家で丸くなって寝ている猫'
            : 'お散歩に出かける猫',
    },
  },
  languageLegend: 'コードの言語',
  programLegend: 'ためすコード',
  caseLegend: (test) => `${test} の値`,
  valueLabel: (literal, meaning) => `${literal}（${meaning}）`,
  predictLegend: '動かしたら、3行目と5行目のどちらが動く？',
  predictOption: (line, call) => `${line}行目 ${call}`,
  runButton: 'コードを動かす',
  ranResult: (line, does) => `${line}行目が動いた：${does}`,
  codeTitle: (language) => `${language} のコード`,
  stages: {
    ready: {
      title: 'どの行が動くかな？',
      say: '2行目の if は、変数の値を見て道を選ぶよ。予想してから動かしてみて。',
    },
    unpredicted: {
      title: '動かす前に予想しよう',
      say: '3行目と5行目のどちらが動くか、1つ選んでから動かしてね。',
    },
    miss: {
      title: '予想とちがう行が動いた',
      say: '動いたのは片方の行だけ。もう片方は飛ばされたね。',
    },
    otherCase: {
      title: '予想どおり！ もう1つの場合は？',
      say: 'おなかの様子を変えると、同じコードでも動く行が変わるかな。もう片方の場合も試そう。',
    },
    transfer: {
      title: '2つの場合、どちらも当たった！',
      say: '最後に「雨の日」のコードを開こう。中身はちがっても、同じ形をしているよ。',
    },
    hit: {
      title: '予想どおり！',
      say: '雨の日のコードでも、if が値を見て1つの道だけを選んだね。',
    },
    done: {
      title: 'if で道を選べた！',
      say: 'if は、いまの値が当てはまれば上の道、当てはまらなければ else の道を動かす。どちらか1つだけで、両方は動かない。値を変えて両方を試すのが、確かめるコツだよ。',
    },
  },
  hints: {
    miss: (test, value) =>
      `動かす前、${test} は「${value}」だったね。2行目の if が見ているのは何？ 当てはまるのは、どちらの道？`,
  },
  checks: {
    mealTrue: 'おなかがすいているとき、動く行を当てる',
    mealFalse: 'おなかがいっぱいのとき、動く行を当てる',
    weather: '雨の日のコードで、動く行を当てる',
  },
  project: {
    id: 'project',
    title: '自分のアプリで試す',
    intro:
      'ログインしているときだけ出るボタン、在庫がないと押せない「買う」。アプリの if は、2つの場合の両方を試さないと見落としやすいよ。',
    steps: [
      '練習用のコピーで、条件によって表示が変わる場所を1つ探す。',
      '架空のデータで「当てはまる場合」と「当てはまらない場合」を両方つくり、どちらが出るか予想してから試す。',
      'どちらかが予想とちがったら、その if が何を見ているかを探す。まだ直さない。',
    ],
    label: '自分のアプリをAIと調べる',
    request:
      '私のアプリに、条件によって表示が変わる場所があります。まだコードは直さないでください。まず、どの場合に何が出ると期待していたかを1つ質問してください。そのあと、その条件が当てはまる場合と当てはまらない場合を1つずつ一緒に試し、if が何の値を見ているかを確かめてください。推測と観察を分けてください。個人情報や秘密の鍵は聞かないでください。',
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

export const conditionsEn: ConditionsGuide = {
  slug: 'conditions',
  locale: 'en',
  title: 'If the cat is hungry',
  summary:
    '“If hungry, feed; otherwise, play.” Try both cases of an if, and predict which line runs before you run it. A 5-minute lesson in JavaScript, TypeScript or Python.',
  minutes: 5,
  clear: 'Predict the line that runs in both cases, and in the rainy-day code',
  goal: 'An if looks at a value now and runs only one of two paths',
  known: [
    'Code runs one line at a time, from the top',
    'A variable is a named place that keeps a value',
    'The same input can give a different result, depending on the state',
  ],
  unknown: ['How to write functions', 'Loops', 'Splitting into three or more cases'],
  intro:
    'Decide whether Kinako is hungry, predict which line will run, then run it. Try both cases.',
  checksTitle: 'To clear it',
  programs: {
    meal: {
      tab: 'Mealtime',
      test: 'hungry',
      values: { true: 'hungry', false: 'full' },
      does: { match: 'ate dinner', otherwise: 'played with yarn' },
      scene: (value, ran) =>
        ran === undefined
          ? `A ${value ? 'hungry' : 'full'} cat`
          : ran === 'match'
            ? 'A cat, happy after dinner'
            : 'A cat playing with yarn',
    },
    weather: {
      tab: 'Rainy day (new)',
      test: 'raining',
      values: { true: 'raining', false: 'not raining' },
      does: { match: 'napped indoors', otherwise: 'went for a walk' },
      scene: (value, ran) =>
        ran === undefined
          ? value
            ? 'Rain falling outside the window'
            : 'Sunshine outside the window'
          : ran === 'match'
            ? 'A cat curled up asleep indoors'
            : 'A cat heading out for a walk',
    },
  },
  languageLegend: 'Code language',
  programLegend: 'Code to try',
  caseLegend: (test) => `Value of ${test}`,
  valueLabel: (literal, meaning) => `${literal} (${meaning})`,
  predictLegend: 'When it runs, which line runs: 3 or 5?',
  predictOption: (line, call) => `Line ${line} ${call}`,
  runButton: 'Run the code',
  ranResult: (line, does) => `Line ${line} ran: ${does}`,
  codeTitle: (language) => `${language} code`,
  stages: {
    ready: {
      title: 'Which line will run?',
      say: 'The if on line 2 looks at the variable and picks a path. Predict, then run it.',
    },
    unpredicted: {
      title: 'Predict before you run',
      say: 'Choose line 3 or line 5 first, then run the code.',
    },
    miss: {
      title: 'A different line ran',
      say: 'Only one of the two lines ran. The other one was skipped.',
    },
    otherCase: {
      title: 'Just as you predicted! What about the other case?',
      say: 'Change how hungry the cat is. Does the same code run a different line? Try the other case too.',
    },
    transfer: {
      title: 'Both cases predicted!',
      say: 'Last, open the rainy-day code. It says something else, but it has the same shape.',
    },
    hit: {
      title: 'Just as you predicted!',
      say: 'In the rainy-day code too, the if looked at a value and chose one path.',
    },
    done: {
      title: 'You chose a path with if!',
      say: 'An if runs the first path when the value fits, and the else path when it does not. Only one runs, never both. Changing the value and trying both cases is how you check it.',
    },
  },
  hints: {
    miss: (test, value) =>
      `Before running, ${test} was “${value}”. What does the if on line 2 look at, and which path fits?`,
  },
  checks: {
    mealTrue: 'Predict the line that runs when the cat is hungry',
    mealFalse: 'Predict the line that runs when the cat is full',
    weather: 'Predict the line that runs in the rainy-day code',
  },
  project: {
    id: 'project',
    title: 'Try it in your own app',
    intro:
      'A button that shows only when you are logged in, a “Buy” that greys out when stock runs out. An if in an app is easy to get wrong unless you try both cases.',
    steps: [
      'In a practice copy, find one place whose display depends on a condition.',
      'With made-up data, set up both the case where it fits and the case where it does not. Predict each, then try.',
      'If either surprises you, find what that if looks at. Do not fix anything yet.',
    ],
    label: 'Look into your app with AI',
    request:
      'My app has a place whose display depends on a condition. Please do not change any code yet. First ask me one question about what I expected in each case. Then help me try the case where the condition fits and the case where it does not, one at a time, and check which value the if looks at. Keep guesses apart from what we observed. Do not ask for personal information or secret keys.',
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
