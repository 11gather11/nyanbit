type Drawing = 'bag' | 'plant' | 'blank' | 'bottle'

export function ObjectArt({
  kind,
  packed = false,
}: {
  readonly kind: Drawing
  readonly packed?: boolean
}) {
  return (
    <svg
      className="nb-art"
      viewBox="0 0 40 40"
      shapeRendering="crispEdges"
      aria-hidden="true"
      fill="#30233f"
    >
      <path fill="#30233f" opacity=".15" d="M6 35h28v2H6z" />
      {kind === 'bag' && (
        <>
          <path d="M6 15h4v-4h3V7h14v4h3v4h4v18h-2v2H8v-2H6z" />
          <path fill="#ad573b" d="M8 17h4v-4h3V9h10v4h3v4h4v3H8z" />
          <path fill="#663951" d="M10 15h20v8H10z" />
          {packed ? (
            <g transform="translate(6 -1) scale(.65)">
              <Bottle />
            </g>
          ) : (
            <path d="M15 9V5h2V3h6v2h2v4h-2V6h-6v3z" />
          )}
          <path d="M7 17h26v16H7z" />
          <path fill="#ef7645" d="M8 19h24v13H8z" />
          <path fill="#ffb55b" d="M8 19h24v3H10v8H8z" />
          <path d="M13 23h14v10H13z" />
          <path fill="#ffbc53" d="M15 25h10v6H15z" />
          <path fill="#fff2bb" d="M18 25h4v3h-4z" />
        </>
      )}
      {kind === 'plant' && (
        <>
          <path d="M19 14h3v11h-3V14h-7v-2h-2v-2H8V4h8v2h3v2h2v5h2v-3h3V8h8v7h-2v2h-3v2h-7v-3h-3z" />
          <path fill="#5aba82" d="M10 6h5v2h3v4h-5v-2h-3zm14 8h3v-3h5v3h-2v2h-6z" />
          <path fill="#bbdf7e" d="M10 6h5v2h-5zm17 5h5v2h-5z" />
          <path d="M8 21h24v6h-2v4h-2v4H12v-4h-2v-4H8z" />
          <path fill="#dd664c" d="M10 23h20v2H10zm2 4h16v3h-2v3H14v-3h-2z" />
          <path fill="#ffa55d" d="M10 23h13v2H10zm2 4h5v3h-5zm2 3h3v3h-3z" />
        </>
      )}
      {kind === 'blank' && (
        <>
          <path d="M9 5h20v2h2v26h-2v2H9v-2H7V7h2z" />
          <path fill="#85d7bb" d="M9 7h20v26H9z" />
          <path fill="#fffcde" d="M13 7h15v24H13z" />
          <path fill="#d6946e" d="M16 12h9v2h-9zm0 5h9v2h-9zm0 5h5v2h-5z" />
          <path d="M20 27h2v-3h2v-3h2v-3h2v-3h2v-3h5v2h2v4h-2v3h-2v3h-2v3h-2v3h-2v2h-7z" />
          <path
            fill="#ffb14b"
            d="M22 28h2v-3h2v-3h2v-3h2v-3h2v-2h2v2h1v1h-2v3h-2v3h-2v3h-2v3h-2v1h-3z"
          />
        </>
      )}
      {kind === 'bottle' && <Bottle />}
    </svg>
  )
}

function Bottle() {
  return (
    <>
      <path d="M14 3h12v8h2v2h2v20h-2v2H12v-2h-2V13h2v-2h2z" />
      <path fill="#538ac5" d="M16 5h8v4h-8zm0 6h8v2h2v2h2v17H12V15h2v-2h2z" />
      <path fill="#9ce2df" d="M16 11h6v2h2v2h1v15H12V15h2v-2h2z" />
      <path fill="#edffed" d="M12 18h16v9H12zm3-3h2v14h-2z" />
      <path fill="#538ac5" d="M19 20h2v2h2v3h-6v-3h2z" />
    </>
  )
}
