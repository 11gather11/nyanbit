import type { Locale } from '../lesson/types'
import type { AchievementId } from './achievements'
import type { NicknameResult } from './companion'
import type { Coat, Growth, Pattern, Wear } from './look'

type Achievement = { readonly name: string; readonly how: string }

export type CompanionText = {
  readonly title: string
  readonly emptyLead: string
  readonly create: string
  readonly edit: string
  readonly yours: (name: string) => string
  readonly growth: Readonly<Record<Growth, string>>
  readonly toGrow: (n: number, next: string) => string
  readonly grown: string
  readonly achievementsTitle: (earned: number, total: number) => string
  readonly achievements: Readonly<Record<AchievementId, Achievement>>
  readonly reward: (wear: string) => string
  readonly next: (how: string) => string
  readonly allEarned: string
  readonly earned: string
  readonly locked: string
  readonly editorTitle: string
  readonly nameLabel: string
  readonly nameHelp: string
  readonly nameCount: (n: number, limit: number) => string
  readonly nameError: Readonly<Record<Extract<NicknameResult, { ok: false }>['reason'], string>>
  readonly coatLegend: string
  readonly coats: Readonly<Record<Coat, string>>
  readonly patternLegend: string
  readonly patterns: Readonly<Record<Pattern, string>>
  readonly wearLegend: string
  readonly noWear: string
  readonly wears: Readonly<Record<Wear, string>>
  readonly preview: (name: string) => string
  readonly save: string
  readonly cancel: string
  readonly nickLabel: string
  readonly here: (name: string) => string
  readonly cheer: (name: string | undefined) => string
  readonly gained: (names: string) => string
  readonly withReward: (achievement: string, wear: string) => string
  readonly fixed: string
  readonly fixedLead: string
}

export type SoundText = {
  readonly sfxVolume: string
  readonly music: string
  readonly musicVolume: string
  readonly musicNote: string
}

export const companionText: Record<Locale, CompanionText> = {
  ja: {
    title: 'あなたの猫',
    emptyLead: '名前と毛の色を決めて、いっしょに旅する猫をつくろう。つくらなくても全部遊べるよ。',
    create: '猫をつくる',
    edit: '見た目を変える',
    yours: (name) => `あなたの猫「${name}」`,
    growth: { kitten: 'こねこ', young: 'わかねこ', adult: 'おとなねこ' },
    toGrow: (n, next) => `あと${n}つクリアで${next}に育つよ`,
    grown: 'りっぱなおとなねこに育ったよ',
    achievementsTitle: (e, t) => `実績 ${e}/${t}`,
    achievements: {
      owner: { name: '猫の飼い主', how: '自分の猫をつくる' },
      firstClear: { name: 'はじめの一歩', how: 'どれか1つクリアする' },
      growing: { name: 'すくすく育つ', how: '2つクリアする' },
      codeReader: { name: 'コードを読んだ', how: 'コードを読むレッスンをクリアする' },
      codeWriter: { name: 'コードを書いた', how: '自分でコードを書くレッスンをクリアする' },
      bugFixer: {
        name: 'はじめてのバグ修正',
        how: 'コードを動かしてエラーが出たら、直してもう一度動かす。または、AIのコードを直す課題をクリアする',
      },
      grown: { name: 'おとなねこ', how: '5つクリアする' },
    },
    reward: (wear) => `ごほうび：${wear}`,
    next: (how) => `つぎの目標：${how}`,
    allEarned: '実績をぜんぶ集めたよ！',
    earned: '達成',
    locked: 'まだ',
    editorTitle: '猫をえらぶ',
    nameLabel: '呼び名',
    nameHelp:
      '本名や学校名は入れないでね。この端末の中だけに保存され、AIへの文章やコードには入りません。',
    nameCount: (n, l) => `${n}/${l}文字`,
    nameError: { empty: '呼び名を1文字以上入れてね', tooLong: '8文字までにしてね' },
    coatLegend: '毛の色',
    coats: {
      ginger: 'みかん',
      cream: 'クリーム',
      gray: 'グレー',
      chocolate: 'チョコ',
      midnight: 'よぞら',
      snow: 'ゆき',
    },
    patternLegend: 'もよう',
    patterns: { plain: 'なし', tabby: 'しましま', patch: 'ぶち', socks: 'くつした' },
    wearLegend: 'つけるもの',
    noWear: 'なし',
    wears: {
      bow: 'リボン',
      flower: 'お花',
      scarf: 'マフラー',
      glasses: 'めがね',
      beret: 'ベレー帽',
      star: 'ほしピン',
      crown: 'おうかん',
    },
    preview: (name) => `${name}の見た目`,
    save: '保存する',
    cancel: 'やめる',
    nickLabel: 'あなたの猫：',
    here: (name) => `${name}はここ`,
    cheer: (name) => (name ? `${name}もおおよろこび！` : '猫もおおよろこび！'),
    gained: (names) => `新しく手に入れた：${names}`,
    withReward: (a, w) => `${a}（${w}）`,
    fixed: '実績「はじめてのバグ修正」',
    fixedLead: 'エラーを読んで、コードを直して、動くことを確かめたね。ほしピンを手に入れたよ。',
  },
  en: {
    title: 'Your cat',
    emptyLead:
      'Pick a name and a coat, and make a cat to travel with. Everything works without one too.',
    create: 'Make your cat',
    edit: 'Change look',
    yours: (name) => `Your cat, ${name}`,
    growth: { kitten: 'Kitten', young: 'Young cat', adult: 'Grown cat' },
    toGrow: (n, next) => `${n} more to clear until it grows into a ${next.toLowerCase()}`,
    grown: 'All grown up',
    achievementsTitle: (e, t) => `Achievements ${e}/${t}`,
    achievements: {
      owner: { name: 'Cat owner', how: 'Make your own cat' },
      firstClear: { name: 'First step', how: 'Clear any one activity' },
      growing: { name: 'Growing up', how: 'Clear two activities' },
      codeReader: { name: 'Read code', how: 'Clear a lesson where you read code' },
      codeWriter: { name: 'Wrote code', how: 'Clear a lesson where you write code yourself' },
      bugFixer: {
        name: 'First bug fix',
        how: 'Fix an error and run the code again, or complete the AI debugging exercise',
      },
      grown: { name: 'Grown cat', how: 'Clear five activities' },
    },
    reward: (wear) => `Reward: ${wear}`,
    next: (how) => `Next goal: ${how}`,
    allEarned: 'You have every achievement!',
    earned: 'Earned',
    locked: 'Not yet',
    editorTitle: 'Choose your cat',
    nameLabel: 'Nickname',
    nameHelp:
      'Not your real name or school. It stays on this device and never goes into AI text or code.',
    nameCount: (n, l) => `${n}/${l} characters`,
    nameError: { empty: 'Enter at least one character', tooLong: 'Use up to 8 characters' },
    coatLegend: 'Coat',
    coats: {
      ginger: 'Ginger',
      cream: 'Cream',
      gray: 'Gray',
      chocolate: 'Chocolate',
      midnight: 'Midnight',
      snow: 'Snow',
    },
    patternLegend: 'Pattern',
    patterns: { plain: 'None', tabby: 'Tabby', patch: 'Patch', socks: 'Socks' },
    wearLegend: 'Wear',
    noWear: 'Nothing',
    wears: {
      bow: 'Bow',
      flower: 'Flower',
      scarf: 'Scarf',
      glasses: 'Glasses',
      beret: 'Beret',
      star: 'Star pin',
      crown: 'Crown',
    },
    preview: (name) => `How ${name} looks`,
    save: 'Save',
    cancel: 'Cancel',
    nickLabel: 'Your cat: ',
    here: (name) => `${name} is here`,
    cheer: (name) => (name ? `${name} is thrilled!` : 'The cat is thrilled!'),
    gained: (names) => `New: ${names}`,
    withReward: (a, w) => `${a} (${w})`,
    fixed: 'Achievement: First bug fix',
    fixedLead: 'You read the error, fixed the code and saw it run. You got the star pin.',
  },
}

export const soundText: Record<Locale, SoundText> = {
  ja: {
    sfxVolume: '効果音の大きさ',
    music: 'BGMを流す',
    musicVolume: 'BGMの大きさ',
    musicNote: 'BGMは最初はオフ。音はこの端末の中で作っています。',
  },
  en: {
    sfxVolume: 'Sound volume',
    music: 'Play music',
    musicVolume: 'Music volume',
    musicNote: 'Music starts off. All sound is made on this device.',
  },
}
