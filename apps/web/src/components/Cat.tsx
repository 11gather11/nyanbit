import { useId } from 'react'

import type { Mood, Toy } from '../lesson/types'

type CatProps = {
  readonly label: string
  readonly mood: Mood
  // Shown on the collar tag. Undefined shows "?".
  readonly name: string | undefined
  readonly toy?: Toy | undefined
  // Changes whenever something the learner should notice changes, to replay the bounce.
  readonly pulseKey?: string
}

export function Cat({ label, mood, name, toy, pulseKey }: CatProps) {
  const id = useId().replace(/[^\w-]/g, '')
  const tagText = name ?? '?'
  const tagWidth = Math.max(56, textWidth(tagText) + 28)

  return (
    <svg className={`cat mood-${mood}`} viewBox="0 0 320 260" role="img" aria-label={label}>
      <defs>
        <filter id={`${id}-wobble`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="2.4" />
        </filter>
        <clipPath id={`${id}-head`}>
          <ellipse cx="120" cy="98" rx="60" ry="49" />
        </clipPath>
      </defs>
      <ellipse className="cat-shadow" cx="150" cy="236" rx="120" ry="10" />
      <g className="cat-body" key={pulseKey}>
        <g filter={`url(#${id}-wobble)`}>
          <g className="cat-tail">
            <path
              className="tail-out"
              d="M160 208 C205 206 214 170 200 140 C194 127 200 112 212 108"
            />
            <path
              className="tail-in"
              d="M160 208 C205 206 214 170 200 140 C194 127 200 112 212 108"
            />
            <path className="tail-tip" d="M201 128 C197 118 203 110 212 108" />
          </g>
          <path className="fur" d="M72 218 C60 176 78 136 120 134 C162 136 180 176 168 218 Z" />
          <path className="belly" d="M100 216 C94 190 104 168 120 166 C136 168 146 190 140 216 Z" />
          <ellipse className="fur" cx="100" cy="216" rx="16" ry="10" />
          <ellipse className="fur" cx="140" cy="216" rx="16" ry="10" />
          <path className="line" d="M95 220 v-5 M104 220 v-5 M135 220 v-5 M144 220 v-5" />
          <g className="ear ear-l">
            <path className="fur" d="M70 84 L66 36 L108 58 Z" />
            <path className="ear-in" d="M75 72 L73 48 L97 61 Z" />
          </g>
          <g className="ear ear-r">
            <path className="fur" d="M170 84 L174 36 L132 58 Z" />
            <path className="ear-in" d="M165 72 L167 48 L143 61 Z" />
          </g>
          <ellipse className="fur" cx="120" cy="98" rx="60" ry="49" />
          <g clipPath={`url(#${id}-head)`}>
            <path
              className="patch"
              d="M52 70 C70 40 112 40 118 60 C124 78 98 86 84 80 C72 76 62 92 52 96 Z"
            />
          </g>
          <ellipse className="fur-line" cx="120" cy="98" rx="60" ry="49" />
          <g className="cheeks">
            <ellipse cx="84" cy="118" rx="10" ry="6" />
            <ellipse cx="156" cy="118" rx="10" ry="6" />
          </g>
          <Face mood={mood} />
          <path className="collar-out" d="M80 142 Q120 162 160 142" />
          <path className="collar" d="M80 142 Q120 162 160 142" />
        </g>
        <g className="cat-tag">
          <circle className="tag-ring" cx="120" cy="156" r="4" />
          <rect
            className="tag-plate"
            x={120 - tagWidth / 2}
            y="160"
            width={tagWidth}
            height="30"
            rx="10"
          />
          <text className="tag-text" x="120" y="180.5" textAnchor="middle">
            {tagText}
          </text>
        </g>
      </g>
      {toy && (
        <g className="cat-toy" key={toy} filter={`url(#${id}-wobble)`}>
          <ToyShape toy={toy} />
        </g>
      )}
    </svg>
  )
}

function Face({ mood }: { readonly mood: Mood }) {
  return (
    <g className="face">
      {mood === 'open' && (
        <g className="eyes-open">
          <ellipse className="ink" cx="97" cy="99" rx="7" ry="9" />
          <circle className="shine" cx="99.5" cy="95.5" r="2.6" />
          <ellipse className="ink" cx="143" cy="99" rx="7" ry="9" />
          <circle className="shine" cx="145.5" cy="95.5" r="2.6" />
        </g>
      )}
      {mood === 'happy' && (
        <path className="line thick" d="M88 101 Q97 89 106 101 M134 101 Q143 89 152 101" />
      )}
      {mood === 'wow' && (
        <g>
          <circle className="ink" cx="97" cy="98" r="10.5" />
          <circle className="shine" cx="100.5" cy="93.5" r="3.6" />
          <circle className="shine" cx="93" cy="102" r="1.6" />
          <circle className="ink" cx="143" cy="98" r="10.5" />
          <circle className="shine" cx="146.5" cy="93.5" r="3.6" />
          <circle className="shine" cx="139" cy="102" r="1.6" />
        </g>
      )}
      {mood === 'hmm' && (
        <g>
          <path className="line thick" d="M88 99 L106 99" />
          <ellipse className="ink" cx="143" cy="99" rx="6" ry="8" />
          <circle className="shine" cx="145" cy="96" r="2.2" />
          <path className="line" d="M84 84 L104 88 M136 86 L154 82" />
        </g>
      )}
      <path className="nose" d="M114 110 Q120 106 126 110 Q121 117 120 117 Q119 117 114 110 Z" />
      {mood === 'wow' ? (
        <path
          className="mouth-open"
          d="M110 120 Q120 118 130 120 Q128 136 120 136 Q112 136 110 120 Z"
        />
      ) : mood === 'hmm' ? (
        <path className="line" d="M114 124 Q120 121 126 124" />
      ) : (
        <path className="line" d="M108 120 Q114 127 120 119 Q126 127 132 120" />
      )}
      <path
        className="line whisker"
        d="M58 104 L80 108 M56 116 L79 114 M182 104 L160 108 M184 116 L161 114"
      />
    </g>
  )
}

function ToyShape({ toy }: { readonly toy: Toy }) {
  switch (toy) {
    case 'wand':
      return (
        <g>
          <path className="toy-stick" d="M312 60 C290 90 266 128 252 168" />
          <path
            className="toy-feather"
            d="M252 168 C236 176 230 196 238 214 C250 200 262 188 252 168 Z"
          />
          <path
            className="toy-feather alt"
            d="M252 168 C268 178 272 198 262 214 C252 200 246 186 252 168 Z"
          />
          <path className="line" d="M252 170 L250 206" />
        </g>
      )
    case 'yarn':
      return (
        <g>
          <path className="toy-thread" d="M226 214 C206 226 190 222 176 230" />
          <circle className="toy-yarn" cx="250" cy="206" r="26" />
          <path
            className="toy-yarn-line"
            d="M228 194 C244 204 258 220 262 230 M234 186 C252 196 270 212 274 220 M226 210 C246 200 266 190 272 192 M240 230 C246 214 254 196 264 184"
          />
        </g>
      )
    case 'ball':
      return (
        <g>
          <circle className="toy-ball" cx="252" cy="210" r="22" />
          <path
            className="toy-ball-band"
            d="M232 200 C246 212 260 212 273 204 L274 214 C260 222 246 222 231 210 Z"
          />
          <circle className="shine" cx="243" cy="200" r="4" />
        </g>
      )
  }
}

function textWidth(text: string): number {
  let width = 0
  for (const char of text) width += char.charCodeAt(0) < 0x2e80 ? 9 : 15
  return width
}
