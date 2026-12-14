import type { SaveGuide } from './save'

export const saveJa: SaveGuide = {
  slug: 'save',
  locale: 'ja',
  title: '開き直しても残る？',
  summary:
    'まねっこのメモアプリで、お気に入りのおもちゃを変えてから開き直す。保存しないと消え、保存すると残ることを、予想してから確かめる4分のレッスン。',
  minutes: 4,
  clear: '保存しないで開き直すと消え、保存すると残ることを、予想どおりに確かめる',
  goal: '画面に出ているだけの変更は、保存しないと開き直したときに消えること',
  known: ['同じボタンでも、いまの状態によって結果が変わること'],
  unknown: ['コードの書き方', '変数', 'データベース'],
  intro:
    'これは練習用のまねっこアプリ。お気に入りのおもちゃを変えて、開き直す前に何が出るかを予想しよう。',
  checksTitle: 'クリアの条件',
  simulation:
    'シミュレーション：この画面は練習用のまねっこです。「保存」してもブラウザーには何も残りません。',
  appTitle: 'ねこメモ',
  toys: { ball: 'ボール', yarn: '毛糸', wand: 'ねこじゃらし' },
  favorite: 'お気に入りのおもちゃ',
  pickLegend: 'おもちゃを変える',
  saveButton: '保存する',
  saved: '保存ずみ',
  unsaved: 'まだ保存していない変更があります',
  storage: { title: '保存した中身', holds: (toy) => `お気に入り: ${toy}` },
  predictLegend: '開き直したら、どのおもちゃが出る？',
  reopenButton: 'アプリを閉じて開き直す',
  reopened: (shown, guess) => `開き直したら「${shown}」（予想: ${guess}）`,
  scene: (toy) => `${toy}で遊んでいる猫`,
  stages: {
    ready: {
      title: '変えたら、残るかな？',
      say: 'おもちゃを変えて、保存しないまま開き直してみよう。開く前に予想を選んでね。',
    },
    unpredicted: {
      title: '開き直す前に予想しよう',
      say: '「開き直したら、どのおもちゃが出る？」から1つ選んでから開き直してね。',
    },
    unchanged: {
      title: '何も変わらずに開いた',
      say: '開き直す前に、何も新しく保存していなかったね。',
    },
    lostMiss: {
      title: 'あれ？ 変えたおもちゃが消えた',
      say: '画面で変えただけで、保存はしていなかった。開き直したアプリは、保存した中身から読み直すんだ。',
    },
    lostHit: {
      title: '予想どおり、消えた',
      say: '保存していない変更は、閉じたときに消える。では、保存してから開き直したら？',
    },
    keptMiss: {
      title: '予想とちがって、残っていた',
      say: '保存した中身は、閉じても消えずに残るよ。',
    },
    keptHit: {
      title: '予想どおり、残っていた',
      say: '保存すると、開き直しても残る。保存しないとどうなるかも確かめよう。',
    },
    done: {
      title: '保存したものだけが残る！',
      say: '画面に出ている変更は、開いている間だけのもの。保存した中身は、閉じても残り、次に開くときに読み直される。アプリの「保存」は、この2つを同じにする操作だよ。',
    },
  },
  hints: {
    lost: '開き直す直前、「保存した中身」には何が書いてあった？ 次は、そこを見てから予想しよう。',
    kept: '保存したあと、「保存した中身」は何に変わった？ そこを見てから予想しよう。',
    unchanged: 'おもちゃを変えてから開き直すと、ちがいが見えるよ。',
  },
  checks: {
    lost: '保存しないで開き直し、消えることを予想どおりに確かめる',
    kept: '保存してから開き直し、残ることを予想どおりに確かめる',
  },
  project: {
    id: 'project',
    title: '自分のアプリで試す',
    intro:
      '書きかけのメモや設定が、開き直したら消えていた？ 画面に出ていただけで、保存されていなかったのかもしれないよ。',
    steps: [
      '練習用のコピーで、架空の内容を1つ変える。保存せずに開き直したら残るか、予想してから試す。',
      '次は保存してから開き直す。どちらで残ったかを書く。',
      'どの操作で保存されているかを探す。まだ直さない。',
    ],
    label: '自分のアプリをAIと調べる',
    request:
      '私のアプリで、変えた内容が開き直すと消えることがあります。まだコードは直さないでください。まず、どの操作のあとに開き直したかを1つ質問してください。そのあと、画面に出ている値と、保存されて次に読み直される値がどこにあるかを、一緒に1つずつ確かめてください。推測と観察を分けてください。個人情報や秘密の鍵は聞かないでください。',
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

export const saveEn: SaveGuide = {
  slug: 'save',
  locale: 'en',
  title: 'Still there after reopening?',
  summary:
    'Change a favourite toy in a pretend notes app, then reopen it. Predict first, then see that an unsaved change is lost and a saved one stays. A 4-minute lesson.',
  minutes: 4,
  clear: 'Predict that an unsaved change is lost and a saved one stays',
  goal: 'A change that is only on screen is gone after reopening unless it was saved',
  known: ['The same button can give a different result, depending on the state'],
  unknown: ['How to write code', 'Variables', 'Databases'],
  intro:
    'This is a pretend app for practice. Change the favourite toy, and before you reopen it, predict which toy will show.',
  checksTitle: 'To clear it',
  simulation:
    'Simulation: this screen is a pretend app for practice. “Save” keeps nothing in your browser.',
  appTitle: 'Cat Notes',
  toys: { ball: 'Ball', yarn: 'Yarn', wand: 'Feather wand' },
  favorite: 'Favourite toy',
  pickLegend: 'Change the toy',
  saveButton: 'Save',
  saved: 'Saved',
  unsaved: 'There are unsaved changes',
  storage: { title: 'What is saved', holds: (toy) => `Favourite: ${toy}` },
  predictLegend: 'After reopening, which toy will show?',
  reopenButton: 'Close and reopen the app',
  reopened: (shown, guess) => `Reopened with “${shown}” (predicted: ${guess})`,
  scene: (toy) => `A cat playing with the ${toy.toLowerCase()}`,
  stages: {
    ready: {
      title: 'Will a change stay?',
      say: 'Change the toy and reopen the app without saving. Choose a prediction before you reopen.',
    },
    unpredicted: {
      title: 'Predict before you reopen',
      say: 'Pick one answer under “After reopening, which toy will show?” first.',
    },
    unchanged: {
      title: 'Reopened with nothing new',
      say: 'Nothing new was saved before you reopened.',
    },
    lostMiss: {
      title: 'Wait, the new toy is gone',
      say: 'You changed it on screen but never saved it. A reopened app reads back what was saved.',
    },
    lostHit: {
      title: 'Gone, just as you predicted',
      say: 'An unsaved change disappears when the app closes. What if you save before reopening?',
    },
    keptMiss: {
      title: 'It stayed, unlike your prediction',
      say: 'What was saved stays after the app closes.',
    },
    keptHit: {
      title: 'Still there, just as you predicted',
      say: 'A saved change survives reopening. Check what happens without saving too.',
    },
    done: {
      title: 'Only what was saved stays!',
      say: 'A change on screen lasts only while the app is open. What was saved stays after it closes and is read back the next time it opens. “Save” makes the two the same.',
    },
  },
  hints: {
    lost: 'Right before reopening, what did “What is saved” say? Look there before you predict next time.',
    kept: 'After you saved, what did “What is saved” change to? Look there before you predict.',
    unchanged: 'Change the toy before reopening, and you will see a difference.',
  },
  checks: {
    lost: 'Reopen without saving, and predict that the change is lost',
    kept: 'Save, reopen, and predict that the change stays',
  },
  project: {
    id: 'project',
    title: 'Try it in your own app',
    intro:
      'A half-written note or a setting gone after reopening? Maybe it was only on screen and never saved.',
    steps: [
      'In a practice copy, change one made-up value. Predict whether it survives reopening without saving, then try.',
      'Now save first and reopen. Write down which way it stayed.',
      'Find which action saves it. Do not fix anything yet.',
    ],
    label: 'Look into your app with AI',
    request:
      'In my app, something I changed is sometimes gone after reopening. Please do not change any code yet. First ask me one question about what I did before reopening. Then help me check, one step at a time, where the value on screen lives and where the saved value that is read back on opening lives. Keep guesses apart from what we observed. Do not ask for personal information or secret keys.',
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
