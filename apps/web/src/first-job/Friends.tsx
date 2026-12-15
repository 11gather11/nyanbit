import { CatHead, Heart, Room } from './Cafe'

const hair = '#49332b'
const skin = '#ffc694'
const dark = '#46332c'

export function Yui({ smile = false }: { readonly smile?: boolean }) {
  return (
    <g stroke={dark} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M-58 32C-64 10 -72 -53 -18 -65C48 -80 65 -30 59 19Q58 33 68 44Q39 58 0 53Q-49 58 -69 42Q-61 39 -58 32Z"
        fill={hair}
      />
      <path d="M-70 102Q-60 55 -19 49H19Q61 56 70 102V113H-70Z" fill="#fff8e7" />
      <path d="M-20 44V54Q-14 73 0 73Q14 73 20 54V42Z" fill={skin} />
      <path d="M-41 57L-29 52L-25 80L26 80L29 52L41 57L45 115H-43Z" fill="#5eaaa1" />
      <circle cx="-32" cy="88" r="3" fill="#ffc559" strokeWidth="2" />
      <circle cx="33" cy="88" r="3" fill="#ffc559" strokeWidth="2" />
      <path
        d="M-46 0C-67 -11 -69 22 -45 22Q-36 55 0 55Q37 55 45 22C69 22 67 -11 46 0V-33H-46Z"
        fill={skin}
      />
      <path
        d="M-51 -6Q-53 -49 -19 -55Q29 -70 48 -29L49 3Q27 -1 15 -27Q8 -10 -19 -8Q-10 -19 -11 -24Q-27 -7 -51 -6"
        fill={hair}
        stroke="none"
      />
      <path d="M-50 -6Q-27 -6 -11 -24Q-10 -19 -19 -8Q8 -10 15 -27Q27 -1 49 3" fill="none" />
      <path d="M-33 -42L-40 -34M-22 -44L-30 -36" stroke="#8e6246" strokeWidth="4.5" />
      <path d="M-47 -25L-38 -17" stroke="#ffd566" strokeWidth="4.4" />
      <g stroke="none" fill="#f59275">
        <ellipse cx="-31" cy="24" rx="9" ry="5" />
        <ellipse cx="31" cy="24" rx="9" ry="5" />
      </g>
      {smile ? (
        <>
          <path d="M-28 14Q-22 4 -16 14M17 14Q23 4 29 14" strokeWidth="4.5" fill="none" />
          <path d="M-10 27Q0 31 10 27Q1 48 -10 27Z" fill="#fc8575" strokeWidth="2.6" />
        </>
      ) : (
        <>
          <g className="fj-blink" fill={dark} stroke="none">
            <ellipse cx="-22" cy="13" rx="4.5" ry="6" />
            <ellipse cx="22" cy="13" rx="4.5" ry="6" />
          </g>
          <path d="M-32 1L-22 -2M30 1L21 -2" fill="none" strokeWidth="2.6" />
          <ellipse cx="1" cy="31" rx="4.4" ry="5" fill="#f48b69" strokeWidth="2.4" />
        </>
      )}
      <path d="M-64 89Q-72 64 -63 58L-59 57L-42 86Z" fill={skin} />
      <g transform="translate(-56 55) rotate(-16)" strokeWidth="3">
        <rect x="-17" y="-27" width="34" height="56" rx="7" fill="#84c4b0" />
        <circle cx="-8" cy="-18" r="3" fill="#3c5362" />
        <circle cx="0" cy="2" r="5" fill="#e7f5d5" stroke="none" />
        <path d="M-19 31Q-30 13 -19 5Q-13 2 -11 9L-7 18Q5 26 -6 36" fill={skin} />
      </g>
    </g>
  )
}

export function Coworker({ smile }: { readonly smile: boolean }) {
  return (
    <svg viewBox="0 0 360 238" className="fj-cafe" aria-hidden="true">
      <Room />
      <path d="M0 0H360V238H0Z" fill="#ffeeda" opacity=".38" />
      <g transform="translate(172 107) scale(1.19)">
        <g className="fj-enter">
          <Yui smile={smile} />
        </g>
      </g>
      <g transform="translate(289 216) scale(.89) rotate(-9)">
        <CatHead happy={smile} />
      </g>
      {smile ? (
        <>
          <Heart x={263} y={56} />
          <Heart x={280} y={33} scale={0.7} />
        </>
      ) : (
        <path
          d="M252 81Q250 69 261 67C277 65 281 83 267 88Q262 90 263 96M264 106L264 107"
          fill="none"
          stroke="#874e30"
          strokeLinecap="round"
          strokeWidth="6"
        />
      )}
    </svg>
  )
}

export function Helper() {
  return (
    <svg
      viewBox="0 0 360 238"
      className="fj-cafe"
      strokeWidth="3.6"
      strokeLinejoin="round"
      strokeLinecap="round"
      stroke="#343450"
      aria-hidden="true"
    >
      <rect width="360" height="238" fill="#ece5fc" stroke="none" />
      <path d="M0 176Q62 152 135 184T360 169V238H0Z" fill="#dbd0f7" stroke="none" />
      <ellipse cx="185" cy="206" rx="72" ry="8" fill="#c2b5eb" stroke="none" />
      <g transform="translate(177 95)">
        <g className="fj-helper">
          <path d="M0 -47V-68" />
          <circle cx="0" cy="-69" r="8" fill="#ffa759" />
          <path d="M-49 66Q-30 99 0 100Q33 99 49 66L41 36H-42Z" fill="#8784de" />
          <path d="M-49 54L-38 78Q1 90 42 74L49 55L42 36H-42Z" fill="#fffef8" stroke="none" />
          <rect x="-79" y="-18" width="158" height="43" rx="15" fill="#8b81d9" />
          <rect x="-68" y="-47" width="136" height="100" rx="37" fill="#b3adee" />
          <rect x="-66" y="-45" width="132" height="89" rx="33" fill="#fffef8" stroke="none" />
          <rect x="-54" y="-31" width="108" height="65" rx="25" fill="#333552" />
          <g stroke="#71ebce" strokeWidth="8" className="fj-blink">
            <path d="M-24 -9V3M24 -9V3" />
          </g>
          <path d="M-9 10Q0 22 9 10" fill="none" strokeWidth="4" stroke="#71ebce" />
          <path d="M-39 10L-35 10M35 10H39" stroke="#f3a58d" strokeWidth="5" />
          <rect x="-18" y="63" rx="6" width="36" height="12" fill="#71ebce" strokeWidth="3" />
          <ellipse
            transform="rotate(27 -62 68)"
            cx="-62"
            cy="68"
            rx="13"
            ry="18"
            fill={milkWhite}
          />
          <g className="fj-wave">
            <ellipse
              transform="rotate(-34 70 52)"
              cx="70"
              cy="52"
              rx="14"
              ry="19"
              fill={milkWhite}
            />
          </g>
        </g>
      </g>
      <g strokeWidth="2.6" stroke="#6854a3">
        <path
          d="M45 52Q48 71 62 72Q48 75 45 91Q42 75 30 72Q42 71 45 52ZM301 141Q304 154 313 154Q304 155 301 168Q299 155 289 154Q299 154 301 141Z"
          fill="#ffcb63"
        />
        <path
          d="M282 39H318Q334 39 334 55V64Q334 81 318 81H301L284 92L285 81Q270 79 270 64V55Q270 39 282 39Z"
          fill={milkWhite}
        />
        <path d="M287 60H288M301 60H302M315 60H316" strokeWidth="5.5" />
      </g>
      <path
        d="M71 142L62 147M76 157L68 167M257 121L263 110M271 131L281 125"
        stroke="#8875cc"
        strokeWidth="4"
      />
    </svg>
  )
}
const milkWhite = '#fffef8'

export function Tunnel() {
  return (
    <svg viewBox="0 0 360 238" className="fj-cafe" aria-hidden="true">
      <rect width="360" height="238" fill="#6f7791" />
      <path
        d="M0 55H360M0 130H360M0 195H360M90 0V55M270 0V55M176 55V130M63 130V195M252 130V195"
        stroke="#59637d"
        strokeWidth="6"
        fill="none"
      />
      <g className="fj-train-lights">
        {Array.from({ length: 6 }, (_, i) => (
          <g transform={`translate(${i * 144 - 370} 64)`} key={i}>
            <rect x="-5" y="-4" width="74" height="27" rx="7" fill="#ffdb9955" />
            <rect width="64" height="19" rx="4" fill="#ffe3a9" />
          </g>
        ))}
      </g>
      <path d="M0 177H360V238H0Z" fill="#f0d8b8" />
      <path d="M0 180H360M0 0H360V10H0Z" stroke="#4b4354" fill="#98aec0" strokeWidth="4" />
      <path
        d="M13 0V154Q13 163 27 163H332Q347 163 347 148V0"
        stroke="#a7bbc9"
        strokeWidth="11"
        fill="none"
      />
      <path
        d="M22 0V148Q22 154 31 154H328Q337 154 337 146V0"
        stroke="#42435a"
        strokeWidth="3"
        fill="none"
      />
      <path d="M0 221L10 200H360V238H0Z" fill="#ef9e6c" stroke="#8c6259" strokeWidth="3" />
      <g transform="translate(216 125) scale(1.07)">
        <Yui />
      </g>
      <g className="fj-outage" stroke={dark} strokeWidth="3">
        <path d="M83 40A39 39 0 1 0 119 97L136 102L122 84A39 39 0 0 0 83 40Z" fill="#fffaf0" />
        <path
          d="M63 71Q84 56 105 71M71 80Q84 70 97 80M81 89Q84 87 87 89"
          fill="none"
          strokeLinecap="round"
          strokeWidth="5.4"
        />
        <path d="M65 57L103 99" strokeWidth="6" stroke="#c05036" strokeLinecap="round" />
      </g>
    </svg>
  )
}
