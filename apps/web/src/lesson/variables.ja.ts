import type { Lesson } from './types'

export const variablesJa: Lesson<'cat' | 'toy' | 'toyBall'> = {
  slug: 'variables',
  locale: 'ja',
  number: 1,
  title: '猫の名前を変えたら？',
  summary: '名札の名前を書き換えながら、値を覚えておく「変数」を1行ずつ確かめるレッスン。',
  goal: '文字列を変数に入れて、あとから書き換えると中身が入れ替わること',
  known: ['ボタンを押すと画面が変わること', 'コードは上から1行ずつ動くこと'],
  unknown: [
    '数の計算',
    '文字のつなげ方',
    '条件分岐（if）',
    'くり返し',
    '関数',
    '配列',
    'const と let のちがい',
  ],
  programs: {
    cat: {
      title: '猫の名前',
      variable: 'catName',
      lines: [{ value: 'もち' }, { value: 'きなこ' }],
      action: { label: 'よぶ', result: '「{value}〜」と呼んだ' },
    },
    toy: {
      title: 'お気に入りのおもちゃ',
      variable: 'toy',
      catName: 'きなこ',
      lines: [
        { value: 'ねこじゃらし', toy: 'wand' },
        { value: 'けいとだま', toy: 'yarn' },
      ],
      action: { label: 'あそぶ', result: '{value}で遊んでいる' },
    },
    toyBall: {
      title: 'おもちゃの2行目を書き換えたあと',
      variable: 'toy',
      catName: 'きなこ',
      lines: [
        { value: 'ねこじゃらし', toy: 'wand' },
        { value: 'ボール', toy: 'ball' },
      ],
      action: { label: 'あそぶ', result: '{value}で遊んでいる' },
    },
  },
  steps: [
    {
      id: 'hello',
      title: '名前のない猫',
      scene:
        '白くて頭にきなこ色のぶちがある猫が座っている。首輪の名札は「？」のまま。コードはまだ1行も動いていない。',
      say: ['この子にはまだ名前がないみたい。コードを**1行ずつ**動かして、名前をつけてみよう。'],
      program: 'cat',
      run: 0,
      mood: 'open',
      next: '1行目を動かす',
    },
    {
      id: 'run1',
      title: '名前が決まった',
      scene:
        '1行目が動いた。「catName」と書かれた箱ができ、中に「もち」が入る。名札にも「もち」と出る。',
      say: [
        '`catName` という名前の箱ができて、**「もち」**が入ったよ。名札も「もち」になった。',
        '「よぶ」ボタンを押してみてね。',
      ],
      program: 'cat',
      run: 1,
      mood: 'happy',
      next: 'つぎへ',
    },
    {
      id: 'predict',
      title: '予想してみよう',
      scene: '2行目はまだ動いていない。箱の中は「もち」のまま。',
      say: ['2行目 `catName = "きなこ";` を動かしたら、「よぶ」ボタンは猫を何と呼ぶ？'],
      program: 'cat',
      run: 1,
      mood: 'hmm',
      next: '2行目を動かして確かめる',
      choices: [
        {
          label: 'もち',
          correct: false,
          hint: '2行目は、箱に新しい値を入れる行だよ。前の「もち」はどうなるかな？',
        },
        {
          label: 'きなこ',
          correct: true,
          why: 'そのとおり。`=` は「右の値を、左の箱に入れる」という意味。前の値は入れ替わるよ。',
        },
        {
          label: 'もちきなこ',
          correct: false,
          hint: '`=` は付け足しじゃなくて「入れ替え」。箱には1つの値しか入らないよ。',
        },
        {
          label: 'catName',
          correct: false,
          hint: '`" "` で囲まれていない `catName` は箱の名前。呼ばれるのは箱の中身のほうだよ。',
        },
      ],
    },
    {
      id: 'run2',
      title: '中身が入れ替わった',
      scene: '2行目が動いた。箱の中の「もち」が消えて「きなこ」になる。名札も「きなこ」に変わる。',
      say: [
        '「もち」が**「きなこ」**に入れ替わった！ 箱の名前 `catName` は同じまま。「よぶ」ボタンでも確かめてみよう。',
      ],
      program: 'cat',
      run: 2,
      mood: 'wow',
      next: 'つぎへ',
    },
    {
      id: 'explain',
      title: 'これが変数',
      scene: '猫の名札、箱、コードの catName が同じ色で光っている。',
      say: [
        '覚えておく場所に付けた名前が `catName`。今そこに入っているのが「きなこ」。こうやって値を覚えておくために使うのが**変数**だよ。',
        'ボタンは押したときに箱の中を見るから、中身を変えると呼び方も変わるんだ。',
      ],
      program: 'cat',
      run: 2,
      mood: 'happy',
      next: '応用問題へ',
    },
    {
      id: 'toyPredict',
      title: '応用：今度はおもちゃ',
      scene: 'きなこの横には、まだ何もない。新しいコードは2行とも動いていない。',
      say: [
        'きなこのお気に入りのおもちゃを覚えておくコードだよ。最後まで動かすと、きなこは何で遊ぶ？',
      ],
      program: 'toy',
      run: 0,
      mood: 'open',
      next: '1行ずつ動かして確かめる',
      choices: [
        {
          label: 'ねこじゃらし',
          correct: false,
          hint: '1行目で入るのは「ねこじゃらし」。でも、そのあと2行目が動くよ。',
        },
        {
          label: 'けいとだま',
          correct: true,
          why: '正解。あとから動いた2行目の値が、最後に箱に残るよ。',
        },
        { label: 'toy', correct: false, hint: '`toy` は箱の名前。遊ぶのは箱の中身のほうだよ。' },
      ],
    },
    {
      id: 'toyRun1',
      title: '1行目',
      scene: '「toy」の箱ができ、「ねこじゃらし」が入る。猫の横にねこじゃらしが現れる。',
      say: ['`toy` の箱に「ねこじゃらし」が入ったよ。'],
      program: 'toy',
      run: 1,
      mood: 'happy',
      next: '2行目を動かす',
    },
    {
      id: 'toyRun2',
      title: '2行目',
      scene: '箱の中が「けいとだま」に入れ替わる。猫の横のおもちゃも毛糸玉に変わる。',
      say: ['「ねこじゃらし」が「けいとだま」に入れ替わった。予想どおりだったかな？'],
      program: 'toy',
      run: 2,
      mood: 'wow',
      next: 'つぎへ',
    },
    {
      id: 'pickLine',
      title: 'どの行を書き換える？',
      scene: 'コードの2行が並んでいる。きなこの横には毛糸玉。',
      say: [
        'きなこが最後に**「ボール」**で遊ぶようにしたい。`"ボール"` に書き換えるのは、どの行の値？',
      ],
      program: 'toy',
      run: 2,
      mood: 'hmm',
      next: '書き換えて動かす',
      choices: [
        {
          label: '1行目',
          code: 'let toy = "ねこじゃらし";',
          correct: false,
          hint: '1行目を「ボール」にしても、そのあと2行目で「けいとだま」に入れ替わっちゃうよ。',
        },
        {
          label: '2行目',
          code: 'toy = "けいとだま";',
          correct: true,
          why: 'そのとおり。最後に動く2行目の値が、箱に残るからね。',
        },
      ],
    },
    {
      id: 'ball',
      title: 'ボールになった',
      scene:
        '2行目が toy = "ボール"; に書き換わり、最後まで動いた。箱には「ボール」、猫の横にもボール。',
      say: [
        '2行目を書き換えて動かしたよ。箱の中は**「ボール」**。「あそぶ」ボタンで遊ばせてみよう。',
      ],
      program: 'toyBall',
      run: 2,
      mood: 'happy',
      next: 'まとめへ',
    },
    {
      id: 'done',
      title: 'できたね',
      scene: 'きなこがボールの横でうれしそうにしている。',
      say: [
        '変数は、値を覚えておく場所に名前を付けたもの。`=` で入れると、前の値は入れ替わる。',
        '「変数ってなに？」を自分の言葉で言えたら、このレッスンはおしまい。AIに別の問題を出してもらうこともできるよ。',
      ],
      program: 'toyBall',
      run: 2,
      mood: 'happy',
      next: 'AIと練習する',
    },
  ],
  asks: [
    {
      id: 'quiz',
      label: '別の場面で一問出して',
      request:
        '文字列を変数に入れて、あとから書き換える練習をしています。猫以外の例で、最後に何が入っているかを一問だけ聞いてください。私が答えるまで正解は伏せてください。',
    },
    {
      id: 'explain',
      label: 'わからないところを聞く',
      request:
        'このレッスンでわからなかったところを質問します。まず私が何につまずいているかを1つだけ質問して、そのあと短く説明してください。',
    },
    {
      id: 'check',
      label: '自分の説明を見てもらう',
      request:
        '「変数とは何か」を自分の言葉で書きます。合っているところと、言い足すとよいところを1つずつ教えてください。言い直した正解の文は書かないでください。',
    },
  ],
}
