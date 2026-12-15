import type { CounterexampleGuide } from './counterexample'

export const counterexampleJa: CounterexampleGuide = {
  slug: 'counterexample',
  locale: 'ja',
  title: 'AIの提案に反例をさがす',
  summary:
    '架空のAIが書いた「名札に入るか」を調べるコードを、いくつもの名前で試す。うまくいかない名前（反例）を見つけ、直して、全部の名前で確かめる5分のレッスン。通信はしない。',
  minutes: 5,
  clear: 'AIのコードが外れる名前を見つけ、直して、全部の名前で確かめる',
  goal: '1つの例で動いても正しいとは限らないこと。きまりの境目を試すと、まちがいが見つかりやすいこと',
  known: [
    'コードは上から1行ずつ動くこと',
    'if は値を見て、2つの道のうち1つを選ぶこと',
    '2つの場合を両方試すと、見落としに気づけること',
  ],
  unknown: ['関数の作り方', 'くり返し', 'テストを自動で動かす道具'],
  intro:
    '名札のきまりを読んで、名前ごとに「入るはず」か「入らないはず」かを決めてから試そう。AIのコードと食いちがう名前をさがしてね。',
  checksTitle: 'クリアの条件',
  fictional: 'これは練習用の架空のAIです。どこにも通信せず、返事は教材の中で決まっています。',
  request: { who: 'あなた', text: '名札に入るか調べる関数を書いて。名前は5文字まで入るよ。' },
  reply: {
    who: '架空のAI',
    text: 'できました！ 下の関数で名札に入るか分かります。',
    tested: '「たま」で試したら、ちゃんと「入る」と出ました。',
  },
  rule: '名札のきまり：名前は5文字まで入る（5文字ちょうども入る）。',
  names: ['たま', 'きなこ', 'マシュマロ', 'ちゃちゃまる'],
  languageLegend: 'コードの言語',
  codeTitle: (language) => `AIが書いた ${language} のコード`,
  operatorLabel: '2行目の比べ方',
  testsTitle: '名前で試す',
  expectLegend: (name) => `「${name}」は名札に入るはず？`,
  fitsLabel: { yes: '入るはず', no: '入らないはず' },
  runButton: (name) => `「${name}」で試す`,
  letters: (n) => `${n}文字`,
  verdict: {
    unrun: 'まだ試していない',
    stale: 'コードを変えたので、もう一度試そう',
    pass: 'きまりに合う',
    fail: 'きまりに合わない',
  },
  revised: '予想を変えたよ。もう一度試そう',
  predictMatch: (same) => (same ? '予想と同じ' : '予想とちがう'),
  said: (fits) => (fits ? 'コードの答え：入る' : 'コードの答え：入らない'),
  sceneFor: (name, fits) =>
    fits === undefined
      ? '名札が「？」の猫'
      : fits
        ? `名札に「${name}」と書かれた猫`
        : '名前が入らず、名札が「？」のままの猫',
  stages: {
    ready: {
      title: 'AIのコード、本当に大丈夫？',
      say: 'AIは「たま」でしか試していないよ。ほかの名前でも試そう。まず、入るはずかどうかを決めてね。',
    },
    unexpected: {
      title: '試す前に、入るはずかを決めよう',
      say: '「入るはず」「入らないはず」のどちらかを選んでから試してね。決めておかないと、食いちがいに気づけないよ。',
    },
    wrongRule: {
      title: 'きまりと予想がずれている',
      say: '名札のきまりと、選んだ予想が合っていないみたい。',
    },
    original: {
      title: 'もとの案と比べよう',
      say: 'まず2行目を「<」に戻して、AIの案がきまりに合わない名前を探そう。',
    },
    passing: {
      title: 'この名前は予想どおり',
      say: 'ほかの名前でも試してみよう。きまりの境目に近い名前は？',
    },
    found: {
      title: '反例を見つけた！',
      say: 'きまりでは入るはずなのに、AIのコードは「入らない」と答えた。こういう名前を「反例」と呼ぶよ。2行目の比べ方を変えて直そう。',
    },
    fixing: {
      title: '直したら、全部の名前でもう一度',
      say: '1つ直すと、ほかが壊れることもある。全部の名前を、もう一度試して確かめよう。',
    },
    done: {
      title: '反例を見つけて、直して、確かめた！',
      say: 'AIのコードは「たま」では正しく見えたけれど、5文字ちょうどで外れていた。きまりの境目を試すと、まちがいが見つかりやすい。直したあとは、全部の名前でもう一度確かめよう。',
    },
  },
  hints: {
    wrongRule:
      '名札のきまりをもう一度読もう。この名前は何文字？ 予想を選び直して、もう一度試してね。',
    fixing:
      '食いちがった名前と、試し直していない名前が残っているよ。2行目の比べ方を見直すか、まだの名前を試そう。',
  },
  checks: {
    found: 'AIのコードが外れる名前（反例）を見つける',
    fixed: '2行目を直して、反例でもう一度試す',
    verified: '直したコードで、全部の名前が予想どおりになる',
  },
  project: {
    id: 'project',
    title: '自分のアプリで試す',
    intro:
      'AIが「動きました」と言っても、試したのは1つの例だけかもしれない。きまりの境目（ちょうど、ゼロ、空っぽ、いちばん長い）で試すと、反例が見つかりやすいよ。',
    steps: [
      'AIが書いた部分を1つ選び、守るべききまりを1文で書く。',
      '境目の例を3つ考える。架空のデータで、それぞれ期待する結果を書いてから試す。',
      '食いちがった例があれば、それをAIに伝える。直したら、全部の例でもう一度試す。',
    ],
    label: 'AIと反例をさがす',
    request:
      'AIが書いたコードを、私が反例で確かめたいです。まだコードは直さないでください。まず、このコードが守るべききまりを1つ質問してください。そのあと、きまりの境目になりそうな例を3つ一緒に考え、それぞれ期待する結果を私に先に書かせてください。推測と観察を分けてください。個人情報や秘密の鍵は聞かないでください。',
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

export const counterexampleEn: CounterexampleGuide = {
  slug: 'counterexample',
  locale: 'en',
  title: 'Find a counterexample',
  summary:
    'A made-up AI wrote code that checks whether a name fits a cat’s tag. Test it with several names, find one it gets wrong (a counterexample), fix it and check every name again. A 5-minute lesson that sends nothing anywhere.',
  minutes: 5,
  clear: 'Find a name the AI’s code gets wrong, fix it, and check every name',
  goal: 'Working for one example does not make code right. Testing the edge of a rule finds mistakes',
  known: [
    'Code runs one line at a time, from the top',
    'An if looks at a value and picks one of two paths',
    'Trying both cases helps you catch what you missed',
  ],
  unknown: ['How to write functions', 'Loops', 'Tools that run tests automatically'],
  intro:
    'Read the tag rule. For each name, decide whether it should fit before you test it. Look for a name where the AI’s code disagrees.',
  checksTitle: 'To clear it',
  fictional:
    'This AI is made up for practice. Nothing is sent anywhere; its replies are part of the lesson.',
  request: {
    who: 'You',
    text: 'Write a function that checks if a name fits the tag. Up to 5 letters fit.',
  },
  reply: {
    who: 'Made-up AI',
    text: 'Done! The function below tells you whether a name fits.',
    tested: 'I tried “Tom” and it said it fits.',
  },
  rule: 'Tag rule: a name of up to 5 letters fits (exactly 5 fits too).',
  names: ['Tom', 'Luna', 'Mochi', 'Biscuit'],
  languageLegend: 'Code language',
  codeTitle: (language) => `${language} code the AI wrote`,
  operatorLabel: 'How line 2 compares',
  testsTitle: 'Test with names',
  expectLegend: (name) => `Should “${name}” fit?`,
  fitsLabel: { yes: 'Should fit', no: 'Should not fit' },
  runButton: (name) => `Test “${name}”`,
  letters: (n) => `${n} letters`,
  verdict: {
    unrun: 'Not tested yet',
    stale: 'The code changed; test it again',
    pass: 'Follows the tag rule',
    fail: 'Breaks the tag rule',
  },
  revised: 'You changed your prediction. Test it again.',
  predictMatch: (same) => (same ? 'Matches your prediction' : 'Differs from your prediction'),
  said: (fits) => (fits ? 'Code says: fits' : 'Code says: does not fit'),
  sceneFor: (name, fits) =>
    fits === undefined
      ? 'A cat whose tag says “?”'
      : fits
        ? `A cat whose tag says “${name}”`
        : 'A cat whose tag still says “?” because the name did not fit',
  stages: {
    ready: {
      title: 'Is the AI’s code really right?',
      say: 'The AI only tried “Tom”. Try other names too. First decide whether each should fit.',
    },
    unexpected: {
      title: 'Decide what you expect first',
      say: 'Choose “Should fit” or “Should not fit” before testing. Without an expectation, you cannot spot a disagreement.',
    },
    wrongRule: {
      title: 'Your expectation and the rule disagree',
      say: 'The expectation you chose does not seem to follow the tag rule.',
    },
    original: {
      title: 'Compare with the original',
      say: 'Switch line 2 back to “<” and find a name where the original suggestion breaks the rule.',
    },
    passing: {
      title: 'This name behaved as expected',
      say: 'Try other names too. Which one sits right at the edge of the rule?',
    },
    found: {
      title: 'You found a counterexample!',
      say: 'By the rule it should fit, but the AI’s code says it does not. A case like this is called a counterexample. Change how line 2 compares to fix it.',
    },
    fixing: {
      title: 'Fixed? Test every name again',
      say: 'Fixing one thing can break another. Test every name again to be sure.',
    },
    done: {
      title: 'Found, fixed and checked!',
      say: 'The AI’s code looked right for “Tom”, but it was wrong for exactly five letters. Testing the edge of a rule finds mistakes. After a fix, check every name again.',
    },
  },
  hints: {
    wrongRule:
      'Read the tag rule again. How many letters does this name have? Choose your expectation again and retest.',
    fixing:
      'Some names disagree or have not been retested yet. Look at how line 2 compares, or test the names left.',
  },
  checks: {
    found: 'Find a name the AI’s code gets wrong (a counterexample)',
    fixed: 'Fix line 2 and test the counterexample again',
    verified: 'Every name behaves as expected with the fixed code',
  },
  project: {
    id: 'project',
    title: 'Try it in your own app',
    intro:
      'When an AI says “it works”, it may have tried a single example. Test the edges of the rule (exactly the limit, zero, empty, the longest) and counterexamples turn up.',
    steps: [
      'Pick one part an AI wrote and write the rule it must follow in one sentence.',
      'Think of three edge cases. With made-up data, write down what you expect for each, then try it.',
      'Tell the AI about any case that disagrees. After a fix, try every case again.',
    ],
    label: 'Look for counterexamples with AI',
    request:
      'I want to check code an AI wrote by looking for counterexamples. Please do not change any code yet. First ask me one question about the rule this code must follow. Then help me think of three examples at the edge of that rule, and have me write down what I expect for each before we try it. Keep guesses apart from what we observed. Do not ask for personal information or secret keys.',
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
