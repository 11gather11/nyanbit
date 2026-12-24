import { useId } from 'react'

import type { Item } from './tomorrowModel'

type ObjectName = Item | '傘' | '青い傘' | '手紙'
export function ObjectArt({ name }: { name: ObjectName }) {
  const pattern = useId()
  return (
    <svg
      className="object-art"
      viewBox="0 0 140 108"
      aria-hidden="true"
      stroke="#283e40"
      strokeWidth="2.6"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Shape name={name} pattern={pattern} />
    </svg>
  )
}
function Shape({ name, pattern }: { name: ObjectName; pattern: string }) {
  switch (name) {
    case '鍵':
      return (
        <>
          <ellipse cx="70" cy="90" rx="48" ry="5" fill="#f1eee4" stroke="none" />
          <g transform="rotate(34 68 54)">
            <path d="M47 30h15v56l-8 7-7-7 4-6-4-6 4-6-4-5Z" fill="#bdccc8" />
            <path d="M57 52v31" stroke="#71847f" />
            <circle cx="54" cy="32" r="19" fill="#e2ebe6" />
            <circle cx="54" cy="25" r="5" fill="#fffefa" />
          </g>
          <g transform="rotate(-19 74 46)">
            <path d="M66 48v42l7 6 10-10-6-6 6-6-6-6 4-6V48" fill="#efb646" />
            <path d="M71 55v31" stroke="#b0792b" />
            <circle cx="73" cy="35" r="21" fill="#ffd573" />
            <circle cx="73" cy="26" r="5" fill="#fffefa" />
            <path d="M58 35q0 8 8 13" stroke="#fff2c2" />
          </g>
          <path d="M64 28C44 17 63 1 78 10Q89 16 79 27" strokeWidth="3" />
        </>
      )
    case '財布':
      return (
        <>
          <ellipse cx="69" cy="89" rx="51" ry="6" fill="#f1eee4" stroke="none" />
          <g transform="rotate(-7 70 54)">
            <rect x="22" y="21" width="89" height="62" rx="8" fill="#965633" />
            <path d="M29 31V25H99V37" fill="#bfdbbd" />
            <path d="M35 36V29H106V41" fill="#fff4d8" />
            <rect x="21" y="34" width="96" height="53" rx="7" fill="#cd804b" />
            <rect
              x="26"
              y="39"
              width="86"
              height="43"
              rx="5"
              stroke="#ffe1a9"
              strokeWidth="1.4"
              strokeDasharray="3 4"
            />
            <path d="M119 50H95a10 10 0 0 0 0 20h24Z" fill="#e49a5d" />
            <circle cx="96" cy="60" r="4" fill="#ffd577" />
          </g>
        </>
      )
    case '本':
      return (
        <>
          <ellipse cx="71" cy="90" rx="46" ry="5" fill="#f1eee4" stroke="none" />
          <g transform="rotate(11 70 55)">
            <path d="M36 23Q36 15 45 15H99V91H44Q36 91 36 83Z" fill="#567a93" />
            <path d="M99 78H44a6 6 0 0 0 0 12H99Q95 84 99 78Z" fill="#fff1ce" />
            <path d="M47 16v60" stroke="#345967" />
            <rect x="57" y="31" width="31" height="19" rx="1" fill="#ffefd4" />
            <path d="M64 39h17m-13 5h9M45 85h47" strokeWidth="1.3" />
            <path d="M74 85v15l6-5 6 5V85" fill="#e78667" />
          </g>
        </>
      )
    case 'ハンカチ':
      return (
        <>
          <defs>
            <pattern id={pattern} x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill="#fff4e4" />
              <path
                d="M4 0V16M0 4H16"
                stroke="#d35239"
                strokeOpacity=".4"
                strokeWidth="8"
                strokeLinecap="butt"
              />
            </pattern>
          </defs>
          <ellipse cx="70" cy="92" rx="49" ry="5" fill="#f1eee4" stroke="none" />
          <path d="M25 23 99 19 109 83 35 93Z" fill="#efae96" />
          <g transform="rotate(8 70 52)">
            <rect x="34" y="15" width="75" height="73" rx="4" fill={'url(#' + pattern + ')'} />
            <path d="M39 20H104V82H39Z" strokeDasharray="2 4" strokeWidth="1.3" stroke="#944e40" />
            <path d="M109 62Q100 71 83 68Q89 78 83 88Z" fill="#fff0da" />
          </g>
        </>
      )
    case '手紙':
      return (
        <g transform="rotate(-7 70 50)">
          <rect x="22" y="26" width="96" height="62" rx="4" fill="#f2b765" />
          <path d="m23 84 35-31h24l35 31" fill="#ffe3a5" />
          <path d="m23 28 43 31q4 3 8 0l43-31" fill="#fff4d4" />
          <circle cx="70" cy="60" r="10" fill="#db7952" />
        </g>
      )
    case '傘':
    case '青い傘':
      return (
        <g transform="rotate(15 70 54)">
          <path d="M70 9v73c0 17-22 17-22 1" strokeWidth="5" />
          <path
            d="M17 61Q23 17 70 15q46 2 53 46Q108 48 94 61q-23-15-48 0-11-13-29 0Z"
            fill={name === '青い傘' ? '#5696bf' : '#ea9479'}
          />
          <path
            d="M46 61Q47 24 70 15q22 10 24 46-23-15-48 0"
            fill={name === '青い傘' ? '#87c2dc' : '#f6baa5'}
          />
          <path d="M31 42q6-12 16-15" stroke="#fff2d6" strokeWidth="4" />
        </g>
      )
    default:
      return name satisfies never
  }
}
