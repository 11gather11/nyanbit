import type { Locale } from './types'

export const skills = {
  'input-output': { ja: '入力と出力', en: 'Input and output' },
  order: { ja: '実行の順番', en: 'Order of steps' },
  state: { ja: '状態', en: 'State' },
  saving: { ja: '保存', en: 'Saving' },
  variable: { ja: '変数と代入', en: 'Variables and assignment' },
  'data-type': { ja: 'データの種類', en: 'Data types' },
  condition: { ja: '条件分岐（if）', en: 'Conditions (if)' },
  loop: { ja: '繰り返し（for）', en: 'Loops (for)' },
  function: { ja: '関数', en: 'Functions' },
  array: { ja: '配列', en: 'Arrays' },
  object: { ja: 'オブジェクト', en: 'Objects' },
  error: { ja: 'エラーを読む', en: 'Reading errors' },
  testing: { ja: '試す場面を選ぶ', en: 'Choosing cases to test' },
  debugging: { ja: 'デバッグ', en: 'Debugging' },
} as const satisfies Readonly<Record<string, Readonly<Record<Locale, string>>>>

export type SkillId = keyof typeof skills
