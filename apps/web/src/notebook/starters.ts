import type { Locale } from '../lesson/types'
import type { Notebook } from './model'

export const notebookPath = (locale: Locale) => `/${locale}/notebook/`

export function notebook(title: string, stamp: string, names: readonly string[]): Notebook {
  return {
    title,
    stamp,
    items: names.map((name, index) => ({ id: index + 1, name, marked: false })),
    hideMarked: true,
  }
}

export const starters = {
  ja: {
    bag: notebook('明日の持ちもの', '入れた', ['すいとう', 'タオル']),
    plant: notebook('朝の水やり', '水をあげた', ['ミント', 'トマト']),
    blank: notebook('わたしのメモ', 'できた', []),
  },
  en: {
    bag: notebook('Packing for tomorrow', 'Packed', ['Water bottle', 'Towel']),
    plant: notebook('Morning watering', 'Watered', ['Mint', 'Tomato']),
    blank: notebook('My list', 'Done', []),
  },
} satisfies Record<Locale, Record<string, Notebook>>
