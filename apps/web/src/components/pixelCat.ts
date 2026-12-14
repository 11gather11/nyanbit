import type { Mood, Toy } from '../lesson/types'

// Each character is one pixel. A dot is transparent.
export type Sprite = {
  readonly x: number
  readonly y: number
  readonly rows: readonly string[]
}

export const palette: Readonly<Record<string, string>> = {
  k: '#30233f',
  o: '#ff9951',
  O: '#d9682f',
  p: '#ff9d99',
  w: '#fff8e7',
  W: '#ffffff',
  r: '#ed6757',
  g: '#ffcb59',
  b: '#8fd3f0',
  d: '#3f86ad',
  s: '#9a734d',
  G: '#6dbb8a',
  D: '#2f7656',
  B: '#4f9fd1',
  y: '#d9d2e3',
  Y: '#9d93b0',
}

// The face is shared by the logo, the favicon and the full cat; eyes and mouth come from the mood.
export const face: Sprite = {
  x: 0,
  y: 0,
  rows: [
    '..kk.............kk..',
    '..kok...........kok..',
    '..kpokkkkkkkkkkkopk..',
    '..kpooooowwwwoooopk..',
    '..koooooowwwwoooook..',
    '.koooooowwwwwwoooook.',
    '.kwooowwwwwwwwwwoowk.',
    'kwwwwwwwwwwwwwwwwwwwk',
    'kwwwwwwwwwwwwwwwwwwwk',
    'kwwwwwwwwwwwwwwwwwwwk',
    'kwppwwwwwwwwwwwwwppwk',
    'kwwwwwwwwwwwwwwwwwwwk',
    '.kwwwwwwwwwwwwwwwwwk.',
    '..kkwwwwwwwwwwwwwkk..',
    '....kkkkkkkkkkkkk....',
  ],
}

export const moods: Readonly<Record<Mood, { readonly eyes: Sprite; readonly mouth: Sprite }>> = {
  open: {
    eyes: { x: 4, y: 8, rows: ['.kk.......kk.', '.kk.......kk.'] },
    mouth: { x: 7, y: 10, rows: ['...k...', '.k.k.k.', '..k.k..'] },
  },
  happy: {
    eyes: { x: 4, y: 8, rows: ['.kk.......kk.', 'k..k.....k..k'] },
    mouth: { x: 7, y: 10, rows: ['...k...', '.k.k.k.', '..k.k..'] },
  },
  wow: {
    eyes: { x: 4, y: 7, rows: ['.kW.......kW.', '.kk.......kk.', '.kk.......kk.'] },
    mouth: { x: 7, y: 10, rows: ['..kkk..', '..kpk..', '..kkk..'] },
  },
  hmm: {
    eyes: { x: 4, y: 8, rows: ['..........kk.', 'kkkk......kk.'] },
    mouth: { x: 7, y: 11, rows: ['..kkk..'] },
  },
}

// Drawn under the face, which is placed at faceOffset.
export const body: Sprite = {
  x: 0,
  y: 12,
  rows: [
    '........kkkkkkkkkkkk........',
    '........kooooooooook........',
    '........rrrrrrrrrrrr........',
    '........rrrrrggrrrrr........',
    '......kkkowwwggwwwok........',
    '......kooowwwwwwwwook.......',
    '......kooowwwwwwwwook.......',
    '......kooowwwwwwwwookkkkkkk.',
    '......kkkkwwwwwwwwkkkkkkk...',
    '....kkkkkkkkkkkkkkkkkkkkk...',
  ],
}

export const faceOffset = { x: 3, y: 0 } as const

// Two frames, so the tail taps instead of sliding.
export const tail: readonly [Sprite, Sprite] = [
  { x: 24, y: 14, rows: ['kkk', 'kok', 'kok', 'kok', 'kok'] },
  { x: 24, y: 15, rows: ['kkk', 'kok', 'kok', 'kok'] },
]

export const toys: Readonly<Record<Toy, Sprite>> = {
  wand: {
    x: 28,
    y: 6,
    rows: [
      '.......ss',
      '......s..',
      '......s..',
      '.....s...',
      '.....s...',
      '....s....',
      '....s....',
      '...s.....',
      '..kgk....',
      '.kpgpk...',
      'kppgppk..',
      '.kpgpk...',
      '.kpgpk...',
      '..kpk....',
      '...k.....',
    ],
  },
  yarn: {
    x: 27,
    y: 13,
    rows: [
      '.....kkkk..',
      '....kbdbbk.',
      '...kbbdbdbk',
      '...kdbbdbbk',
      '...kbdbbdbk',
      '...kbbdbbdk',
      '....kbbdbk.',
      'dd.d.kkkk..',
      '..d.d......',
    ],
  },
  ball: {
    x: 29,
    y: 15,
    rows: ['..kkk..', '.krrrk.', 'krWrrrk', 'kwwwwwk', 'krrrrrk', '.krrrk.', '..kkk..'],
  },
}

export type PixelRun = { readonly fill: string; readonly d: string }

// `colours` repaints some characters, such as the fur of a learner's own cat.
export function pixelPaths(
  sprite: Sprite,
  colours?: Readonly<Record<string, string>>,
): readonly PixelRun[] {
  const byColour = new Map<string, string[]>()
  sprite.rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const char = row[x] ?? '.'
      let end = x + 1
      while (row[end] === char) end++
      if (char !== '.') {
        const fill = colours?.[char] ?? palette[char]
        if (!fill) throw new Error(`Unknown pixel colour "${char}"`)
        const runs = byColour.get(fill) ?? []
        runs.push(`M${sprite.x + x} ${sprite.y + y}h${end - x}v1h${x - end}z`)
        byColour.set(fill, runs)
      }
      x = end
    }
  })
  return [...byColour].map(([fill, runs]) => ({ fill, d: runs.join('') }))
}

export function faceSprites(mood: Mood): readonly Sprite[] {
  const { eyes, mouth } = moods[mood]
  return [face, eyes, mouth]
}

export function faceIconSvg(): string {
  const paths = faceSprites('open')
    .flatMap((sprite) => pixelPaths(sprite))
    .map(({ fill, d }) => `<path fill="${fill}" d="${d}"/>`)
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -3 21 21" shape-rendering="crispEdges">${paths}</svg>`
}
