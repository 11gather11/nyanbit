import type { Landmark as LandmarkId } from '../lesson/activities'
import { pixelPaths, type Sprite } from './pixelCat'

// One 12×12 sprite per map area.
const sprites: Readonly<Record<LandmarkId, readonly string[]>> = {
  meadow: [
    '....rrr.....',
    '...rrgrr....',
    '...rgggr....',
    '...rrgrr....',
    '....rrr.....',
    '.....D......',
    '..GG.D......',
    '...GGD..GG..',
    '.....DGGG...',
    '.....D......',
    'GGGGGGGGGGGG',
    'DDDDDDDDDDDD',
  ],
  hill: [
    '............',
    'kkkkkkkkkkkk',
    'kbbbbbbbbbbk',
    'kbWbbbbbbbbk',
    'kbbkbbbbbbbk',
    'kbbbkbbbbbbk',
    'kbbkbbkkkbbk',
    'kbbbbbbbbbbk',
    'kkkkkkkkkkkk',
    '.....kk.....',
    '...kkkkkk...',
    '............',
  ],
  trail: [
    '....kk......',
    'kkkkkkkkkk..',
    'kgggggggggk.',
    'kgkkgkkggggk',
    'kgggggggggk.',
    'kkkkkkkkkk..',
    '....ss......',
    '....ss......',
    '....ss......',
    '..GGssGG....',
    'GGGGGGGGGGGG',
    'DDDDDDDDDDDD',
  ],
  forest: [
    '.....kk.....',
    '....kGGk....',
    '...kGGGGk...',
    '..kGGDGGGk..',
    '..kGGGGGDk..',
    '.kGDGGGGGGk.',
    '.kGGGGDGGGk.',
    'kGGGGGGGGGGk',
    '.kkkksskkkk.',
    '....kssk....',
    '....kssk....',
    'GGGGGGGGGGGG',
  ],
  sea: [
    '.....k......',
    '.....kW.....',
    '.....kWW....',
    '.....kWWW...',
    '.....kWWWW..',
    '.....k......',
    '.kkkkkkkkkk.',
    '.kssssssssk.',
    '..kssssssk..',
    'BBBkkkkkkBBB',
    'bBBBbBBBbBBB',
    'BBbBBBbBBBbB',
  ],
  town: [
    '.....kk.....',
    '....krrk....',
    '...krrrrk...',
    '..krrrrrrk..',
    '.krrrrrrrrk.',
    'kkkkkkkkkkkk',
    '.kwwwwwwwwk.',
    '.kwbbwwbbwk.',
    '.kwbbwwbbwk.',
    '.kwwkkkkwwk.',
    '.kwwksskwwk.',
    '.kkkksskkkk.',
  ],
  workshop: [
    '............',
    '.kkkkkkk....',
    '.kYYYYYYk...',
    '.kYyyyyYYk..',
    '.kkkkkkkkk..',
    '....kssk....',
    '....kssk....',
    '....kssk....',
    '....kssk....',
    '....kssk....',
    '....kkkk....',
    '............',
  ],
  lighthouse: [
    '.....kk.....',
    '....kggk....',
    '...kkkkkk...',
    '...kgWgWk...',
    '...kkkkkk...',
    '...krrrrk...',
    '...kwwwwk...',
    '..krrrrrrk..',
    '..kwwwwwwk..',
    '..krrrrrrk..',
    '.kkkkkkkkkk.',
    'BBBBBBBBBBBB',
  ],
  castle: [
    'k.k.k..k.k.k',
    'kkkkk..kkkkk',
    'kyyyk..kyyyk',
    'kyyykkkkyyyk',
    'kyyyyyyyyyyk',
    'kyykyyyykyyk',
    'kyyyyyyyyyyk',
    'kyyyykkyyyyk',
    'kyyyksskyyyk',
    'kyyyksskyyyk',
    'kkkkkkkkkkkk',
    'GGGGGGGGGGGG',
  ],
  village: [
    '.k..........',
    '.krrrrrrrr..',
    '.krrWrWrrrr.',
    '.krrWWWrrr..',
    '.krrrWrrrrr.',
    '.krrrrrrrr..',
    '.k..........',
    '.k..........',
    '.k..........',
    '.k..........',
    'GkGGGGGGGGGG',
    'DDDDDDDDDDDD',
  ],
}

export function Landmark({ id }: { readonly id: LandmarkId }) {
  const sprite: Sprite = { x: 0, y: 0, rows: sprites[id] }
  return (
    <svg
      className="landmark"
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {pixelPaths(sprite).map(({ fill, d }) => (
        <path key={fill} fill={fill} d={d} />
      ))}
    </svg>
  )
}

// Three stars that pop out when something is cleared; still and visible when motion is off.
export function PixelStars() {
  const star: readonly string[] = ['..g..', '.ggg.', 'ggggg', '.ggg.', '.g.g.']
  return (
    <svg
      className="pixel-stars"
      viewBox="0 0 23 9"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {[0, 9, 18].map((x, i) => (
        <g key={x} className={`star star-${i}`}>
          {pixelPaths({ x, y: i === 1 ? 0 : 4, rows: star }).map(({ fill, d }) => (
            <path key={fill} fill={fill} d={d} />
          ))}
        </g>
      ))}
    </svg>
  )
}
