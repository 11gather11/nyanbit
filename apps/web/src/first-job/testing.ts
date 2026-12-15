import { shop } from './orders'
import { read, ready, tryRule, type Desk, type Rule, type Signal, type Trials } from './record'
import type { Choice, Frame, Step, Translate } from './story'

type Test = {
  readonly place: 'test'
  readonly rule: Rule
  readonly trials: Trials
  readonly last?: Signal
}
export type Experiment =
  | { readonly place: 'train' | 'idea' | 'help' | 'choose' | 'impact' | 'done' }
  | { readonly place: 'review'; readonly trials: Trials }
  | Test
type TrialView = { readonly kind: 'trial'; readonly trials: Trials; readonly last?: Signal }
export type TestPicture =
  | TrialView
  | { readonly kind: 'testPlan' }
  | { readonly kind: 'program'; readonly trials: Trials }
  | { readonly kind: 'lost'; readonly desk: Desk }
export const experiment = (desk: Desk, scene: Experiment): Step => ({
  at: 'experiment',
  desk,
  scene,
})

export function testing(desk: Desk, scene: Experiment, t: Translate): Frame {
  const go = (text: string, next: Experiment): Choice => ({ text, to: experiment(desk, next) })
  const pick = (rule: Rule): Test => ({ place: 'test', rule, trials: {} })
  const start = go(t('自分で試す', 'Test it myself'), pick('guess'))
  const change = go(t('決め方を変える', 'Change the rule'), { place: 'choose' })
  const tryFrom = (state: Test, signal: Signal) =>
    go(
      signal === 'online'
        ? t('電波ありで開く', 'Open with signal')
        : t('電波なしで開く', 'Open without signal'),
      {
        ...state,
        last: signal,
        trials: tryRule(desk, state.rule, signal, state.trials),
      },
    )
  switch (scene.place) {
    case 'train':
      return {
        title: t('もし、電波がなかったら？', 'What if there’s no signal?'),
        picture: { kind: 'train' },
        line: t(
          'もちの朝ごはんはもう済んだよ。\nユイさんがトンネルでノートを開くと…',
          'Mochi has eaten. Yui opens the note\nwhile her train is in a tunnel.',
        ),
        actions: [go(t('AIに表示の案を聞く', 'Ask AI what to show'), { place: 'idea' })],
      }
    case 'idea':
      return {
        speaker: 'ai',
        title: t('「読めなければ、まだ」', '“If it won’t load, say Not yet.”'),
        picture: { kind: 'robot' },
        line: t(
          '印を読めたら「あげた」。\n読めなければ「まだ」と出します。',
          'Show “Fed” if the mark loads.\nIf it doesn’t, show “Not yet”.',
        ),
        actions: [start, go(t('AIに試し方を聞く', 'Ask AI how to test it'), { place: 'help' })],
      }
    case 'help':
      return {
        speaker: 'ai',
        title: t('「ひとつだけ変えてみて」', '“Change just one thing.”'),
        picture: { kind: 'testPlan' },
        line: t(
          '同じ印を、電波がある時と\nない時に読んでみましょう。',
          'Keep the same mark. Try reading it\nwith and without a signal.',
        ),
        actions: [start],
      }
    case 'test': {
      const picture: TrialView = {
        kind: 'trial',
        trials: scene.trials,
        ...(scene.last ? { last: scene.last } : {}),
      }
      if (!scene.last) {
        return {
          title: t('どちらから試す？', 'Which will you try first?'),
          picture,
          line:
            scene.rule === 'guess'
              ? t(
                  'サーバーには「あげた」の印。\n変えるのは電波だけ。',
                  'The server has the “Fed” mark.\nChange only the signal.',
                )
              : scene.rule === 'cautious'
                ? t(
                    '読めない時だけ「確認できない」。\n電波あり・なしで試そう。',
                    'Only say “Can’t check” if it won’t load.\nTry both cases.',
                  )
                : t(
                    'いつでも「確認できない」。\n電波あり・なしで試そう。',
                    'Always say “Can’t check”.\nTry both cases.',
                  ),
          actions: [tryFrom(scene, 'online'), tryFrom(scene, 'offline')],
        }
      }
      const next = tryFrom(scene, scene.last === 'online' ? 'offline' : 'online')
      if (scene.trials[scene.last] === 'notYet') {
        return {
          title: t('「まだ」って、本当？', '“Not yet.” Is that true?'),
          picture,
          line: t(
            'もちが食べた印は、\nサーバーに残っているよ。',
            'The server still has the mark.\nMochi already ate.',
          ),
          actions: [go(t('ユイさんの様子を見る', 'See what Yui would do'), { place: 'impact' })],
        }
      }
      if (scene.last === 'online' && scene.trials.online === 'unknown') {
        return {
          title: t('今度は、読めたのに。', 'But the mark did load.'),
          line: t(
            '電波がある時まで、\nユイさんは困ってしまう。',
            'Yui still has to ask, even\nwhen the signal is good.',
          ),
          picture,
          actions: [change],
        }
      }
      if (ready(scene.trials)) {
        return {
          title: t('両方とも、伝わる！', 'Both messages make sense!'),
          line: t(
            '読めたら「あげた」。\n読めなければ、決めつけない。',
            'If it loads, show “Fed”.\nIf it doesn’t, don’t guess.',
          ),
          picture,
          actions: [
            go(t('作った手順を見てみる', 'See the rule you made'), {
              place: 'review',
              trials: scene.trials,
            }),
          ],
        }
      }
      return {
        title:
          scene.last === 'online'
            ? t('「あげた」が見えた。', 'Yui sees “Fed”.')
            : t('「確認できない」と出た。', 'It says “Can’t check”.'),
        line:
          scene.last === 'online'
            ? t('電波がある時は、印を読めたね。', 'With a signal, the mark came through.')
            : t('読めない時は、そう伝えられたね。', 'Now Yui knows the note didn’t load.'),
        picture,
        actions: [next],
      }
    }
    case 'impact':
      return {
        speaker: 'yui',
        title: t('「じゃあ、私があげるね」', '“I’ll feed Mochi, then.”'),
        line: t(
          '待って、もう食べたよ。\n読めなかっただけなんだ。',
          'Wait, Mochi already ate!\nThe note just didn’t load.',
        ),
        picture: { kind: 'person' },
        actions: [change],
      }
    case 'choose':
      return {
        title: t('「確認できない」と出すのは？', 'When should it say “Can’t check”?'),
        line: t(
          'ユイさんが、次にどうするか\n決められるようにしよう。',
          'Help Yui decide what to do next.',
        ),
        picture: { kind: 'lost', desk: read(desk, 'offline') },
        actions: [
          go(t('いつでも', 'Every time'), pick('alwaysAsk')),
          go(t('読めなかった時だけ', 'Only if the note won’t load'), pick('cautious')),
        ],
      }
    case 'review':
      return {
        title: t('これも、プログラム。', 'That’s a program, too.'),
        line: t(
          'コンピューターがたどる手順です。\n条件で表示を変えました。',
          'A program gives instructions.\nYours picks a message based on what happened.',
        ),
        picture: { kind: 'program', trials: scene.trials },
        actions: [go(t('ユイさんに見せる', 'Show Yui'), { place: 'done' })],
      }
    case 'done':
      return {
        speaker: 'yui',
        title: t('「トンネルを出たら見るね」', '“I’ll check after the tunnel.”'),
        line: t(
          'すぐに決めなくていいって、\nこれならわかるよ。',
          'Now I know I should wait\nbefore I decide.',
        ),
        picture: { kind: 'smile' },
        actions: [
          { text: t('パンの相談を聞く', 'Help with the bread orders'), to: shop() },
          { text: t('今日はここまで', 'Finish for today'), to: { at: 'recap', job: 'signal' } },
        ],
      }
  }
}
