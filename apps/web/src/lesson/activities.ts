import type { Locale } from './types'

// Stable across locales and releases: saved progress is keyed by these.
export const activityIds = [
  'first-steps',
  'sequence',
  'variables',
  'practice',
  'playground',
] as const
export type ActivityId = (typeof activityIds)[number]

type Text = Readonly<Record<Locale, string>>

export type Activity = {
  readonly id: ActivityId
  readonly slug: 'first-steps' | 'sequence' | 'variables' | 'playground'
  // A section inside the page at `slug`, reached with a fragment.
  readonly anchor?: 'practice'
  readonly minutes: number
  readonly code: 'none' | 'read' | 'write'
  readonly name: Text
  // What the learner does to clear it, in their words, shown on the map.
  readonly clear: Text
}

export const landmarks = [
  'meadow',
  'hill',
  'trail',
  'forest',
  'sea',
  'town',
  'workshop',
  'lighthouse',
  'castle',
  'village',
] as const
export type Landmark = (typeof landmarks)[number]

export type Area = {
  readonly number: number
  readonly landmark: Landmark
  readonly place: Text
  readonly topic: Text
  readonly activities: readonly Activity[]
  // Not built yet: listed on the map, never linked or counted.
  readonly planned: readonly Text[]
}

// The curriculum's ten areas in order. The order of activities here is the recommended path.
export const areas: readonly Area[] = [
  {
    number: 0,
    landmark: 'meadow',
    place: { ja: 'はじまりの草原', en: 'Starter Meadow' },
    topic: { ja: 'まず動かす', en: 'Make it move' },
    activities: [
      {
        id: 'first-steps',
        slug: 'first-steps',
        minutes: 3,
        code: 'none',
        name: { ja: '猫をなでる', en: 'Pet the cat' },
        clear: {
          ja: 'ちがう動きを選んで、もう一度なでる',
          en: 'Pick a different reaction and pet again',
        },
      },
    ],
    planned: [],
  },
  {
    number: 1,
    landmark: 'hill',
    place: { ja: 'からくりの丘', en: 'Gadget Hill' },
    topic: { ja: 'コンピューターの仕組み', en: 'How computers work' },
    activities: [],
    planned: [
      { ja: '入力と出力を結ぶ', en: 'Connect input and output' },
      { ja: '今の状態を見る', en: 'Look at the current state' },
      { ja: '開き直す', en: 'Reopen the app' },
    ],
  },
  {
    number: 2,
    landmark: 'trail',
    place: { ja: 'てじゅんの小道', en: 'Step-by-step Trail' },
    topic: { ja: '手順を考える', en: 'Plan the steps' },
    activities: [
      {
        id: 'sequence',
        slug: 'sequence',
        minutes: 3,
        code: 'none',
        name: { ja: '順番を入れ替える', en: 'Swap the order' },
        clear: { ja: '名札が写った写真をとる', en: 'Take a photo that shows the tag' },
      },
    ],
    planned: [
      { ja: 'お世話を小さく分ける', en: 'Break care into small steps' },
      { ja: '場合を分ける', en: 'Handle different cases' },
    ],
  },
  {
    number: 3,
    landmark: 'forest',
    place: { ja: 'プログラミングの森', en: 'Code Forest' },
    topic: { ja: 'コードの基礎', en: 'Code basics' },
    activities: [
      {
        id: 'variables',
        slug: 'variables',
        minutes: 5,
        code: 'read',
        name: { ja: '変数で名前を変える', en: 'Rename with a variable' },
        clear: { ja: '最後のステップまで進む', en: 'Reach the last step' },
      },
      {
        id: 'practice',
        slug: 'variables',
        anchor: 'practice',
        minutes: 3,
        code: 'write',
        name: { ja: '1行書いてみる', en: 'Write one line' },
        clear: {
          ja: '目標の名前にした2行目を動かす',
          en: 'Run line 2 with the goal name',
        },
      },
      {
        id: 'playground',
        slug: 'playground',
        minutes: 5,
        code: 'write',
        name: { ja: '名前を2回呼ぶ', en: 'Call the name twice' },
        clear: {
          ja: 'コードを動かして「もち」「たま」の順に出力する',
          en: 'Run code that prints Mochi, then Tama',
        },
      },
    ],
    planned: [
      { ja: '条件分岐', en: 'Conditions' },
      { ja: '関数', en: 'Functions' },
      { ja: '配列と繰り返し', en: 'Arrays and loops' },
    ],
  },
  {
    number: 4,
    landmark: 'sea',
    place: { ja: 'つながりの海', en: 'Network Sea' },
    topic: { ja: 'インターネット', en: 'The internet' },
    activities: [],
    planned: [
      { ja: 'URL を開く', en: 'Open a URL' },
      { ja: '要求と応答を追う', en: 'Follow a request and its response' },
      { ja: '通信を切って試す', en: 'Try it offline' },
    ],
  },
  {
    number: 5,
    landmark: 'town',
    place: { ja: 'アプリの町', en: 'App Town' },
    topic: { ja: 'アプリの中身', en: 'Inside an app' },
    activities: [],
    planned: [
      { ja: '画面と状態', en: 'Screens and state' },
      { ja: '端末への保存', en: 'Saving on the device' },
      { ja: 'API とデータベース', en: 'APIs and databases' },
      { ja: '誰が何をできるか', en: 'Who can do what' },
    ],
  },
  {
    number: 6,
    landmark: 'workshop',
    place: { ja: '道具の工房', en: 'Tool Workshop' },
    topic: { ja: '開発の道具', en: 'Developer tools' },
    activities: [],
    planned: [
      { ja: 'ファイルを探す', en: 'Find a file' },
      { ja: 'ログを読む', en: 'Read the logs' },
      { ja: 'Git で差分を見る', en: 'See changes with Git' },
      { ja: '元に戻す', en: 'Undo a change' },
    ],
  },
  {
    number: 7,
    landmark: 'lighthouse',
    place: { ja: 'AIの灯台', en: 'AI Lighthouse' },
    topic: { ja: 'AI と作る', en: 'Build with AI' },
    activities: [],
    planned: [
      { ja: '期待する動きを伝える', en: 'Say what you expect' },
      { ja: '提案の前提を探す', en: 'Find what a suggestion assumes' },
      { ja: '反例を試す', en: 'Try a counterexample' },
    ],
  },
  {
    number: 8,
    landmark: 'castle',
    place: { ja: 'がんじょう城', en: 'Sturdy Castle' },
    topic: { ja: '壊れにくい設計', en: 'Sturdy design' },
    activities: [],
    planned: [
      { ja: '問題を再現する', en: 'Reproduce a problem' },
      { ja: 'テストに残す', en: 'Keep it as a test' },
      { ja: '同じ判断を一か所に集める', en: 'Decide it in one place' },
    ],
  },
  {
    number: 9,
    landmark: 'village',
    place: { ja: 'みんなの村', en: 'Home Village' },
    topic: { ja: '身近な問題を解く', en: 'Solve a real problem' },
    activities: [],
    planned: [
      { ja: '話を聞く', en: 'Listen' },
      { ja: '一つの機能を作る', en: 'Build one feature' },
      { ja: '使ってもらう', en: 'Watch someone use it' },
      { ja: '直す', en: 'Fix it' },
    ],
  },
]

export const activities: readonly Activity[] = areas.flatMap((area) => area.activities)

export function findActivity(id: ActivityId): Activity {
  const found = activities.find((activity) => activity.id === id)
  if (!found) throw new Error(`No activity ${id}`)
  return found
}

export function areaOf(id: ActivityId): Area {
  const found = areas.find((area) => area.activities.some((activity) => activity.id === id))
  if (!found) throw new Error(`Activity ${id} is in no area`)
  return found
}

// The next stop on the path, whatever the learner has cleared.
export function following(id: ActivityId): Activity | undefined {
  return activities[activities.findIndex((activity) => activity.id === id) + 1]
}

export function activityPath(activity: Activity, locale: Locale): string {
  const page = `/${locale}/lessons/${activity.slug}/`
  return activity.anchor ? `${page}#${activity.anchor}` : page
}

export function mapPath(locale: Locale): string {
  return `/${locale}/map/`
}

export type Completed = ReadonlySet<ActivityId>

// The first activity not cleared yet, in path order. Undefined once every built one is cleared.
export function recommended(completed: Completed): Activity | undefined {
  return activities.find((activity) => !completed.has(activity.id))
}

// Where to go after `current`: the next uncleared one further along, else any uncleared one.
export function nextAfter(current: ActivityId, completed: Completed): Activity | undefined {
  const at = activities.findIndex((activity) => activity.id === current)
  return (
    activities.slice(at + 1).find((activity) => !completed.has(activity.id)) ??
    activities.find((activity) => activity.id !== current && !completed.has(activity.id))
  )
}

export function clearedCount(completed: Completed): number {
  return activities.filter((activity) => completed.has(activity.id)).length
}
