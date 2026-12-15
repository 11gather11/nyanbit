import { useId } from 'react'

const ink = '#45352e'
const ginger = '#f7a04e'
const milk = '#fffaf0'

export function Paw() {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <ellipse cx="5" cy="13" rx="3.5" ry="4.5" transform="rotate(-26 5 13)" />
      <ellipse cx="12" cy="7" rx="3.5" ry="4.7" transform="rotate(-10 12 7)" />
      <ellipse cx="21" cy="7" rx="3.5" ry="4.7" transform="rotate(10 21 7)" />
      <ellipse cx="28" cy="13" rx="3.5" ry="4.5" transform="rotate(26 28 13)" />
      <path d="M6 24Q16 4 26 24Q29 32 19 29Q16 28 13 29Q3 32 6 24" />
    </svg>
  )
}

export function Room() {
  const light = useId()
  return (
    <g>
      <defs>
        <linearGradient id={light} x2="0" y2="1">
          <stop stopColor="#ffedc3" />
          <stop offset="1" stopColor="#ffdda4" />
        </linearGradient>
      </defs>
      <path fill={`url(#${light})`} d="M0 0H360V238H0Z" />
      <g stroke="#bd784e" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M-4 -5H222V144H-4" fill="#f3c48a" />
        <path d="M-4 -2H212V136H-4" fill="#aee6df" stroke="#d99159" />
      </g>
      <circle cx="78" cy="42" r="22" fill="#fff4a9" />
      <path
        fill="#fff9e0"
        d="M-7 45Q8 30 23 37C26 19 48 23 49 33Q64 30 66 45ZM131 64Q132 49 151 52C154 39 180 44 179 55Q193 49 204 64Z"
      />
      <path fill="#8fcdc0" d="M-4 118V79H18V66H40V89H90V73H118V84H149V65H167V73H218V134H-4Z" />
      <path fill="#fff5df" d="M36 94L68 66L98 94V140H36Z" />
      <path fill="#dc9b78" d="M30 94L64 63Q68 59 72 63L105 94H96L68 71L39 94Z" />
      <path stroke="#aacec3" strokeWidth="6" d="M60 98V110M73 98V110" />
      <path
        fill="#93c887"
        d="M-3 78C17 71 25 87 19 96C37 84 48 104 41 111Q56 115 56 128H80C71 108 97 94 104 102C96 84 117 81 125 90C124 63 156 70 154 91Q176 82 179 105Q192 90 212 99V136H-3Z"
      />
      <path
        fill="#66ac7b"
        d="M-4 111Q16 95 28 119C40 109 60 119 63 133Q89 107 118 121Q144 96 154 118Q167 109 183 120Q193 101 213 108V137H-4Z"
      />
      <g stroke="#cc8654" strokeWidth="2" fill="#ffd596">
        <path d="M102 0H111V138H102Z" />
        <path d="M-3 132H224Q229 132 229 138V144H-3" />
        <path d="M-3 144H222V152H-3" fill="#de9b62" />
      </g>
      <path fill="#fff9d5" opacity=".34" d="M19 46L112 152H149L54 46ZM62 46L162 152H171L70 46Z" />
      <g stroke="#b47248" strokeWidth="2">
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            d={`M${i * 32 - 2} -3v24a16 14 0 0 0 32 0v-24`}
            fill={i % 2 ? '#fff4d6' : '#ffaf72'}
          />
        ))}
      </g>
      <g stroke="#b17650" strokeLinejoin="round">
        <circle cx="271" cy="42" r="25" fill="#d08d62" strokeWidth="2.4" />
        <circle cx="271" cy="41" r="21" fill="#fff8d8" strokeWidth="1.7" />
        <path
          d="M271 28V41L261 46"
          stroke="#705039"
          strokeWidth="3.4"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M255 41H257M285 41H287M271 24V26M271 56V58" strokeWidth="2.2" />
        <circle cx="271" cy="41" r="2" fill="#de8b4c" />
      </g>
      <g stroke="#ad7044" strokeWidth="2.2" strokeLinejoin="round">
        <rect x="242" y="115" width="125" height="10" rx="3" fill="#e6a064" />
        <path d="M251 125H369V185H251Z" fill="#f4bb71" />
        <path d="M259 134H364V180H259Z" fill="#dc904b" />
        <path d="M264 95H286V111Q286 115 281 115H269Q264 115 264 110Z" fill="#fffbe8" />
        <path d="M286 98C297 93 297 110 286 108" fill="none" />
        <path
          d="M271 102Q273 98 275 102Q278 98 280 102Q280 106 275 109Q271 106 271 102"
          fill="#e68c6a"
          stroke="none"
        />
      </g>
      <g stroke="#427853" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M328 86Q326 55 310 45M325 96Q337 64 356 61M333 84Q345 78 364 87M329 75Q323 42 345 24"
          fill="none"
        />
        <path
          fill="#8fbe69"
          d="M332 59Q320 18 351 18Q354 41 332 59ZM333 78Q339 50 365 52Q360 72 333 78ZM324 79Q299 76 299 62Q318 57 324 79Z"
        />
        <path
          fill="#59a675"
          d="M328 66Q299 59 303 35Q326 36 328 66ZM338 83Q354 72 366 91Q349 99 338 83Z"
        />
      </g>
      <path
        fill="#fff3cc"
        stroke="#b87d58"
        strokeWidth="2"
        d="M309 85H350L345 111Q344 115 341 115H318Q314 115 313 111Z"
      />
      <rect
        x="306"
        y="83"
        width="47"
        height="8"
        rx="3"
        fill="#f9d693"
        stroke="#b87d58"
        strokeWidth="2"
      />
      <path fill="#c78e58" d="M0 176H360V238H0Z" />
      <path fill="#f9cb85" d="M0 179H360V229H0Z" />
      <path
        stroke="#e4a566"
        strokeWidth="2"
        strokeLinecap="round"
        d="M0 198H360M0 216H360M9 187H36M13 191H28M315 189H349M327 193H345M51 222H97M295 224H329"
      />
      <path fill="#ffe2a8" d="M0 227H360V232H0Z" />
      <g stroke="#548460" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-3 180Q1 152 24 121M9 166Q26 146 41 157" fill="none" />
        <path
          d="M12 144Q7 117 37 111Q39 134 12 144ZM10 164Q32 142 53 160Q38 175 10 164Z"
          fill="#79b971"
        />
        <path d="M6 153Q-19 141 2 121Q18 136 6 153Z" fill="#b9d474" />
      </g>
    </g>
  )
}

export function CatHead({ happy = false }: { readonly happy?: boolean }) {
  const head =
    'M-55 -13L-52 -45Q-51 -56 -42 -51L-19 -38Q0 -43 19 -38L42 -51Q51 -56 52 -45L55 -13C70 23 45 45 0 45S-70 23 -55 -13Z'
  const mask = useId()
  return (
    <g stroke={ink} strokeLinejoin="round" strokeLinecap="round" strokeWidth="3.8">
      <defs>
        <clipPath id={mask}>
          <path d={head} />
        </clipPath>
      </defs>
      <path d={head} fill={milk} />
      <g clipPath={`url(#${mask})`} stroke="none">
        <path fill={ginger} d="M-62 -58H64L60 -8C52 3 26 0 16 -12Q0 -29 -16 -12Q-26 0 -60 -4Z" />
        <path
          fill="#e7803a"
          d="M-6 -42L-4 -28Q0 -23 3 -28L6 -42ZM-22 -39L-17 -28Q-12 -24 -11 -30L-12 -41ZM22 -39L17 -28Q12 -24 11 -30L12 -41Z"
        />
        <path d="M-66 8Q-36 59 61 14V52H-68Z" fill="#f9e8d2" />
      </g>
      <path d={head} fill="none" />
      <path
        d="M-45 -23L-43 -41L-29 -31ZM45 -23L43 -41L29 -31Z"
        fill="#fa9488"
        stroke="#a8593a"
        strokeWidth="2.5"
      />
      <g fill="#ffaf98" stroke="none">
        <ellipse cx="-39" cy="16" rx="9" ry="5" />
        <ellipse cx="39" cy="16" rx="9" ry="5" />
      </g>
      {happy ? (
        <path d="M-32 7Q-26 -5 -19 7M19 7Q26 -5 32 7" fill="none" strokeWidth="4.6" />
      ) : (
        <g className="fj-blink" fill={ink} stroke="none">
          <ellipse cx="-26" cy="3" rx="5.8" ry="7.5" />
          <ellipse cx="26" cy="3" rx="5.8" ry="7.5" />
          <circle cx="-27.5" cy="0" r="2" fill="white" />
          <circle cx="24.5" cy="0" r="2" fill="white" />
        </g>
      )}
      <path d="M-4 9Q0 7 4 9L0 13Z" fill="#ed8674" strokeWidth="2.3" />
      {happy && <path d="M-6 17Q0 33 6 17L0 13Z" strokeWidth="2" fill="#f49588" />}
      <path d="M-9 16Q-6 22 0 14Q6 22 9 16" fill="none" strokeWidth="3" />
      <path d="M-51 10L-65 7M-50 16L-65 19M51 10L65 7M50 16L65 19" fill="none" strokeWidth="2.6" />
    </g>
  )
}

export function Heart({
  x,
  y,
  scale = 1,
}: {
  readonly x: number
  readonly y: number
  readonly scale?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        className="fj-heart"
        d="M0 12Q-19 0 -11 -8Q-5 -13 0 -6Q5 -13 11 -8Q19 0 0 12Z"
        fill="#f16e59"
        stroke={ink}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    </g>
  )
}

export function Bowl({ eaten = false }: { readonly eaten?: boolean }) {
  return (
    <g stroke={ink} strokeWidth="3.5" strokeLinejoin="round">
      <ellipse cx="0" cy="14" rx="53" ry="10" fill="#bb793f" opacity=".35" stroke="none" />
      <path d="M-37 -5L-48 11Q-51 17 -41 17H41Q51 17 48 11L37 -5Z" fill="#45a89e" />
      <rect x="-40" y="-10" width="80" height="13" rx="6.5" fill="#a5e0c8" />
      <ellipse cy="-5" rx="32" ry="3.3" fill="#256761" stroke="none" />
      <g className={eaten ? 'fj-kibble fj-eaten' : 'fj-kibble'}>
        <path
          d="M-29 -6Q-32 -16 -21 -14Q-19 -23 -11 -19Q-5 -30 4 -21Q11 -26 15 -16Q26 -19 24 -12Q32 -12 28 -5Q0 1 -29 -6Z"
          fill="#ae6133"
          strokeWidth="2.7"
        />
        <path
          d="M-21 -10l6 1M-9 -15l6 -1M6 -15h4M12 -9h6M-6 -7l6 -1"
          stroke="#efb161"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>
      <path d="M-6 10Q0 4 7 10Q0 17 -6 10L-11 13V7Z" fill="#ffe9aa" stroke="none" />
    </g>
  )
}

export function Breakfast({ eaten = false }: { readonly eaten?: boolean }) {
  return (
    <svg viewBox="0 0 360 238" className={eaten ? 'fj-cafe fj-full' : 'fj-cafe'} aria-hidden="true">
      <Room />
      <ellipse cx="183" cy="193" rx="113" ry="21" fill="#db915f" />
      <ellipse cx="183" cy="190" rx="111" ry="20" fill="#ffeda8" stroke="#c67c4b" strokeWidth="2" />
      <g stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <g className="fj-tail">
          <path
            d="M218 176C253 193 302 179 301 144C300 115 272 122 279 144C282 161 258 164 231 149Z"
            fill={ginger}
          />
          <path d="M272 156L283 174M253 161L257 177" stroke="#c46a35" strokeWidth="7" />
          <path d="M285 134Q293 125 295 139" stroke="#ffd092" strokeWidth="3" fill="none" />
        </g>
        <path
          d="M125 168Q119 137 143 112H213Q241 128 245 158Q263 176 238 183H115Q98 181 116 165Z"
          fill={ginger}
        />
        <path d="M143 179Q140 135 178 127Q214 135 215 179" fill={milk} stroke="none" />
        <path
          d="M135 126Q177 157 220 125L218 140Q174 163 137 140Z"
          fill="#29887f"
          strokeWidth="3"
        />
        <circle cx="178" cy="151" r="10" fill="#ffcc4c" strokeWidth="3" />
        <path d="M175 151H181" strokeWidth="2.5" />
        <path
          d="M139 154L131 166C111 159 106 187 127 186H143Q152 185 151 175M214 154L223 166C246 158 251 187 229 186H212Q203 185 204 175"
          fill={milk}
        />
        <path d="M122 179V184M129 179V184M228 179V184M235 179V184" strokeWidth="2.4" />
      </g>
      <g transform="translate(178 93)">
        <g className="fj-cat-nod">
          <CatHead happy={eaten} />
        </g>
      </g>
      <g transform="translate(178 194)">
        <g className="fj-dish">
          <Bowl eaten={eaten} />
        </g>
      </g>
      {eaten ? (
        <>
          <Heart x={243} y={53} />
          <Heart x={259} y={32} scale={0.56} />
        </>
      ) : (
        <g
          className="fj-sparkles"
          fill="#ffed94"
          stroke="#845226"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path d="M81 125Q82 138 91 139Q82 139 81 152Q80 139 71 139Q80 138 81 125Z" />
          <path d="M96 114Q97 122 102 123Q97 124 96 132Q95 124 90 123Q95 122 96 114Z" />
        </g>
      )}
    </svg>
  )
}
