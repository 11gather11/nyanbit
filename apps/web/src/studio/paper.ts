import type { Locale } from '../lesson/types'
import type { StationId } from './catalog'

type Directions = Readonly<Record<Locale, readonly [string, string, string]>>

export const onPaper = {
  stamp: {
    ja: [
      '一枚の紙に「準備中」と書こう。これが印です。',
      '別の紙に印を写してから、元の印を「できた」に変えよう。二枚の言葉は同じかな？',
      '今度は、先に印を変えてから写そう。自分のお店なら、できあがりを何と伝える？',
    ],
    en: [
      'Write “Cooking” on a piece of paper. This is your label.',
      'Copy it to another slip, then change the original label to “Ready”. Do the two slips agree?',
      'Now change the label before copying. What would your own shop print?',
    ],
  },
  view: {
    ja: [
      '紙にミントとトマトを書き、ミントだけに水やりの印をつけます。',
      '「残り」を見せるときは、印のついた鉢を指で隠そう。「全部」を見せるときは？',
      'ミントの印を外して、二つの見せ方をもう一度試そう。どちらでもミントは見えるかな？',
    ],
    en: [
      'Write Mint and Tomato. Mark only Mint as watered.',
      'Cover watered plants with a finger to show what’s left. Which ones should be covered in All?',
      'Remove the mark from Mint and try both views again. Can you see Mint in both?',
    ],
  },
  twins: {
    ja: [
      '同じ題名の本に、赤い17と青い42の札をつけます。青い本だけを貸し出します。',
      '赤、青と並べたとき、題名で選んだら何冊になる？ いつも2冊目を選ぶと？',
      '青、赤に並べ直して、同じ二つの選び方を試そう。どちらの並びでも青い本を選ぶ方法を考えよう。',
    ],
    en: [
      'Label two copies of a book with a red 17 and a blue 42. Only the blue one is going on loan.',
      'Put red first. How many copies match the title? Which one is second?',
      'Put blue first. Try the same two rules. What would select the blue copy in either order?',
    ],
  },
  loop: {
    ja: [
      'もちときなこから一通ずつ。まず一通だけ読み、名前を言ってから手を一度たたこう。',
      '二通なら、一通ごとにたたくとどう聞こえる？ 最後に一度だけたたくと？',
      '手紙がない日も調べ終わった合図をします。どの場面でも、最後に一度だけ音を出すには？',
    ],
    en: [
      'There is a letter from Mochi and another from Kinako. Read just one name, then clap once.',
      'Read both. How does a clap after each name sound different from a single clap at the end?',
      'Give the same final signal when the mailbox is empty. Where would you put the clap?',
    ],
  },
  save: {
    ja: [
      'すいとうとタオルのメモを作り、すいとうに印をつけます。',
      'ここで別の紙に写して伏せます。元の紙ではタオルにも印をつけます。',
      '元のメモを閉じ、伏せた紙を開くと、どこに印がある？ タオルも残したいなら、いつ写す？',
    ],
    en: [
      'Write Bottle and Towel. Check the bottle.',
      'Copy the list to a second slip. Turn the copy over. Check the towel on the original.',
      'Put the original away. Which checks are on the copy? When should you copy the list to keep both marks?',
    ],
  },
  ready: {
    ja: [
      'AIの案は「印のない項目がなければ完了」。もう一つは「項目があり、しかも全部に印があれば完了」です。',
      '紙に二つ書き、印なし、片方だけ、両方の順に、それぞれの案で「完了」が出るか調べよう。',
      '白紙でも両方を試そう。依頼に合う案と、その判断ができた場面を選ぼう。',
    ],
    en: [
      'One AI suggestion says “Done if nothing is unchecked.” The other says “Require at least one entry and check every mark.”',
      'List two items. Compare both suggestions with no checks, one check and both checks.',
      'Try a blank slip too. Which suggestion fits the request? Which test helped you decide?',
    ],
  },
  search: {
    ja: [
      'パン屋の一覧には「食パン」だけ。探す言葉は「食パン」「パン」「ジャム」です。',
      '一覧の一件とまるごと同じなら丸。次に、品名の中にその言葉がどこかにあれば丸。二列に書こう。',
      '丸の場所が違う行はどれ？ 部分検索と、商品限定のクーポンで、使う列を選ぼう。',
    ],
    en: [
      'The bakery lists just “bread roll”. Search for “bread roll”, “roll” and “jam”.',
      'In one column mark an exact match with a list entry. In a second column mark a match anywhere in the product name.',
      'Which row differs? Choose a column for a partial search and one for an exact-match coupon.',
    ],
  },
  form: {
    ja: [
      '上に土曜、下に日曜と書いた用紙を作ります。どちらも行ける人の印をつけましょう。',
      '印のついた最初の欄だけ読む get と、上から全部読む getAll を比べよう。一つだけと、印なしの用紙では？',
      '土曜から押す人、日曜から押す人。二人とも両方に印をつけました。用紙だけを受け取って、先に押した日が分かるかな？',
    ],
    en: [
      'Write Saturday above Sunday on a form. Check both days.',
      'Compare reading the first check with get and reading all checks in form order with getAll. What happens with just one check or none?',
      'One visitor checks Saturday first. Another checks Sunday first. Both check both days. Can you tell the first choice from the completed forms?',
    ],
  },
  make: {
    ja: [
      '誰に何を聞くか決め、質問と、区別できる答えを二つ以上書きます。何も選ばないときの言葉も決めよう。',
      '答えに印をつけたら、選んだものを用紙の順に別の紙に書き出そう。選ばない、一つ、二つ以上を試します。',
      '質問を読む人と、結果を見る人を交代しよう。選び直しても前の答えが混ざらないかな？',
    ],
    en: [
      'Choose who you want to ask and why. Write a question, at least two distinct choices and a message for an empty reply.',
      'Mark choices. Copy the checked ones in form order onto another slip. Try none, one, then more than one.',
      'Swap roles with the person reading the result. If you start again, are the old choices gone?',
    ],
  },
  deliver: {
    ja: [
      '相手には用事だけを伝え、押すところを教えずに試してもらいます。一人なら使う人の役で試そう。',
      '迷ったところと、選んだ位置を覚えよう。一か所だけ言葉を変え、同じ位置を選び直します。',
      '変える前と後を並べよう。相手がしたかったことはできた？ まだ分からなければ、もう一度使ってもらおう。',
    ],
    en: [
      'Tell someone the goal without pointing at the controls. If you are alone, take the visitor’s role.',
      'Notice a hesitation and remember the selected positions. Change one phrase and select the same positions again.',
      'Compare the two versions. Could the visitor do what they wanted? If you don’t know yet, ask them to try once more.',
    ],
  },
} satisfies Record<StationId, Directions>
