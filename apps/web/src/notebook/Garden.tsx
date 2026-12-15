import { useId } from 'react'

export function Garden() {
  const id = useId()
  const tree = `${id}-tree`
  const flower = `${id}-flower`
  const rail = `${id}-rail`
  const cloud = `${id}-cloud`
  return (
    <svg
      className="nb-garden"
      viewBox="0 0 180 86"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <defs>
        <g id={tree}>
          <path fill="#734750" d="M-4 30h8v18h2v3H-7v-3h3z" />
          <path fill="#af6e52" d="M-2 34h3v13h-3z" />
          <path
            fill="var(--tree-edge)"
            d="M-6 0H6v2h5v4h4v5h3v9h2v8h-3v4h-4v3H6v2H-6v-2h-6v-3h-5v-4h-3v-9h2v-7h3V6h4V2h5z"
          />
          <path
            fill="var(--tree)"
            d="M-6 2H6v2h4v4h3v5h3v7h2v7h-4v2H8v-3H4v4H0v2h-6v-3h-4v-3h-4v2h-3v-8h1v-6h3V8h3V4h4z"
          />
          <path
            fill="var(--leaf)"
            d="M-6 2H6v2h4v4H6V6H0v2h-5v4h-4v3h-4V8h3V4h4zm-7 17h4v3h-4zm19-7h3v3H6zm3 3h3v3H9z"
          />
          <path fill="#ff9863" d="M-8 15h4v4h-4zm11 5h4v4H3z" />
          <path fill="#fff2b6" d="M-8 15h2v2h-2zm11 5h2v2H3z" />
        </g>
        <g id={flower}>
          <path fill="var(--tree-edge)" d="M-1 0h2v6h-2zm-2 2h2v2h-2zm4 1h2v2H1z" />
          <path fill="currentColor" d="M-1-3h2v2h2v2H1v2h-2V1h-2v-2h2z" />
          <path fill="#ffbd53" d="M-1-1h2v2h-2z" />
        </g>
        <g id={rail}>
          <path fill="#ab775d" d="M0 2h5v11H0z" />
          <path fill="#ffdc9f" d="M1 0h3v1h1v10H0V1h1z" />
          <path fill="#fff6cc" d="M1 0h3v1H1v9H0V1h1z" />
        </g>
        <path id={cloud} fill="var(--cloud)" d="M0 8h3V5h6V2h4V0h8v2h4v4h5v2h3v3H0z" />
      </defs>
      <path fill="var(--sky)" d="M0 0h180v86H0z" />
      <path fill="var(--sun)" d="M137 6h8v2h3v3h2v8h-2v3h-3v2h-8v-2h-3v-3h-2v-8h2V8h3z" />
      <use href={`#${cloud}`} x="13" y="9" />
      <use href={`#${cloud}`} transform="translate(93 6) scale(.64)" />
      <use href={`#${cloud}`} x="142" y="17" />
      <path
        fill="var(--star)"
        d="M55 9h2v5h-2zm-1 2h4v1h-4zM86 22h2v6h-2zm-2 2h6v2h-6zm45-1h2v2h-2zm-9-14h2v2h-2zm-50 6h2v2h-2zm90-10h2v2h-2z"
      />
      <path
        fill="var(--grass)"
        d="M0 35h15v-4h8v-4h14v-3h13v2h9v4h10v4h7v4h15v-3h8v-3h6v-4h8v-3h11v3h11v5h10v3h10v-5h25v22H0z"
      />
      <path fill="var(--tree)" d="M0 40h37v-4h10v2h11v4h18v-2h4v-3h9v2h6v4h37v-4h14v-3h34v27H0z" />
      <path fill="var(--lawn)" d="M0 51h180v35H0z" />
      <path fill="var(--leaf)" d="M0 51h180v5H0z" />
      <path fill="#b57a61" d="M0 44h180v4H0z" />
      <path fill="#ffdfa8" d="M0 43h180v3H0z" />
      {Array.from({ length: 16 }, (_, n) => (
        <use key={n} href={`#${rail}`} x={10 * n + 12} y={39} />
      ))}
      <use href={`#${tree}`} x="0" y="9" />
      <use href={`#${tree}`} x="181" y="5" />
      <path
        fill="var(--grass)"
        d="M0 54h8v5h10v2h-4v2H0zm160 6h6v-2h14v5h-20zM77 62h3v2h-3zm3-2h2v2h-2zm-60 9h3v2h-3zm126 5h3v2h-3zm-68 6h5v2h-5zm-72-3h8v2H6zm149-9h4v2h-4z"
      />
      <path
        fill="var(--leaf)"
        d="M14 63h8v2h-8zm91 10h6v2h-6zm-33-3h4v2h-4zm90 10h11v2h-11zM26 78h11v2H26zm66-20h6v2h-6z"
      />
      {[
        [10, 65],
        [18, 58],
        [169, 68],
        [160, 57],
        [86, 75],
        [95, 65],
        [6, 80],
        [175, 58],
      ].map(([x, y], n) => (
        <use key={n} href={`#${flower}`} x={x} y={y} color={n % 3 ? '#fff9cd' : '#ff8a83'} />
      ))}
    </svg>
  )
}
