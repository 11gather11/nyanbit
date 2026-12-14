import { pixelPaths, type Sprite } from '../components/pixelCat'

// 12×12 sprites in the cat's palette, for the gadgets the experiments are built from.
const icons = {
  photo: [
    '............',
    'kkkkkkkkkkkk',
    'kWWWWWWWWWWk',
    'kWbbbbbbggWk',
    'kWbbbbbbggWk',
    'kWbbbbGbbbWk',
    'kWbbbGGGbbWk',
    'kWbbGGGGGbWk',
    'kWGGGGGGGGWk',
    'kWWWWWWWWWWk',
    'kkkkkkkkkkkk',
    '............',
  ],
  bell: [
    '.....kk.....',
    '....kggk....',
    '...kggggk...',
    '..kgggWggk..',
    '..kgggWggk..',
    '..kggggggk..',
    '..kggggggk..',
    '.kggggggggk.',
    'kggggggggggk',
    'kkkkkkkkkkkk',
    '.....kk.....',
    '............',
  ],
  lever: [
    '..........kk',
    '.........krk',
    '........kkk.',
    '.......kk...',
    '......kk....',
    '.....kk.....',
    '....kk......',
    '...kk.......',
    '.kkkkkkkk...',
    '.kYYYYYYk...',
    '.kYyyyyYk...',
    '.kkkkkkkk...',
  ],
  lampOn: [
    '...g....g...',
    '....kkkk....',
    '.g.kWggWk.g.',
    '...kggggk...',
    '...kggggk...',
    '....kggk....',
    '....kggk....',
    '.....kk.....',
    '....kYYk....',
    '....kYYk....',
    '.....kk.....',
    '............',
  ],
  lampOff: [
    '............',
    '....kkkk....',
    '...kwyywk...',
    '...kyyyyk...',
    '...kyyyyk...',
    '....kyyk....',
    '....kyyk....',
    '.....kk.....',
    '....kYYk....',
    '....kYYk....',
    '.....kk.....',
    '............',
  ],
  speaker: [
    '............',
    '.....kk.....',
    '....kYk..k..',
    '.kkkYyk...k.',
    '.kyyyyk.k.k.',
    '.kyyyyk.k.k.',
    '.kyyyyk.k.k.',
    '.kkkYyk...k.',
    '....kYk..k..',
    '.....kk.....',
    '............',
    '............',
  ],
  disk: [
    'kkkkkkkkkkkk',
    'kBBkWWWWkBBk',
    'kBBkWWkWkBBk',
    'kBBkWWWWkBBk',
    'kBBkkkkkkBBk',
    'kBBBBBBBBBBk',
    'kBkkkkkkkkBk',
    'kBkwwwwwwkBk',
    'kBkwkkkkwkBk',
    'kBkwwwwwwkBk',
    'kBkwwwwwwkBk',
    'kkkkkkkkkkkk',
  ],
  bowl: [
    '............',
    '............',
    '............',
    '...o.s.o.s..',
    '..sosososo..',
    'kkkkkkkkkkkk',
    'krrrrrrrrrrk',
    '.krrWrrrrrk.',
    '.krrrrrrrrk.',
    '..krrrrrrk..',
    '...kkkkkk...',
    '............',
  ],
  rain: [
    '............',
    '....kkkk....',
    '..kkyyyykk..',
    '.kyyyyyyyyk.',
    'kyyyyyyyyyyk',
    'kyyyyyyyyyyk',
    '.kkkkkkkkkk.',
    '..B...B...B.',
    '.B...B...B..',
    '...B...B....',
    '..B...B...B.',
    '............',
  ],
  sun: [
    '.....g......',
    '..g..g..g...',
    '...kkkkk....',
    '..kgggggk...',
    'gkgggggggkg.',
    '.kgggggggk..',
    '.kgggggggk..',
    '..kgggggk...',
    '...kkkkk....',
    '..g..g..g...',
    '.....g......',
    '............',
  ],
  robot: [
    '.....kk.....',
    '.....kg.....',
    '..kkkkkkkk..',
    '..kyyyyyyk..',
    '..kyBkkByk..',
    '..kyyyyyyk..',
    '..kykkkkyk..',
    '..kyyyyyyk..',
    '..kkkkkkkk..',
    '...kYYYYk...',
    '..kYYYYYYk..',
    '..kkkkkkkk..',
  ],
  jar: [
    '..kkkkkkkk..',
    '..kssssssk..',
    '..kkkkkkkk..',
    '..kbbbbbbk..',
    '.kbbbbbbbbk.',
    '.kbWbbbbbbk.',
    '.kbbbbbbbbk.',
    '.kbbbbbbbbk.',
    '.kbbbbbbbbk.',
    '.kbbbbbbbbk.',
    '..kbbbbbbk..',
    '...kkkkkk...',
  ],
} as const satisfies Readonly<Record<string, readonly string[]>>

export type IconName = keyof typeof icons

const snack: readonly string[] = ['ooo', 'oro']
// Where each snack sits in the jar, bottom first.
const snackSpots = [
  { x: 3, y: 8 },
  { x: 6, y: 6 },
  { x: 3, y: 4 },
] as const

export function PixelIcon({
  name,
  snacks = 0,
  className,
}: {
  readonly name: IconName
  // Only for the jar: how many snacks are drawn inside.
  readonly snacks?: number
  readonly className?: string
}) {
  const layers: Sprite[] = [
    { x: 0, y: 0, rows: icons[name] },
    ...snackSpots.slice(0, snacks).map((spot) => ({ ...spot, rows: snack })),
  ]
  return (
    <svg
      className={className ? `xp-icon ${className}` : 'xp-icon'}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {layers.map((sprite, i) => (
        <g key={i}>
          {pixelPaths(sprite).map(({ fill, d }) => (
            <path key={fill} fill={fill} d={d} />
          ))}
        </g>
      ))}
    </svg>
  )
}
