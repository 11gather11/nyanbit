import type { Mood, Toy } from '../lesson/types'
import {
  body,
  face,
  faceOffset,
  faceSprites,
  moods,
  pixelPaths,
  tail,
  toys,
  type Sprite,
} from './pixelCat'

type CatProps = {
  readonly label: string
  readonly mood: Mood
  // Shown on the collar tag. Undefined shows "?".
  readonly name: string | undefined
  readonly toy?: Toy | undefined
  // Changes whenever something the learner should notice changes, to replay the bounce.
  readonly pulseKey?: string
}

// Plate geometry in sprite pixels; the plate is centred under the face and body.
const tagCentre = 13.5
const tagTop = 23
const tagHeight = 5

export function Cat({ label, mood, name, toy, pulseKey }: CatProps) {
  const tagText = name ?? '?'
  const tagWidth = oddCeil(Math.max(7, textWidth(tagText) + 3))
  const tagLeft = tagCentre - tagWidth / 2
  const { eyes, mouth } = moods[mood]

  return (
    <svg
      className={`cat mood-${mood}`}
      viewBox="0 0 40 29"
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
    >
      <g className="cat-body" key={pulseKey}>
        <Pixels sprite={body} />
        <g className="cat-tail">
          <Pixels sprite={tail[0]} />
        </g>
        <g className="cat-tail alt">
          <Pixels sprite={tail[1]} />
        </g>
        <g transform={`translate(${faceOffset.x} ${faceOffset.y})`}>
          <Pixels sprite={face} />
          <g className={mood === 'open' ? 'cat-eyes blink' : 'cat-eyes'}>
            <Pixels sprite={eyes} />
          </g>
          <Pixels sprite={mouth} />
        </g>
      </g>
      <g className="cat-tag">
        <rect className="tag-plate" x={tagLeft} y={tagTop} width={tagWidth} height={tagHeight} />
        <rect
          className="tag-face"
          x={tagLeft + 0.6}
          y={tagTop + 0.6}
          width={tagWidth - 1.2}
          height={tagHeight - 1.2}
        />
        <text className="tag-text" x={tagCentre} y={tagTop + 3.45} textAnchor="middle">
          {tagText}
        </text>
      </g>
      {toy && (
        <g className="cat-toy" key={toy}>
          <Pixels sprite={toys[toy]} />
        </g>
      )}
    </svg>
  )
}

/** The cat's face alone, as the logo. */
export function CatFace({ className }: { readonly className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 21 15"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {faceSprites('open').map((sprite, i) => (
        <Pixels key={i} sprite={sprite} />
      ))}
    </svg>
  )
}

function Pixels({ sprite }: { readonly sprite: Sprite }) {
  return pixelPaths(sprite).map(({ fill, d }) => <path key={fill} fill={fill} d={d} />)
}

function textWidth(text: string): number {
  let width = 0
  for (const char of text) width += char.charCodeAt(0) < 0x2e80 ? 1.7 : 2.7
  return width
}

function oddCeil(value: number): number {
  const n = Math.ceil(value)
  return n % 2 === 1 ? n : n + 1
}
