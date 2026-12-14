import { ui } from '../i18n'
import type { Locale } from './types'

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

type Text = Readonly<Record<Locale, string>>
type LessonInfo = {
  readonly id: string
  readonly name: Text
  readonly code: 'none' | 'read' | 'write'
  readonly minutes: number
}
type Chapter = {
  readonly icon: Landmark
  readonly title: Text
  readonly lessons: readonly LessonInfo[]
}

const curriculum = [
  {
    icon: 'meadow',
    title: { ja: 'コンピューターの仕組み', en: 'How computers work' },
    lessons: [
      {
        id: 'first-steps',
        name: { ja: '猫をなでる', en: 'Pet the cat' },
        code: 'none',
        minutes: 3,
      },
      {
        id: 'sequence',
        name: { ja: '順番を入れ替える', en: 'Swap the order' },
        code: 'none',
        minutes: 3,
      },
      {
        id: 'input-output',
        name: { ja: '猫への指示はどう伝わる？', en: 'How does a button reach the cat?' },
        code: 'none',
        minutes: 4,
      },
      {
        id: 'state',
        name: {
          ja: '同じボタンで結果が変わるのはなぜ？',
          en: 'Why can the same button give different results?',
        },
        code: 'none',
        minutes: 4,
      },
      {
        id: 'save',
        name: { ja: 'アプリを開き直したら？', en: 'What survives reopening the app?' },
        code: 'none',
        minutes: 4,
      },
    ],
  },
  {
    icon: 'forest',
    title: { ja: 'データの種類', en: 'Data types' },
    lessons: [
      {
        id: 'variables',
        name: { ja: '変数で名前を変える', en: 'Rename with a variable' },
        code: 'read',
        minutes: 5,
      },
      {
        id: 'practice',
        name: { ja: '1行書いてみる', en: 'Write one line' },
        code: 'write',
        minutes: 3,
      },
      {
        id: 'playground',
        name: { ja: '名前を2回呼ぶ', en: 'Call the name twice' },
        code: 'write',
        minutes: 5,
      },
      {
        id: 'data-types',
        name: { ja: '名前・年齢・お腹の状態を見比べる', en: 'Compare a name, age and hunger flag' },
        code: 'write',
        minutes: 5,
      },
    ],
  },
  {
    icon: 'trail',
    title: { ja: '条件分岐', en: 'Conditions' },
    lessons: [
      {
        id: 'conditions',
        name: { ja: 'お腹が空いたときだけご飯をあげる', en: 'Feed the cat only when hungry' },
        code: 'read',
        minutes: 5,
      },
    ],
  },
  {
    icon: 'sea',
    title: { ja: '繰り返し', en: 'Loops' },
    lessons: [
      {
        id: 'loops',
        name: { ja: '猫を3回なでる', en: 'Pet the cat three times' },
        code: 'write',
        minutes: 5,
      },
    ],
  },
  {
    icon: 'workshop',
    title: { ja: '関数', en: 'Functions' },
    lessons: [
      {
        id: 'functions',
        name: { ja: 'お世話の手順をひとまとめにする', en: 'Combine care steps into one function' },
        code: 'write',
        minutes: 6,
      },
    ],
  },
  {
    icon: 'town',
    title: { ja: '配列', en: 'Arrays' },
    lessons: [
      {
        id: 'arrays',
        name: { ja: '複数の猫をお世話する', en: 'Look after several cats' },
        code: 'write',
        minutes: 6,
      },
    ],
  },
  {
    icon: 'hill',
    title: { ja: 'オブジェクト', en: 'Objects' },
    lessons: [
      {
        id: 'objects',
        name: { ja: '猫ごとの名前や性格を管理する', en: 'Track each cat’s name and personality' },
        code: 'write',
        minutes: 6,
      },
    ],
  },
  {
    icon: 'lighthouse',
    title: { ja: 'デバッグ', en: 'Debugging' },
    lessons: [
      {
        id: 'counterexample',
        name: { ja: 'AIの提案がうまくいかない場面を探す', en: 'Find a case the AI missed' },
        code: 'none',
        minutes: 5,
      },
      {
        id: 'debugging',
        name: { ja: 'AIが書いた間違ったコードを直す', en: 'Fix a bug in AI-generated code' },
        code: 'write',
        minutes: 8,
      },
    ],
  },
  {
    icon: 'village',
    title: { ja: '卒業制作①', en: 'Final project 1' },
    lessons: [
      {
        id: 'cat-game',
        name: { ja: '自分だけの猫育成ゲームを作る', en: 'Build your own cat care game' },
        code: 'read',
        minutes: 15,
      },
    ],
  },
] as const satisfies readonly Chapter[]

type Entry = (typeof curriculum)[number]['lessons'][number]
export type ActivityId = Entry['id']
export type Activity = LessonInfo & {
  readonly id: ActivityId
  readonly slug: Exclude<ActivityId, 'practice'>
  readonly anchor?: 'practice'
}

function activity(entry: Entry): Activity {
  return entry.id === 'practice'
    ? { ...entry, slug: 'variables', anchor: 'practice' }
    : { ...entry, slug: entry.id }
}

export const courses = curriculum.map(({ icon, title, lessons }, i) => ({
  number: i + 1,
  icon,
  title,
  lessons: lessons.map(activity),
}))
export const activities = courses.flatMap((course) => course.lessons)
export const activityIds = activities.map((entry) => entry.id)

export function findActivity(id: ActivityId): Activity {
  const found = activities.find((activity) => activity.id === id)
  if (!found) throw new Error(`No activity ${id}`)
  return found
}

export function chapterOf(id: ActivityId): (typeof courses)[number] {
  const found = courses.find((course) => course.lessons.some((lesson) => lesson.id === id))
  if (!found) throw new Error(`No chapter for ${id}`)
  return found
}

export function chapterLabel(locale: Locale, id: ActivityId): string {
  const { number, title } = chapterOf(id)
  return ui[locale].chapter(number, title[locale])
}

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
