import type { ActivityId } from '../lesson/activities'
import type { Locale } from '../lesson/types'
import { another, referenceUrl } from './another'
import { onPaper } from './paper'

type Copy = Readonly<Record<Locale, string>>

type Brief = {
  readonly id: string
  readonly title: Copy
  readonly topic: Copy
  readonly request: Copy
  readonly takeaway: Copy
  readonly tryElsewhere: Copy
  readonly practice: readonly ActivityId[]
}

export const studioName = { ja: 'まちのアプリ工房', en: 'The neighborhood app studio' }

export const stations = [
  {
    id: 'stamp',
    title: { ja: '古い印が出てきた', en: 'An old label' },
    topic: { ja: '順番と変数', en: 'Order and variables' },
    request: {
      ja: 'お弁当ができたよ。紙にも新しい印を出してね。',
      en: 'Lunch is ready! Print the new label on the slip.',
    },
    takeaway: {
      ja: '印刷機は、印刷した瞬間の言葉を写す。あとで言葉を変えても、出た紙はそのまま。',
      en: 'The printer copies the label at the moment it prints. Changing the label later leaves the paper as it was.',
    },
    tryElsewhere: {
      ja: 'プロフィールの名前を変えたら、昨日の投稿にある名前も変わってほしい？ 投稿したときの名前を残すなら、いつ写す？',
      en: 'If you rename a profile, should yesterday’s post change too? When would you copy a name to keep the original?',
    },
    practice: ['first-steps', 'sequence', 'variables', 'practice', 'playground'],
  },
  {
    id: 'view',
    title: { ja: '「全部」でも見えない', en: 'Missing even in “All”' },
    topic: { ja: '条件で見せ分ける', en: 'Conditions' },
    request: {
      ja: '水をあげた鉢は「残り」から隠して。「全部」では、どの鉢も見せてね。',
      en: 'Hide watered pots from “Left”. I still want to see every pot in “All”.',
    },
    takeaway: {
      ja: '印の有無と、どの画面を開いたかは別の手がかり。両方を見ると、印を消さずに見せ分けられる。',
      en: 'A check mark and the view you opened are separate clues. Use both and you can hide a pot without erasing the check.',
    },
    tryElsewhere: {
      ja: '読み終えた本を隠す本棚。読み終えた日を調べたいとき、どの画面から見返せると便利かな？',
      en: 'A shelf hides finished books. Where could a reader look up the day they finished a book?',
    },
    practice: ['input-output', 'data-types', 'conditions'],
  },
  {
    id: 'twins',
    title: { ja: '同じ絵本が2冊ある', en: 'Two copies of one book' },
    topic: { ja: '名前と番号', en: 'Identity' },
    request: {
      ja: '貸し出すのは青い札の絵本。並べ替えても、青い1冊だけに印をつけてね。',
      en: 'Someone wants the book with the blue tag. Mark just that copy, even after sorting the books.',
    },
    takeaway: {
      ja: '同じ題名の本はあるし、場所も変わる。この図書室では1冊ずつ別の番号をつけて、同じ本を見つけた。',
      en: 'Titles can repeat and positions can change. Here each copy keeps a different number, so we can find the same one again.',
    },
    tryElsewhere: {
      ja: '同じ名前の人が2人、席を予約した。片方だけ取り消せたことをどう確かめる？',
      en: 'Two people with the same name book seats. How would you check that just one booking was cancelled?',
    },
    practice: ['arrays', 'objects'],
  },
  {
    id: 'loop',
    title: { ja: 'ベルを鳴らすのはいつ？', en: 'When should the bell ring?' },
    topic: { ja: '繰り返す範囲', en: 'Loops' },
    request: {
      ja: '届いた手紙を一通ずつ読んでね。調べ終わった合図は、手紙がない日も最後に一度。',
      en: 'Read the letters one by one. Ring once at the end of the check, even on days without mail.',
    },
    takeaway: {
      ja: '一通ずつすることは繰り返しの中へ。全部が終わったらすることは外へ。空の日でも外の行には進む。',
      en: 'Read inside the loop, ring after it. Even when there are no letters, the line after the loop still runs.',
    },
    tryElsewhere: {
      ja: 'まとめて写真を送るとき、写真ごとに見たい進み具合と、最後に一度でいいお知らせを分けてみよう。',
      en: 'When uploading photos, what do you want to see for each file? What should you hear only once?',
    },
    practice: ['loop-count', 'loop-scope', 'loops', 'loop-notify'],
  },
  {
    id: 'save',
    title: { ja: '閉じたらどの印が残る？', en: 'Which check will survive?' },
    topic: { ja: 'いまと保存したとき', en: 'State and saving' },
    request: {
      ja: 'すいとうだけを入れたところで保存してね。その後のタオルの変更は、閉じたら元に戻したい。',
      en: 'Save when only the bottle is packed. Try checking the towel too, but leave that last change out when you reopen.',
    },
    takeaway: {
      ja: 'このメモで開き直すと戻るのは、最後に保存した写し。画面で変えた物すべてが残るとは限らない。',
      en: 'This list reopens the last saved copy. A change on screen can still be missing from that copy.',
    },
    tryElsewhere: {
      ja: '自分のメモをファイルに保存した後で印を変えよう。前のファイルを開くと、どちらの印が見える？',
      en: 'Download a checklist, then change a check in the app. Open the file. Which version do you see?',
    },
    practice: ['state', 'save'],
  },
  {
    id: 'ready',
    title: { ja: '空のメモも「完了」？', en: 'Done with an empty list?' },
    topic: { ja: 'AIの提案を確かめる', en: 'Test two AI suggestions' },
    request: {
      ja: '項目があり、全部に印がついたときだけ「完了」を出したい。二つの案を同じ条件で試して決めよう。',
      en: 'Show “Done” only when there is at least one item and every item is checked. Compare two suggestions on the same lists.',
    },
    takeaway: {
      ja: '「印のない物が一つもない」は空でも成り立つ。「項目がある」も別に確かめると、空と完了を分けられる。',
      en: 'An empty list has no unchecked items either. A separate check for at least one item distinguishes empty from done.',
    },
    tryElsewhere: {
      ja: 'アンケートで「全員が賛成」。返事が一つもないとき、何と表示する？ まだ返事をしていない人は数えられる？',
      en: '“Everyone agreed.” What should a poll say if it has no replies? Can replies alone tell you who hasn’t answered?',
    },
    practice: ['counterexample', 'debugging'],
  },
  {
    id: 'search',
    title: { ja: '「パン」で食パンを探す', en: 'Find a roll in “bread roll”' },
    topic: { ja: '説明書を読み分ける', en: 'Compare two manuals' },
    request: {
      ja: 'パン屋さんの品名に、探した言葉が入っていたら見つけたい。似た名前の二つの道具、どっちを使う？',
      en: 'The bakery needs to find a word inside a product name. Two tools have the same name. Which one works here?',
    },
    takeaway: {
      ja: '同じ includes でも、言葉の中なら一部分を、一覧の中なら一件まるごとを探す。先に左側の中身を見よう。',
      en: 'For text, includes looks for part of a word. For a list it looks for a whole entry. Look at what’s on the left first.',
    },
    tryElsewhere: {
      ja: '「田」で「山田」を探したいときと、「田」の人だけに知らせたいとき。二つが違う結果になる名前をもう一つ考えよう。',
      en: 'Looking up “Ann” and messaging only people named “Ann” are different jobs. Find another name that tells them apart.',
    },
    practice: ['functions'],
  },
  {
    id: 'form',
    title: { ja: '日曜の返事が消えた', en: 'Sunday went missing' },
    topic: { ja: '初めての道具を試す', en: 'Investigate a new tool' },
    request: {
      ja: 'お祭りの受付です。行ける日にいくつでも印をつけて、選んだ日を全部、用紙の順で見せたいな。',
      en: 'At the fair, visitors can tick any days they can come. Show every selected day in the order on the form.',
    },
    takeaway: {
      ja: '用紙に同じ名前の欄があっても、get が読むのは最初の一つ。getAll は一覧を返す。何も選ばないと空の一覧になる。',
      en: 'When fields share a name, get reads the first matching entry. getAll returns a list, which is empty when nothing is checked.',
    },
    tryElsewhere: {
      ja: '最初に押した日を第一希望にしたい。用紙の順しか残らないなら、第一希望専用の欄を作るのはどうかな？',
      en: 'The first click should be the top choice. If all you have is form order, could a separate first-choice field help?',
    },
    practice: [],
  },
  {
    id: 'make',
    title: { ja: 'おたずねカードを作る', en: 'Make a choice card' },
    topic: { ja: '自分のアプリを作る', en: 'Build your app' },
    request: {
      ja: '誰の、どんな用事に使う？ 選んだ答えをまとめて見せられるカードを作ろう。',
      en: 'Who will use your card, and when? Build a small app that gathers their choices in one place.',
    },
    takeaway: {
      ja: '選ばない、一つだけ選ぶ、いくつか選ぶ。使い方を変えて、答えを確かめた。',
      en: 'You tried no choices, one choice and several choices, and checked the answers.',
    },
    tryElsewhere: {
      ja: '使う人には目的だけ伝えて、押す場所は教えずに見てみよう。一人なら明日、利用する人のつもりで試そう。',
      en: 'Give someone a task without telling them what to press. Working solo? Try it tomorrow as a visitor.',
    },
    practice: [],
  },
  {
    id: 'deliver',
    title: { ja: '使って、ひとつ直す', en: 'Try it and change one thing' },
    topic: { ja: '使い直して比べる', en: 'Test a revision' },
    request: {
      ja: '「このカードで答えてみて」。使ったとき、どこで迷った？ 一つ変えて、同じ操作を試そう。',
      en: '“Can you answer with this card?” Where was it confusing? Change one thing and replay the same actions.',
    },
    takeaway: {
      ja: '変える前と後を、同じ操作で比べた。次は使った人が用事を済ませられたか、もう一度聞いてみよう。',
      en: 'You compared two versions with the same actions. Ask the person using it whether they could finish the task.',
    },
    tryElsewhere: {
      ja: '次に困ったら、望むこと、起きたこと、違いが見える一番小さな試し方を書き出そう。',
      en: 'Next time something breaks, note what you wanted, what happened and the smallest test that shows the difference.',
    },
    practice: ['cat-game'],
  },
] as const satisfies readonly Brief[]

export type Station = (typeof stations)[number]
export type StationId = Station['id']

export function findStation(slug: string | undefined) {
  return stations.find((s) => s.id === slug)
}

export function stationFor(activity: ActivityId) {
  return stations.find((s) => s.practice.some((id) => id === activity))
}

export function studioPath(locale: Locale, id?: StationId) {
  return `/${locale}/studio/${id ? id + '/' : ''}`
}

export function studioMarkdown(locale: Locale, step: Station) {
  const ja = locale === 'ja'
  const extra = another(step.id, locale)
  return [
    `# ${step.title[locale]}`,
    '',
    `${studioName[locale]} · ${step.topic[locale]} · ${studioPath(locale, step.id)}`,
    '',
    step.request[locale],
    '',
    ja ? '## 紙でも試せます' : '## Try it on paper',
    '',
    ...onPaper[step.id][locale].map((line, i) => `${i + 1}. ${line}`),
    '',
    ja ? '## 試して分かること' : '## What to look for',
    '',
    step.takeaway[locale],
    '',
    ja ? '## 別の用事で試そう' : '## Try it elsewhere',
    '',
    step.tryElsewhere[locale],
    '',
    ja ? '## 別の相談をコードで試す' : '## Try another problem in code',
    '',
    extra.question,
    '',
    extra.read,
    '',
    ja
      ? 'まず一つ場面を選ぼう。入力の行を案 A の前につけて、何が出るか考えよう。次は同じ入力で案 B を試そう。工房の画面なら場面を押すだけで両方を動かせます。'
      : 'Choose a case. Place its input before version A. Predict what will appear and try B with the same input. In the studio, selecting a case runs both versions.',
    '',
    ...extra.examples.flatMap((e) => [
      `### ${e.name}`,
      '',
      '```js',
      e.setup,
      '```',
      '',
      ja ? 'ほしい結果' : 'Wanted',
      '',
      '```text',
      e.wanted,
      '```',
      '',
    ]),
    '### A',
    '',
    '```js',
    extra.A,
    '```',
    '',
    '### B',
    '',
    '```js',
    extra.B,
    '```',
    '',
    ja ? '## 見分ける手がかり' : '## What tells the versions apart?',
    '',
    extra.reason,
    '',
    ...(extra.reference
      ? [`[MDN · ${extra.reference}](${referenceUrl(locale, extra.reference)})`, '']
      : []),
  ].join('\n')
}
