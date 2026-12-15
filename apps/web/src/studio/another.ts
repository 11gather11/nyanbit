import type { Locale } from '../lesson/types'
import type { StationId } from './catalog'

export type Given =
  | { readonly kind: 'word'; readonly variable: string; readonly value: string }
  | { readonly kind: 'list'; readonly variable: string; readonly value: readonly string[] }
  | { readonly kind: 'replies'; readonly variable: string; readonly value: readonly boolean[] }
  | { readonly kind: 'view'; readonly all: boolean; readonly read: boolean }

export function setupFor(input: Given) {
  if (input.kind === 'view') return `const all = ${input.all}\nconst read = ${input.read}`
  return `const ${input.variable} = ${JSON.stringify(input.value)}`
}

export type TestCase = {
  readonly own?: true
  readonly name: string
  readonly setup: string
  readonly wanted: string
}
type Example = TestCase & { readonly given: Given }
export type Another = {
  readonly question: string
  readonly read: string
  readonly examples: readonly [Example, Example, ...Example[]]
  readonly A: string
  readonly B: string
  readonly reason: string
  readonly reference?: 'every' | 'some' | 'join' | 'filter'
}

function example(name: string, given: Given, wanted: string): Example {
  return { name, given, setup: setupFor(given), wanted }
}

function word(variable: string, value: string): Given {
  return { kind: 'word', variable, value }
}

function list(variable: string, value: readonly string[]): Given {
  return { kind: 'list', variable, value }
}

function replies(variable: string, value: readonly boolean[]): Given {
  return { kind: 'replies', variable, value }
}

export function another(id: StationId, locale: Locale): Another {
  const ja = locale === 'ja'
  const pick = (jp: string, en: string) => (ja ? jp : en)
  switch (id) {
    case 'stamp': {
      const old = pick('もち', 'Mochi')
      const next = pick('きなこ', 'Kinako')
      const initial = `let tag = ${JSON.stringify(old)}`
      return {
        question: pick(
          'お店の当番が交代したよ。これから印刷する名札には、今日の当番の名前を出してね。',
          'The shop has a new shift. Can the printer put today’s helper on the name tag?',
        ),
        read: pick(
          'today は今日の当番。tag は印刷する名前です。console.log の行で紙に写します。',
          'today is the current helper. The printer copies tag when it reaches console.log.',
        ),
        examples: [
          example(pick('昨日と同じ', 'Same helper'), word('today', old), old),
          example(pick('当番が交代', 'New helper'), word('today', next), next),
        ],
        A: `${initial}\nconsole.log(tag)\ntag = today`,
        B: `${initial}\ntag = today\nconsole.log(tag)`,
        reason: pick(
          '昨日と同じ人なら、古い名札でも気づかないね。交代して初めて、紙に写す前に名前を変える必要が見えた。',
          'An old tag looks fine when the same helper returns. A new shift reveals why the update must happen before printing.',
        ),
      }
    }
    case 'view':
      return {
        question: pick(
          '本棚で「全部」を選んだら読んだ本も見せて。「これから」なら未読の本だけ見せたい。',
          'Show every book in All, including books you’ve read. In To read, only show unread books.',
        ),
        read: pick(
          'all は「全部」の画面、read は読んだ印。true なら表示、false なら非表示。!read は「未読」です。',
          'all means the All view. read means the book was read. !read means unread. Print true to show a book or false to hide it.',
        ),
        examples: [
          example(
            pick('これから・未読', 'To read · unread'),
            { kind: 'view', all: false, read: false },
            'true',
          ),
          example(
            pick('全部・読んだ', 'All · read'),
            { kind: 'view', all: true, read: true },
            'true',
          ),
          example(
            pick('これから・読んだ', 'To read · read'),
            { kind: 'view', all: false, read: true },
            'false',
          ),
        ],
        A: 'console.log(!read)',
        B: 'console.log(all || !read)',
        reason: pick(
          '「全部」を開いたときにも未読だけに絞ると、読んだ本を見返せません。|| は片方でも当てはまれば true になります。',
          'Filtering for unread books in All hides the history too. With ||, either condition is enough.',
        ),
      }
    case 'twins':
      return {
        question: pick(
          '同じ名前の人から予約が二つ。番号 Q の予約だけを取り消して、残った番号を見せよう。',
          'Two bookings have the same name. Cancel only booking Q and show the remaining booking code.',
        ),
        read: pick(
          'ids は予約番号の並びです。最初の場所は 0。filter は条件に合ったものを残し、!== は「同じではない？」と調べます。',
          'ids lists the booking codes. Position 0 is the first one. filter keeps matches. !== asks whether values differ.',
        ),
        examples: [
          example('P → Q', list('ids', ['P', 'Q']), 'P'),
          example('Q → P', list('ids', ['Q', 'P']), 'P'),
          example('Q → R', list('ids', ['Q', 'R']), 'R'),
        ],
        A: 'console.log(ids[0])',
        B: 'const kept = ids.filter(\n  id => id !== "Q"\n)\nconsole.log(kept[0])',
        reason: pick(
          '先頭を残す方法は Q が先頭に来たら逆になる。番号で選べば、P の代わりに R が来ても使えます。',
          'Keeping the first booking fails when Q comes first. Selecting by code still works when R replaces P.',
        ),
        reference: 'filter',
      }
    case 'loop': {
      const done = pick('送信おわり', 'Sent')
      const ring = `console.log(${JSON.stringify(done)})`
      return {
        question: pick(
          '写真をまとめて送るアプリで、ファイル名を一枚ずつ出して、最後に一度だけ終了を知らせてね。写真がない日も知らせます。',
          'Print one filename per photo. Show a single final message, even when there are no photos.',
        ),
        read: pick(
          'photos は写真の一覧。for の後の { } が、一枚ごとに動くところです。',
          'photos is a list. Only the lines inside the braces after for run for each photo.',
        ),
        examples: [
          example(pick('一枚', 'One photo'), list('photos', ['a.jpg']), `a.jpg\n${done}`),
          example(
            pick('二枚', 'Two photos'),
            list('photos', ['a.jpg', 'b.jpg']),
            `a.jpg\nb.jpg\n${done}`,
          ),
          example(pick('写真なし', 'No photos'), list('photos', []), done),
        ],
        A: `for (const file of photos) {\n  console.log(file)\n}\n${ring}`,
        B: `for (const file of photos) {\n  console.log(file)\n  ${ring}\n}`,
        reason: pick(
          '一枚ならどちらも同じ。二枚なら終了の行が多すぎる案がある。空なら同じ案で一度も出ません。',
          'Both work for one photo. The version that sends extra notices for two photos sends none for an empty list.',
        ),
      }
    }
    case 'save': {
      const old = pick('北口', 'North gate')
      const change = pick('南口', 'South gate')
      const begin = `let place = ${JSON.stringify(old)}`
      return {
        question: pick(
          '集合場所の案内を一度送ったら、下書きを書き直しても、送ったときの文を見返せるようにしたい。',
          'After sending directions, I want to look up what I sent even if I edit my draft.',
        ),
        read: pick(
          'place が送る文、edit があとで書く文、sent が送った記録です。',
          'place holds the draft. edit is the later change. sent should hold the message that went out.',
        ),
        examples: [
          example(pick('同じ場所', 'Same place'), word('edit', old), old),
          example(pick('場所を変更', 'New place'), word('edit', change), old),
        ],
        A: `${begin}\nconst sent = place\nplace = edit\nconsole.log(sent)`,
        B: `${begin}\nplace = edit\nconst sent = place\nconsole.log(sent)`,
        reason: pick(
          '最初の文を送ったときに写しておくと、新しい下書きから切り離せます。この例は画面内の文字だけで、実際にはどこにも送りません。',
          'Copy the text when you send it so a later draft can change separately. This example only works with strings and sends nothing.',
        ),
      }
    }
    case 'ready':
      return {
        question: pick(
          '届いた返事が一通以上あって、全部が賛成なら true を出したい。返事がない日は false です。',
          'Print true if at least one reply came in and every reply said yes. No replies should give false.',
        ),
        read: pick(
          'votes は届いた返事だけの一覧。賛成が true、反対が false。招待した人数は分かりません。',
          'votes holds the replies we received. true means yes and false means no. We don’t know how many people were invited.',
        ),
        examples: [
          example(pick('二人とも賛成', 'Two yeses'), replies('votes', [true, true]), 'true'),
          example(pick('意見が分かれた', 'One of each'), replies('votes', [true, false]), 'false'),
          example(pick('返信なし', 'No replies'), replies('votes', []), 'false'),
        ],
        A: 'const any = votes.length > 0\nconst yes = votes.every(Boolean)\nconsole.log(any && yes)',
        B: 'console.log(votes.every(Boolean))',
        reason: pick(
          '反対が一つもないことと、返事が来たことの両方が必要です。どちらの案でも、未回答の人の意見までは分かりません。',
          'We need both a reply and no objections. Neither version tells us what a person who has not replied thinks.',
        ),
        reference: 'every',
      }
    case 'search':
      return {
        question: pick(
          '合言葉は CAT。入力した文字が、最初から最後までぴったり同じときだけ true にしよう。',
          'The code word is CAT. Give true only when the entire entry matches it exactly.',
        ),
        read: pick(
          'word は入力した一つの言葉。=== は両側が同じかどうかを調べます。',
          'word is a single text entry. === compares the two values for equality.',
        ),
        examples: [
          example('CAT', word('word', 'CAT'), 'true'),
          example('CATS', word('word', 'CATS'), 'false'),
          example('cat', word('word', 'cat'), 'false'),
        ],
        A: 'console.log(word.includes("CAT"))',
        B: 'console.log(word === "CAT")',
        reason: pick(
          'CATS の中にも CAT は入っています。大文字と小文字を区別する点は、どちらの案も同じです。',
          'CATS contains CAT, but the whole entry is different. Both versions distinguish uppercase and lowercase.',
        ),
      }
    case 'form': {
      const one = pick('絵本', 'Book')
      const two = pick('地図', 'Map')
      return {
        question: pick(
          '図書室の受付です。用紙から読み取った本を、全部まとめて一行で見せてね。間には「 / 」を入れます。',
          'At the library, show every title received from a form on one line. Separate titles with “ / ”.',
        ),
        read: pick(
          'ここでは getAll で読んだ後の一覧を books に用意しました。join は、指定した文字を間に入れてつなぎます。',
          'books is the list after reading the form with getAll. join puts your chosen separator between items.',
        ),
        examples: [
          example(pick('一冊', 'One book'), list('books', [one]), one),
          example(pick('二冊', 'Two books'), list('books', [one, two]), `${one} / ${two}`),
          example(pick('逆の順', 'Reversed'), list('books', [two, one]), `${two} / ${one}`),
        ],
        A: 'console.log(books[0])',
        B: 'console.log(books.join(" / "))',
        reason: pick(
          '一覧に二冊入っていても、見せるときに先頭だけを選ぶと一冊しか出ません。読み取りと表示を別々に調べよう。',
          'Even when both books arrived, choosing only the first one hides the second. Check reading and displaying separately.',
        ),
        reference: 'join',
      }
    }
    case 'make': {
      const prompt = pick('時間を選んでね', 'Choose a time')
      const ready = pick('予約を確認', 'Check booking')
      const show = `console.log(ok ? ${JSON.stringify(ready)}\n  : ${JSON.stringify(prompt)})`
      return {
        question: pick(
          '予約の候補を一つでも選んだら確認に進みたい。何も選ばなかったときだけ案内を出してね。',
          'Move on to check the booking if someone chose any time. Show a reminder only if they chose none.',
        ),
        read: pick(
          'times.length は選んだ候補の数。ok が true のときは ? の後、false なら : の後が表示されます。',
          'times.length counts the chosen times. When ok is true, the text after ? is shown. Otherwise it shows the text after : .',
        ),
        examples: [
          example(pick('二つ', 'Two times'), list('times', ['10:00', '11:00']), ready),
          example(pick('一つだけ', 'One time'), list('times', ['11:00']), ready),
          example(pick('未選択', 'No choice'), list('times', []), prompt),
        ],
        A: `const ok = times.length > 0\n${show}`,
        B: `const ok = times.length > 1\n${show}`,
        reason: pick(
          '二つとゼロでは両方とも同じ結果です。一つだけ選んだ人が進めるかが決め手です。',
          'Two choices and no choices give the same answers in both versions. A single choice shows the difference.',
        ),
      }
    }
    case 'deliver':
      return {
        question: pick(
          'お手伝いの返事です。一人でも来られるなら true。誰も来られないか、まだ返事がないなら false。どんな返事で二案を見分ける？',
          'Can at least one helper come? Print true if anyone can. If nobody can come or there are no replies, print false. Which replies reveal the difference?',
        ),
        read: pick(
          '来られる人は true、来られない人は false。some は当てはまる物を一つ探す道具です。',
          'A yes is true and a no is false. some checks whether at least one entry passes the test.',
        ),
        examples: [
          example(pick('全員来られる', 'All can help'), replies('help', [true, true]), 'true'),
          example(pick('後の人だけ', 'Only the second'), replies('help', [false, true]), 'true'),
          example(pick('全員欠席', 'No one can help'), replies('help', [false, false]), 'false'),
          example(pick('返事なし', 'No replies'), replies('help', []), 'false'),
        ],
        A: 'console.log(help.some(Boolean))',
        B: 'console.log(help.every(Boolean))',
        reason: pick(
          '全員が来られる日だけでは分かりません。一人だけ来られる日と返事がない日で違いが見えます。人を集めるとき、必要な人数が変わったら、もう一度条件を聞こう。',
          'Unanimous yeses hide the difference. One yes and no replies reveal it. If the event needs more helpers, ask how many are required before changing the rule.',
        ),
        reference: 'some',
      }
  }
}

export function referenceUrl(locale: Locale, name: NonNullable<Another['reference']>) {
  return `https://developer.mozilla.org/${locale === 'ja' ? 'ja' : 'en-US'}/docs/Web/JavaScript/Reference/Global_Objects/Array/${name}`
}
