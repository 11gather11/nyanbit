import { CatFace } from '../components/Cat'

export function Shop() {
  return (
    <svg className="st-shop" viewBox="0 0 172 86" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="var(--sky)" d="M0 0h172v86H0z" />
      <path
        fill="var(--star)"
        d="M13 9h2v3h2v2h-2v3h-2v-3h-2v-2h2zM152 5h2v2h2v2h-2v2h-2V9h-2V7h2z"
      />
      <path fill="#fff6d9" d="M0 21h6v-4h5v-5h10v3h6v5h8v6H0zM128 18h10v-5h8V9h9v6h6v3h11v5h-44z" />
      <path fill="var(--soil)" d="M0 46h7v-6h9v-4h10v8h9v23H0zM132 45h13v-8h17v6h10v23h-40z" />
      <path fill="var(--grass)" d="M0 50h9v-5h12v4h12v17h112V50h6v-6h8v5h13v37H0z" />
      <path fill="#ffe3a3" d="M62 70h48v5h9v5h11v6H43v-6h11v-5h8z" />
      <path fill="#ffc478" d="M69 73h35v4H69zM57 80h19v3H57zM96 81h19v3H96z" />
      <path fill="#30233f" d="M26 11h120v62H26z" />
      <path fill="#fee2a5" d="M29 15h114v55H29z" />
      <path fill="#bd7b52" d="M29 35h114v6H29zM29 63h114v7H29z" />
      <path fill="#30233f" d="M37 30h98v32H37z" />
      <path fill="#655374" d="M40 34h92v25H40z" />
      <path fill="#887a92" d="M42 40h21v2H42zM42 46h15v2H42zM112 39h18v2h-18z" />
      <path fill="#30233f" d="M25 8h122v4h3v5h3v5h3v5h2v9h-3v3H17v-3h-3v-9h2v-5h3v-5h3v-5h3z" />
      {Array.from({ length: 10 }, (_, i) => {
        const x = 28 + i * 11.6
        const left = 17 + i * 13.8
        return (
          <g key={i}>
            <path fill={i % 2 ? '#fff4cb' : '#ff975b'} d={`M${x} 11h12L${left + 14} 27H${left}z`} />
            <path fill={i % 2 ? '#ffdb96' : '#d45e47'} d={`M${left} 27h14v6h-2v3h-10v-3h-2z`} />
          </g>
        )
      })}
      <path fill="#30233f" d="M62 3h48v3h4v15h-4v3H62v-3h-4V6h4z" />
      <path fill="#fff6d9" d="M62 6h48v15H62z" />
      <path fill="#ffbd53" d="M64 8h44v11H64z" />
      <path fill="#30233f" d="M75 8h22v11H75z" />
      <path fill="#fff8e7" d="M77 11h2v2h2v2h-2v2h-2v-2h2v-2h-2zM84 15h8v2h-8z" />
      <svg x="69" y="36" width="34" height="25">
        <CatFace mood="happy" />
      </svg>
      <path fill="#30233f" d="M34 56h104v8H34z" />
      <path fill="#faae6e" d="M36 58h100v3H36z" />
      <path fill="#ffecbe" d="M46 49h18v7H46zM112 45h14v11h-14z" />
      <path fill="#f48550" d="M46 51h18v2H46zM115 48h8v2h-8z" />
      <path fill="#8fdfc9" d="M49 45h13v4H49zM39 65h15v3H39zM119 65h13v3h-13z" />
      <path fill="#30233f" d="M72 55h8v5h-8zM92 55h8v5h-8z" />
      <path fill="#fff6d9" d="M73 55h6v4h-6zM93 55h6v4h-6z" />
      {[14, 156].map((x) => (
        <g key={x} transform={`translate(${x} 58)`}>
          <path fill="#277553" d="M-2-8h4v12h-4zM-9-4h7v6h-5V0h-2zM2-5h7v4H7v3H2z" />
          <path fill="#fff6d9" d="M-2-14h4v3h3v4H2v3h-4v-3h-3v-4h3z" />
          <path fill="#ffd158" d="M-2-11h4v4h-4z" />
          <path fill="#30233f" d="M-10 2h20v6H8v8H-8V8h-2z" />
          <path fill="#f38155" d="M-8 4H8v2H-8zM-6 8H6v6H-6z" />
        </g>
      ))}
      <path fill="#fff6d9" d="M25 79h4v2h-4zM31 76h4v2h-4zM148 80h4v2h-4zM140 77h5v2h-5z" />
    </svg>
  )
}
