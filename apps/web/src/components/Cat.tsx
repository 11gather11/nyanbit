import { useCompanionState } from '../companion/hooks'
import {
  coatColours,
  defaultLook,
  growthScale,
  patternSprites,
  wearSprites,
  type Look,
} from '../companion/look'
import type { Mood, Toy } from '../lesson/types'
import { body, face, faceOffset, moods, pixelPaths, tail, toys, type Sprite } from './pixelCat'

type CatProps = {
  readonly label: string
  readonly mood: Mood
  // Shown on the collar tag. Undefined shows "?".
  readonly name: string | undefined
  readonly toy?: Toy | undefined
  // Changes whenever something the learner should notice changes, to replay the bounce.
  readonly pulseKey?: string
  // Undefined draws the learner's own cat when they made one, else the brand cat.
  readonly look?: Look | undefined
}

// Plate geometry in sprite pixels; the plate is centred under the face and body.
const tagCentre = 13.5
const tagTop = 23
const tagHeight = 5

// The point a smaller cat shrinks towards: its feet, so it still stands on the ground.
const feet = { x: 14, y: 22 } as const

export function Cat({ label, mood, name, toy, pulseKey, look: given }: CatProps) {
  const own = useCompanionState().look
  const look = given ?? own ?? defaultLook
  const tagText = name ?? '?'
  const tagWidth = oddCeil(Math.max(7, textWidth(tagText) + 3))
  const tagLeft = tagCentre - tagWidth / 2
  const { eyes, mouth } = moods[mood]
  const colours = coatColours[look.coat]
  const pattern = patternSprites[look.pattern]
  const scale = growthScale[look.growth]

  return (
    <svg
      className={`cat mood-${mood}`}
      viewBox="0 0 40 29"
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
      data-coat={look.coat}
      data-growth={look.growth}
    >
      <g
        transform={
          scale === 1
            ? undefined
            : `translate(${feet.x} ${feet.y}) scale(${scale}) translate(${-feet.x} ${-feet.y})`
        }
      >
        <g className="cat-body" key={pulseKey}>
          <Pixels sprite={body} colours={colours} />
          {pattern.body && <Pixels sprite={pattern.body} colours={colours} />}
          <g className="cat-tail">
            <Pixels sprite={tail[0]} colours={colours} />
          </g>
          <g className="cat-tail alt">
            <Pixels sprite={tail[1]} colours={colours} />
          </g>
          <g transform={`translate(${faceOffset.x} ${faceOffset.y})`}>
            <Pixels sprite={face} colours={colours} />
            {pattern.face && <Pixels sprite={pattern.face} colours={colours} />}
            <g className={mood === 'open' ? 'cat-eyes blink' : 'cat-eyes'}>
              <Pixels sprite={eyes} />
            </g>
            <Pixels sprite={mouth} />
          </g>
          {look.wear && (
            <g className="cat-wear" data-wear={look.wear}>
              <Pixels sprite={wearSprites[look.wear]} />
            </g>
          )}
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

/** The cat's face alone: the logo, which always keeps the brand look, or a learner's cat. */
export function CatFace({
  className,
  look = defaultLook,
  mood = 'open',
}: {
  readonly className?: string
  readonly look?: Look
  readonly mood?: Mood
}) {
  const colours = coatColours[look.coat]
  const pattern = patternSprites[look.pattern].face
  const { eyes, mouth } = moods[mood]
  return (
    <svg
      className={className}
      viewBox="0 0 21 15"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      data-coat={look.coat}
    >
      <Pixels sprite={face} colours={colours} />
      {pattern && <Pixels sprite={pattern} colours={colours} />}
      <Pixels sprite={eyes} />
      <Pixels sprite={mouth} />
      {look.wear && (
        <g transform={`translate(${-faceOffset.x} ${-faceOffset.y})`} data-wear={look.wear}>
          <Pixels sprite={wearSprites[look.wear]} />
        </g>
      )}
    </svg>
  )
}

function Pixels({
  sprite,
  colours,
}: {
  readonly sprite: Sprite
  readonly colours?: Readonly<Record<string, string>>
}) {
  return pixelPaths(sprite, colours).map(({ fill, d }) => <path key={fill} fill={fill} d={d} />)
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
