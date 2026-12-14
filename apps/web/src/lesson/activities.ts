import { ui } from '../i18n'
import { skills, type SkillId } from './skills'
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
  readonly skills: readonly SkillId[]
}
type Unit = {
  readonly id: string
  readonly icon: Landmark
  readonly title: Text
  readonly enables: Text
  readonly lessons: readonly LessonInfo[]
}
type Course = {
  readonly id: string
  readonly title: Text
  readonly goal: Text
  readonly units: readonly Unit[]
}

const lifeWithCat = {
  id: 'life-with-cat',
  title: { ja: '猫と暮らそう', en: 'Life with a cat' },
  goal: { ja: '自分だけの猫育成ゲームを作る', en: 'Make your own cat-raising game' },
  units: [
    {
      id: 'give-orders',
      icon: 'meadow',
      title: { ja: '猫に指示を伝える', en: 'Tell the cat what to do' },
      enables: {
        ja: 'ボタンを押したら何がどの順番で起きるか、自分で決められる',
        en: 'Decide what happens, and in what order, when a button is pressed',
      },
      lessons: [
        {
          id: 'first-steps',
          name: { ja: '猫をなでる', en: 'Pet the cat' },
          code: 'none',
          minutes: 3,
          skills: ['input-output'],
        },
        {
          id: 'sequence',
          name: { ja: '順番を入れ替える', en: 'Swap the order' },
          code: 'none',
          minutes: 3,
          skills: ['order'],
        },
        {
          id: 'input-output',
          name: { ja: '猫への指示はどう伝わる？', en: 'How does a button reach the cat?' },
          code: 'none',
          minutes: 4,
          skills: ['input-output'],
        },
      ],
    },
    {
      id: 'remember',
      icon: 'hill',
      title: { ja: '猫のことを覚えておく', en: 'Remember things about the cat' },
      enables: {
        ja: '猫の名前やお腹の具合を覚えておき、あとで使える',
        en: 'Keep the cat’s name and hunger in mind and use them later',
      },
      lessons: [
        {
          id: 'state',
          name: {
            ja: '同じボタンで結果が変わるのはなぜ？',
            en: 'Why can the same button give different results?',
          },
          code: 'none',
          minutes: 4,
          skills: ['state'],
        },
        {
          id: 'save',
          name: { ja: 'アプリを開き直したら？', en: 'What survives reopening the app?' },
          code: 'none',
          minutes: 4,
          skills: ['saving', 'state'],
        },
        {
          id: 'variables',
          name: { ja: '変数で名前を変える', en: 'Rename with a variable' },
          code: 'read',
          minutes: 5,
          skills: ['variable', 'order'],
        },
        {
          id: 'practice',
          name: { ja: '1行書いてみる', en: 'Write one line' },
          code: 'write',
          minutes: 3,
          skills: ['variable'],
        },
        {
          id: 'playground',
          name: { ja: '名前を2回呼ぶ', en: 'Call the name twice' },
          code: 'write',
          minutes: 5,
          skills: ['variable', 'order', 'error'],
        },
      ],
    },
    {
      id: 'react',
      icon: 'trail',
      title: { ja: '猫の様子で動きを変える', en: 'Respond to how the cat is doing' },
      enables: {
        ja: '「お腹が空いているときだけ食べる」のようなルールを作れる',
        en: 'Write rules like “eat only when hungry”',
      },
      lessons: [
        {
          id: 'data-types',
          name: {
            ja: '名前・年齢・お腹の状態を見比べる',
            en: 'Compare a name, age and hunger flag',
          },
          code: 'write',
          minutes: 5,
          skills: ['data-type', 'variable'],
        },
        {
          id: 'conditions',
          name: { ja: 'お腹が空いたときだけご飯をあげる', en: 'Feed the cat only when hungry' },
          code: 'read',
          minutes: 5,
          skills: ['condition', 'data-type'],
        },
      ],
    },
    {
      id: 'repeat',
      icon: 'sea',
      title: { ja: '同じお世話をくり返す', en: 'Repeat the same care' },
      enables: {
        ja: 'なでる回数を決めたり、何日分も進めたりできる',
        en: 'Set how many times to pet, or play through many days',
      },
      lessons: [
        {
          id: 'loop-count',
          name: { ja: '回数を決めてなでる', en: 'Pet a set number of times' },
          code: 'none',
          minutes: 3,
          skills: ['loop'],
        },
        {
          id: 'loop-scope',
          name: { ja: 'ごろごろは何回？', en: 'How many purrs?' },
          code: 'read',
          minutes: 4,
          skills: ['loop', 'order'],
        },
        {
          id: 'loops',
          name: { ja: '猫を3回なでる', en: 'Pet the cat three times' },
          code: 'write',
          minutes: 5,
          skills: ['loop'],
        },
        {
          id: 'loop-notify',
          name: { ja: '通知を1回にする', en: 'Send one notice, not three' },
          code: 'read',
          minutes: 4,
          skills: ['loop', 'testing'],
        },
      ],
    },
    {
      id: 'many-cats',
      icon: 'town',
      title: { ja: '何匹でもお世話する', en: 'Look after any number of cats' },
      enables: {
        ja: 'お世話の手順をまとめ、猫ごとの名前や性格を持てる',
        en: 'Bundle care steps and give each cat its own name and personality',
      },
      lessons: [
        {
          id: 'functions',
          name: {
            ja: 'お世話の手順をひとまとめにする',
            en: 'Combine care steps into one function',
          },
          code: 'write',
          minutes: 6,
          skills: ['function'],
        },
        {
          id: 'arrays',
          name: { ja: '複数の猫をお世話する', en: 'Look after several cats' },
          code: 'write',
          minutes: 6,
          skills: ['array', 'loop'],
        },
        {
          id: 'objects',
          name: { ja: '猫ごとの名前や性格を管理する', en: 'Track each cat’s name and personality' },
          code: 'write',
          minutes: 6,
          skills: ['object', 'array'],
        },
      ],
    },
    {
      id: 'finish',
      icon: 'village',
      title: { ja: 'AIと確かめてゲームを仕上げる', en: 'Check with AI and finish the game' },
      enables: {
        ja: 'AIの提案を試してから採用し、自分で決めたルールのゲームを完成させる',
        en: 'Test AI suggestions before using them, and finish a game with rules you chose',
      },
      lessons: [
        {
          id: 'counterexample',
          name: { ja: 'AIの提案がうまくいかない場面を探す', en: 'Find a case the AI missed' },
          code: 'none',
          minutes: 5,
          skills: ['testing'],
        },
        {
          id: 'debugging',
          name: { ja: 'AIが書いた間違ったコードを直す', en: 'Fix a bug in AI-generated code' },
          code: 'write',
          minutes: 8,
          skills: ['debugging', 'testing', 'error'],
        },
        {
          id: 'cat-game',
          name: { ja: '自分だけの猫育成ゲームを作る', en: 'Build your own cat care game' },
          code: 'read',
          minutes: 15,
          skills: ['condition', 'state', 'testing'],
        },
      ],
    },
  ],
} as const satisfies Course

type Entry = (typeof lifeWithCat)['units'][number]['lessons'][number]
export type ActivityId = Entry['id']
export type Activity = Omit<LessonInfo, 'id'> & {
  readonly id: ActivityId
  readonly slug: Exclude<ActivityId, 'practice'>
  readonly anchor?: 'practice'
}

function activity(entry: Entry): Activity {
  return entry.id === 'practice'
    ? { ...entry, slug: 'variables', anchor: 'practice' }
    : { ...entry, slug: entry.id }
}

export const units = lifeWithCat.units.map(({ lessons, ...unit }, i) => ({
  ...unit,
  number: i + 1,
  lessons: lessons.map(activity),
}))
export type CourseUnit = (typeof units)[number]
export const course = { ...lifeWithCat, units }
export const activities = units.flatMap((unit) => unit.lessons)
export const activityIds = activities.map((entry) => entry.id)

export function findActivity(id: ActivityId): Activity {
  const found = activities.find((activity) => activity.id === id)
  if (!found) throw new Error(`No activity ${id}`)
  return found
}

export const finalProject = findActivity('cat-game')

export function unitOf(id: ActivityId): CourseUnit {
  const found = units.find((unit) => unit.lessons.some((lesson) => lesson.id === id))
  if (!found) throw new Error(`No unit for ${id}`)
  return found
}

export function unitLabel(locale: Locale, id: ActivityId): string {
  const { number, title } = unitOf(id)
  return ui[locale].unit(number, title[locale])
}

export const skillIndex = (Object.keys(skills) as SkillId[])
  .map((id) => ({
    id,
    name: skills[id],
    lessons: activities.filter((activity) => activity.skills.includes(id)),
    first: activities.findIndex((activity) => activity.skills.includes(id)),
  }))
  .filter((skill) => skill.first >= 0)
  .sort((a, b) => a.first - b.first)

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
