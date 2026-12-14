import type { Sprite } from '../components/pixelCat'

// Stable across releases: the learner's saved cat names these.
export const coats = ['ginger', 'cream', 'gray', 'chocolate', 'midnight', 'snow'] as const
export type Coat = (typeof coats)[number]

export const patterns = ['plain', 'tabby', 'patch', 'socks'] as const
export type Pattern = (typeof patterns)[number]

export const wears = ['bow', 'flower', 'scarf', 'glasses', 'beret', 'star', 'crown'] as const
export type Wear = (typeof wears)[number]

export const growths = ['kitten', 'young', 'adult'] as const
export type Growth = (typeof growths)[number]

export type Look = {
  readonly coat: Coat
  readonly pattern: Pattern
  readonly wear: Wear | undefined
  readonly growth: Growth
}

// The brand cat: what every page draws for a learner who has not made one.
export const defaultLook: Look = {
  coat: 'ginger',
  pattern: 'plain',
  wear: undefined,
  growth: 'adult',
}

// `o` is the fur, `O` its darker shade for patterns, `w` the light belly and blaze.
export const coatColours: Readonly<Record<Coat, Readonly<Record<'o' | 'O' | 'w', string>>>> = {
  ginger: { o: '#ff9951', O: '#d9682f', w: '#fff8e7' },
  cream: { o: '#f6d29b', O: '#cf9a55', w: '#fffaf0' },
  gray: { o: '#a9afc4', O: '#6c7390', w: '#f4f1fa' },
  chocolate: { o: '#a8714f', O: '#6e4229', w: '#f6e6d2' },
  midnight: { o: '#5b5585', O: '#3b3660', w: '#e9e4f5' },
  snow: { o: '#f4f0ea', O: '#c9bfb3', w: '#ffffff' },
}

// Whole-cat scale, so a kitten is plainly smaller than a grown cat at any size on screen.
export const growthScale: Readonly<Record<Growth, number>> = { kitten: 0.74, young: 0.87, adult: 1 }

type Overlay = { readonly face?: Sprite; readonly body?: Sprite }

// Face overlays are in face pixels; body overlays in whole-cat pixels. Both only paint over fur.
export const patternSprites: Readonly<Record<Pattern, Overlay>> = {
  plain: {},
  tabby: {
    face: {
      x: 0,
      y: 3,
      rows: ['.....O.O.....O.O.....', '....O.O.......O.O....', '...O..............O..'],
    },
    body: {
      x: 0,
      y: 13,
      rows: ['..........O..O..O', '', '', '', '........O..........O', '', '........O..........O'],
    },
  },
  patch: {
    face: {
      x: 12,
      y: 6,
      rows: ['OOOOOO', 'OOOOOO', 'OOOOOO', 'OOOOOO', '.OOOO'],
    },
    body: { x: 7, y: 17, rows: ['OOO', 'OOO', 'OOO'] },
  },
  socks: {
    body: { x: 7, y: 18, rows: ['www........ww', 'www........ww'] },
  },
}

// Drawn over the whole cat, after the face.
export const wearSprites: Readonly<Record<Wear, Sprite>> = {
  bow: { x: 6, y: 0, rows: ['rr.rr', 'rrkrr', 'rr.rr'] },
  flower: { x: 16, y: 1, rows: ['.p.', 'pgp', '.p.'] },
  scarf: {
    x: 8,
    y: 14,
    rows: ['BBBBBBBBBBBB', 'BdBBdBBdBBdB', '........BB', '........BB', '........dd'],
  },
  glasses: {
    x: 7,
    y: 7,
    rows: ['dddd.....dddd', 'd..ddddddd..d', 'd..d.....d..d', 'dddd.....dddd'],
  },
  beret: { x: 9, y: 0, rows: ['.....k', '..dddddd', '.dddddddddd'] },
  star: { x: 16, y: 1, rows: ['..g..', '.ggg.', 'ggggg', '.g.g.'] },
  crown: { x: 10, y: 0, rows: ['g..g..g', 'ggggggg', 'grggbgg'] },
}
