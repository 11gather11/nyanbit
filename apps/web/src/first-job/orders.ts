import { change, visibleItems, type Notebook } from '../notebook/model'
import type { Choice, Frame, Step, Translate } from './story'

type Need = 'history' | 'practice'
type Method = 'remove' | 'toggle'
type Case =
  | { readonly place: 'offer' | 'ask' | 'advice' | 'options' | 'solved' | 'missed' }
  | { readonly place: 'try'; readonly how: Method; readonly asked: boolean }
  | { readonly place: 'after' | 'inspect'; readonly book: Notebook; readonly asked: boolean }
  | { readonly place: 'explain'; readonly book: Notebook }
export type Order = Case & { readonly need: Need }
export type Tickets = { readonly kind: 'orders'; readonly book: Notebook; readonly all: boolean }
export const shop = (need: Need = 'history'): Step => ({
  at: 'order',
  order: { place: 'offer', need },
})

function example(t: Translate): Notebook {
  return {
    title: t('お渡し待ち', 'For pickup'),
    stamp: t('渡した', 'Collected'),
    hideMarked: true,
    items: [
      { id: 1, name: t('ねこパン', 'Cat bun'), marked: false },
      { id: 2, name: t('食パン', 'Loaf'), marked: false },
    ],
  }
}

export function orders(order: Order, t: Translate): Frame {
  const { need } = order
  const keep = need === 'history'
  const go = (text: string, next: Case): Choice => ({
    text,
    to: { at: 'order', order: { need, ...next } },
  })
  const ask = go(t('消したあと、どうするの？', 'What happens afterwards?'), { place: 'ask' })
  const decide = go(t('ふたつの案を見る', 'See two ideas'), { place: 'options' })
  const compare = (how: Method) =>
    go(t('もう一方も試す', 'Try the other idea'), { place: 'try', how, asked: true })
  const book = example(t)
  const picture: Tickets = { kind: 'orders', book, all: false }
  switch (order.place) {
    case 'offer':
      return {
        speaker: 'yui',
        title: t('「渡したら消せる？」', '“Can it disappear at pickup?”'),
        line: keep
          ? t(
              '予約のパンの一覧だよ。\n渡した分が残ると、探しにくくて。',
              'Here are the orders. It’s hard to see\nwhat’s left after a pickup.',
            )
          : t(
              '今度は、新人さんの練習用の一覧。\nこちらも渡したら消したいな。',
              'This list is for staff training.\nCan we clear each order at pickup?',
            ),
        picture,
        actions: [ask, go(t('AIに方法を聞く', 'Ask AI for ideas'), { place: 'advice' })],
      }
    case 'ask':
      return {
        speaker: 'yui',
        title: keep
          ? t('「夕方に見返すよ」', '“I check again at closing.”')
          : t('「練習の分は残さないよ」', '“No practice records.”'),
        line: keep
          ? t(
              '渡したかどうかを聞かれるから、\nあとで確かめたいんだ。',
              'People ask about past pickups.\nI need to look them up.',
            )
          : t(
              '練習で渡した分は、\nこのメモの中からも消してね。',
              'For training, take it out of\nthis notebook completely.',
            ),
        picture: { kind: 'person' },
        actions: [decide],
      }
    case 'advice':
      return {
        speaker: 'ai',
        title: t('「記録ごと消しましょう」', '“Delete the whole entry.”'),
        line: t(
          '渡したパンの記録を消せば、\n一覧からなくなります。',
          'Delete the entry when someone picks up\na bun. It will leave the list.',
        ),
        picture: { kind: 'robot' },
        actions: [
          go(t('見本で試す', 'Test on a copy'), { place: 'try', how: 'remove', asked: false }),
          ask,
        ],
      }
    case 'options':
      return {
        title: t('どちらを試してみる？', 'Which will you try?'),
        line: keep
          ? t('夕方に、渡した分を見返したい。', 'Yui wants to check past pickups later.')
          : t('渡した練習の分は、残したくない。', 'Yui wants no record of a practice pickup.'),
        picture,
        actions: [
          go(t('一覧から隠す', 'Hide it from the list'), {
            place: 'try',
            how: 'toggle',
            asked: true,
          }),
          go(t('記録ごと消す', 'Delete the entry'), { place: 'try', how: 'remove', asked: true }),
        ],
      }
    case 'try':
      return {
        title:
          order.how === 'toggle'
            ? t('隠す案を試そう。', 'Try hiding it.')
            : t('消す案を試そう。', 'Try deleting it.'),
        line: t(
          '見本のメモで、ねこパンを\n渡してみよう。',
          'Try handing over the cat bun\nusing a practice copy.',
        ),
        picture,
        actions: [
          go(t('ねこパンを渡す', 'Hand over the cat bun'), {
            place: 'after',
            asked: order.asked,
            book: change(book, { type: order.how, id: 1 }),
          }),
        ],
      }
    case 'after':
      return {
        title: t('食パンだけになった。', 'Just the loaf is left.'),
        picture: { kind: 'orders', book: order.book, all: false },
        line: t('これで、ユイさんの希望どおり？', 'Does this do what Yui needs?'),
        actions: [
          go(t('メモの中も見る', 'Look inside the notebook'), {
            place: 'inspect',
            asked: order.asked,
            book: order.book,
          }),
          go(t('ユイさんに見せる', 'Show Yui'), { place: 'explain', book: order.book }),
        ],
      }
    case 'explain':
      return {
        speaker: 'yui',
        title: keep
          ? t('「あとで見返せる？」', '“Can I still look it up?”')
          : t('「練習の記録は消えた？」', '“Is the practice entry gone?”'),
        line: keep
          ? t(
              '夕方にも、渡した分を\n確かめたいんだ。',
              'At closing I need to know\nwhich orders were picked up.',
            )
          : t(
              'このメモの中にも、\n練習の分は残したくないの。',
              'I don’t want a practice entry\nleft in this notebook.',
            ),
        picture: { kind: 'person' },
        actions: [
          go(t('中の記録を確かめる', 'Check the entries'), {
            place: 'inspect',
            asked: true,
            book: order.book,
          }),
        ],
      }
    case 'inspect': {
      const entry = visibleItems(order.book, true).find((item) => item.id === 1)
      const saved = entry?.marked === true
      const fits = keep ? saved : entry === undefined
      const title = saved
        ? t('渡した印が残ってる。', 'The pickup is still here.')
        : t('記録もなくなった。', 'The entry is gone, too.')
      const inside: Tickets = { kind: 'orders', book: order.book, all: true }
      if (!order.asked) {
        return {
          title,
          picture: inside,
          line: t('あとは、ユイさんがどう使うかだね。', 'Will that work for Yui?'),
          actions: [
            go(t('ユイさんに聞いてみる', 'Check with Yui'), { place: 'explain', book: order.book }),
          ],
        }
      }
      return {
        title,
        line: keep
          ? t(
              'ユイさんは、夕方に見返したい。\nこの案、どうする？',
              'Yui needs the record at closing.\nWhat will you do?',
            )
          : t(
              '練習の分は、残したくない。\nこの案、どうする？',
              'Yui wants no practice entry left.\nWhat will you do?',
            ),
        picture: inside,
        actions: [
          go(t('この案を使ってもらう', 'Let Yui try this one'), {
            place: fits ? 'solved' : 'missed',
          }),
          compare(saved ? 'remove' : 'toggle'),
        ],
      }
    }
    case 'missed':
      return {
        speaker: 'yui',
        title: keep
          ? t('「あれ、見返せないよ」', '“I can’t look it up.”')
          : t('「練習の分が残ってるよ」', '“It’s still here.”'),
        line: keep
          ? t(
              '夕方に聞かれても、これだと\n渡したかどうかわからないな。',
              'At closing I can’t tell whether\nthe customer picked it up.',
            )
          : t(
              '一覧からは消えたけど、\nメモの中には残っていたね。',
              'It’s off the list, but I can still\nsee it in the notebook.',
            ),
        picture: { kind: 'person' },
        actions: [compare(keep ? 'toggle' : 'remove')],
      }
    case 'solved':
      return {
        speaker: 'yui',
        title: keep
          ? t('「見つかったよ！」', '“I found it!”')
          : t('「今度は残ってないね」', '“The practice entry is gone.”'),
        line: keep
          ? t(
              '渡したパン、あとで見返せたよ。\nありがとう。',
              'I could check the pickup later.\nThank you!',
            )
          : t(
              '同じ「消して」でも、\n使う場面で選ぶ方法が変わるね。',
              'The same request, a different need.\nYou picked the right tool for it.',
            ),
        picture: { kind: 'smile' },
        actions: keep
          ? [
              { text: t('別の日も試す', 'Try a different day'), to: shop('practice') },
              { text: t('今日はここまで', 'Finish for today'), to: { at: 'recap', job: need } },
            ]
          : [{ text: t('今日のふりかえり', 'Look back'), to: { at: 'recap', job: need } }],
      }
  }
}
