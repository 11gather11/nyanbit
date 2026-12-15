import type { Locale } from '../lesson/types'
import { orders, type Order, type Tickets } from './orders'
import { emptyDesk, read, send, write, type Desk } from './record'
import { experiment, testing, type Experiment, type TestPicture } from './testing'

type Guess = 'same' | 'other' | 'unsure'
type Morning =
  | { readonly at: 'bowl' | 'fed' }
  | {
      readonly at:
        | 'guess'
        | 'ask'
        | 'request'
        | 'local'
        | 'again'
        | 'shared'
        | 'server'
        | 'plain'
        | 'sent'
        | 'internet'
        | 'seen'
        | 'thanks'
      readonly desk: Desk
    }
  | { readonly at: 'result'; readonly desk: Desk; readonly guess: Guess }
export type Step =
  | Morning
  | { readonly at: 'order'; readonly order: Order }
  | { readonly at: 'finish' }
  | { readonly at: 'recap'; readonly job: 'sharing' | 'signal' | 'history' | 'practice' }
  | { readonly at: 'card'; readonly aim: 'learn' | 'check' }
  | { readonly at: 'experiment'; readonly desk: Desk; readonly scene: Experiment }
export type Translate = (ja: string, en: string) => string
export type Visual =
  | TestPicture
  | Tickets
  | { readonly kind: 'note'; readonly question: string }
  | {
      readonly kind: 'train' | 'internet' | 'bowl' | 'fed' | 'person' | 'smile' | 'robot' | 'local'
    }
  | {
      readonly kind: 'phones'
      readonly desk: Desk
      readonly view: 'predict' | 'look' | 'reopen' | 'server' | 'send' | 'fetch'
    }
export type Choice = { readonly text: string; readonly to: Step }
export type Frame = {
  readonly title: string
  readonly line: string
  readonly picture: Visual
  readonly speaker?: 'ai' | 'yui' | 'practice'
  readonly actions: readonly [Choice, ...Choice[]]
}
export const start: Step = { at: 'bowl' }
export const say =
  (locale: Locale): Translate =>
  (ja, en) =>
    locale === 'ja' ? ja : en

export function show(step: Step, locale: Locale): Frame {
  const t = say(locale)
  switch (step.at) {
    case 'order':
      return orders(step.order, t)
    case 'recap': {
      const lessons = {
        sharing: {
          title: t('相手の画面まで確かめた。', 'You checked both screens.'),
          line: t(
            'ユイさんは、お店に着く前に\n自分のスマホで見たかったね。',
            'You asked what Yui needed. She wanted\nto check before her shift.',
          ),
        },
        signal: {
          title: t('条件を変えて試した。', 'You changed one thing.'),
          line: t(
            '同じ記録でも、電波がないと読めない。\n決めつけない表示に変えたね。',
            'The record was still there. You fixed\nwhat the app said when it couldn’t load.',
          ),
        },
        history: {
          title: t('使う人の話を聞いた。', 'You asked what came next.'),
          line: t(
            '「消して」と言われたけど、\n夕方には見返せるようにしたね。',
            'Yui wanted it off the list. You made\nsure she could still check at closing.',
          ),
        },
        practice: {
          title: t('目的に合わせて選んだ。', 'You chose based on the need.'),
          line: t(
            'お店の記録は残す。練習の分は消す。\n同じ「消して」でも、違ったね。',
            'You kept real pickups and deleted\npractice ones. The same words, two needs.',
          ),
        },
      }
      return {
        ...lessons[step.job],
        picture: { kind: 'smile' },
        actions: [
          { text: t('AIへの聞き方を見る', 'See ways to ask AI'), to: { at: 'finish' } },
          { text: t('最初から試す', 'Play again'), to: start },
        ],
      }
    }
    case 'finish':
      return {
        title: t('AIに何を聞いてみる？', 'What would you ask AI?'),
        line: t(
          '自分で使う日に向けて、\n聞き方の見本をひとつ選ぼう。',
          'Choose a question to try when\nyou use an AI tool yourself.',
        ),
        picture: { kind: 'robot' },
        actions: [
          { text: t('しくみを知りたい', 'Help me understand'), to: { at: 'card', aim: 'learn' } },
          { text: t('案を確かめたい', 'Help me test an idea'), to: { at: 'card', aim: 'check' } },
        ],
      }
    case 'card':
      return {
        title: t('初めてAIに聞く日', 'Your first question for AI'),
        picture: {
          kind: 'note',
          question:
            step.aim === 'learn'
              ? t(
                  'サーバーって何？\n身近なものにたとえて、\nひとつずつ教えて。',
                  'What is a server?\nUse an everyday example.\nExplain one step at a time.',
                )
              : t(
                  'その案でうまくいかないのは\nどんな時？\n私にできる試し方をひとつ教えて。',
                  'When might this idea fail?\nGive me one way\nto test it myself.',
                ),
        },
        line: t(
          '本名や住所は書かずに。\n返事は、自分でも確かめよう。',
          'Leave out names and addresses.\nCheck the reply for yourself.',
        ),
        actions: [
          {
            text: t('もうひとつの聞き方', 'See the other question'),
            to: { at: 'card', aim: step.aim === 'learn' ? 'check' : 'learn' },
          },
          { text: t('最初から試す', 'Play again'), to: start },
        ],
      }
    case 'experiment':
      return testing(step.desk, step.scene, t)
    case 'bowl':
      return {
        title: t('もちの朝ごはん', 'Breakfast for Mochi'),
        line: t('今日は、あなたの番です。', 'It’s your turn to feed the café cat.'),
        picture: { kind: 'bowl' },
        actions: [{ text: t('ごはんをあげる', 'Feed Mochi'), to: { at: 'fed' } }],
      }
    case 'fed':
      return {
        title: t('ぺろり、完食！', 'An empty bowl!'),
        line: t(
          '次の当番はユイさん。\nスマホに印を残そう。',
          'Yui is on the next shift.\nMake a note on your phone.',
        ),
        picture: { kind: 'fed' },
        actions: [
          {
            text: t('「あげた」と記録する', 'Mark as fed'),
            to: { at: 'guess', desk: write(emptyDesk) },
          },
        ],
      }
    case 'guess': {
      const see = (guess: Guess): Step => ({ at: 'result', guess, desk: read(step.desk, 'online') })
      return {
        title: t('ユイさんにも見える？', 'Can Yui see it too?'),
        line: t('あなたのスマホに、印がついたよ。', 'The mark is on your phone.'),
        picture: { kind: 'phones', view: 'predict', desk: step.desk },
        actions: [
          { text: t('見えると思う', 'I think so'), to: see('same') },
          { text: t('見えないと思う', 'I don’t think so'), to: see('other') },
          { text: t('わからない。見てみる', 'Not sure. Let’s look'), to: see('unsure') },
        ],
      }
    }
    case 'result':
      return {
        title:
          step.guess === 'same'
            ? t('あれ、印がない。', 'Where’s the mark?')
            : step.guess === 'other'
              ? t('予想どおり、左だけ。', 'Right, just on the left.')
              : t('見比べてみよう。', 'Look at both screens.'),
        line: t(
          '「あげた」と書いたのは、\nあなたのスマホの中だけ。',
          'Only your phone has a record\nof feeding Mochi.',
        ),
        picture: { kind: 'phones', view: 'look', desk: step.desk },
        actions: [
          {
            text: t('ユイさんに聞いてみる', 'Ask Yui what she needs'),
            to: { at: 'ask', desk: step.desk },
          },
        ],
      }
    case 'ask':
      return {
        speaker: 'yui',
        title: t('「もうあげたの？」', '“You already fed Mochi?”'),
        line: t(
          'お店に着く前に、私のスマホでも\nわかると助かるな。',
          'I’d love to check on my phone\nbefore I get to the café.',
        ),
        picture: { kind: 'person' },
        actions: [
          {
            text: t('AI（エーアイ）に相談する', 'Ask AI for ideas'),
            to: { at: 'request', desk: step.desk },
          },
        ],
      }
    case 'request':
      return {
        speaker: 'practice',
        title: t('どう頼んでみる？', 'What will you ask?'),
        line: t(
          'AIは、言葉で頼むと\n答えの案を作ってくれる道具です。',
          'This kind of AI suggests answers\nto questions you ask in words.',
        ),
        picture: { kind: 'robot' },
        actions: [
          {
            text: t('あとで見返したい', 'I want to check later'),
            to: { at: 'local', desk: step.desk },
          },
          {
            text: t('別のスマホでも見たい', 'I want to check on another phone'),
            to: { at: 'shared', desk: step.desk },
          },
        ],
      }
    case 'local':
      return {
        speaker: 'ai',
        title: t('「このスマホに保存しよう」', '“Save it on this phone.”'),
        line: t(
          'アプリを閉じても、\nあとで見返せます。',
          'You can close the app\nand look again later.',
        ),
        picture: { kind: 'local' },
        actions: [
          {
            text: t('閉じて、開き直す', 'Close and reopen'),
            to: { at: 'again', desk: read(step.desk, 'online') },
          },
        ],
      }
    case 'again':
      return {
        title: t('残った。でも、左だけ。', 'It stayed. Only on yours.'),
        line: t(
          '「あとで見たい」だけだと、\n誰のスマホか、AIに伝わらないね。',
          'We said “later”. We didn’t tell the AI\nwhose phone should show it.',
        ),
        picture: { kind: 'phones', view: 'reopen', desk: step.desk },
        actions: [
          {
            text: t('「別のスマホで」と伝える', 'Add “on another phone”'),
            to: { at: 'shared', desk: step.desk },
          },
        ],
      }
    case 'shared':
      return {
        speaker: 'ai',
        title: t('「ふたりのノートにしよう」', '“Share one notebook.”'),
        line: t(
          'ネット上の同じノートに、\nあなたが書いて、相手が読みます。',
          'You write in a shared notebook\non the internet. Yui reads it.',
        ),
        picture: { kind: 'robot' },
        actions: [
          {
            text: t('そのノート、どこにあるの？', 'Where is this notebook?'),
            to: { at: 'server', desk: step.desk },
          },
        ],
      }
    case 'server':
      return {
        title: t('ノートを預かるのは？', 'Who keeps the notebook?'),
        line: t(
          'サーバーというコンピューター。\n頼むと、記録を返してくれるよ。',
          'A computer called a server keeps the note\nand sends it back when asked.',
        ),
        picture: { kind: 'phones', view: 'server', desk: step.desk },
        actions: [
          {
            text: t('ノートに印を送る', 'Send the mark'),
            to: { at: 'sent', desk: send(step.desk) },
          },
          {
            text: t('AIにもっとやさしく聞く', 'Ask AI for a simpler example'),
            to: { at: 'plain', desk: step.desk },
          },
        ],
      }
    case 'plain':
      return {
        speaker: 'ai',
        title: t('「お店の伝言板みたい」', '“Like a café noticeboard.”'),
        line: t(
          'あなたが書いたメモを、\nあとでユイさんも見に来られます。',
          'You post a note there.\nYui can check the same board later.',
        ),
        picture: { kind: 'phones', view: 'server', desk: step.desk },
        actions: [
          {
            text: t('ノートに印を送る', 'Send the mark'),
            to: { at: 'sent', desk: send(step.desk) },
          },
        ],
      }
    case 'sent':
      return {
        title: t('ノートに届いた！', 'The notebook has it!'),
        line: t(
          'インターネットを通って、\n印がサーバーに届いたよ。',
          'Your mark travelled across the internet\nto the server.',
        ),
        picture: { kind: 'phones', view: 'send', desk: step.desk },
        actions: [
          {
            text: t('ユイさんのスマホで開く', 'Open it on Yui’s phone'),
            to: { at: 'seen', desk: read(step.desk, 'online') },
          },
          {
            text: t('ネットって何？', 'What is the internet?'),
            to: { at: 'internet', desk: step.desk },
          },
        ],
      }
    case 'internet':
      return {
        speaker: 'ai',
        title: t('「機械から、機械へ」', '“From device to device.”'),
        line: t(
          'インターネットは、世界中の機械が\n情報を送り合うしくみです。',
          'The internet connects devices so they\ncan exchange information worldwide.',
        ),
        picture: { kind: 'internet' },
        actions: [
          {
            text: t('ユイさんのスマホで開く', 'Open it on Yui’s phone'),
            to: { at: 'seen', desk: read(step.desk, 'online') },
          },
        ],
      }
    case 'seen':
      return {
        title: t('こっちにも「あげた」！', 'Now both screens say “Fed”!'),
        line: t(
          'ユイさんのスマホが、同じノートの\n印を読み取ったよ。',
          'Yui’s phone asked for the note.\nThe server sent back the mark.',
        ),
        picture: { kind: 'phones', view: 'fetch', desk: step.desk },
        actions: [
          {
            text: t('ユイさんの返事を見る', 'See Yui’s reply'),
            to: { at: 'thanks', desk: step.desk },
          },
        ],
      }
    case 'thanks':
      return {
        speaker: 'yui',
        title: t('「来る前にわかったよ！」', '“I saw it before my shift!”'),
        line: t(
          'またあげるところだった。\n私の画面も見てくれて、ありがとう。',
          'I nearly fed Mochi twice.\nThanks for checking my screen, too.',
        ),
        picture: { kind: 'smile' },
        actions: [
          {
            text: t('次は、電波のない時', 'Next, try losing signal'),
            to: experiment(step.desk, { place: 'train' }),
          },
          { text: t('今日はここまで', 'Finish for today'), to: { at: 'recap', job: 'sharing' } },
        ],
      }
  }
}
