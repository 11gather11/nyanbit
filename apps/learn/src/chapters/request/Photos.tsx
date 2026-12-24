import { useState } from 'react'

import { Hint, Next, Notice } from '../../Frame'

type Scene = '海' | '駅' | '山'
type Photo = { id: number; name: Scene }
function Picture({ name }: { name: Scene }) {
  return (
    <div className="picture">
      <svg
        viewBox="0 0 112 86"
        fill="none"
        stroke="#27483f"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden
      >
        <path fill="#d3eae5" d="M0 0h112v86H0Z" stroke="none" />
        <circle cx="84" cy="21" r="12" fill="#ffcd69" stroke="none" />
        <path d="M9 23h30m13 0h6" stroke="#fff" strokeWidth="4" />
        {name === '海' ? (
          <>
            <path d="M-2 46h116v44H-2Z" fill="#72b9ca" stroke="none" />
            <path d="M11 64h24M61 72h21m-2-17h21" stroke="#fff" />
            <path d="M28 49h40l-8 7H36Z" fill="#d88050" />
            <path d="M44 46V16l-12 28Zm4-22 13 21H48Z" fill="#fffcef" />
          </>
        ) : name === '駅' ? (
          <>
            <path d="M0 68h112v18H0Z" fill="#edd7ac" stroke="none" />
            <path d="M21 43h70v30H21z" fill="#fff5d6" />
            <path d="m12 44 11-16h65l12 16Zm20-16 24-13 24 13" fill="#da8f67" />
            <path d="M45 73V53h22v20M56 54v18m-29-19h10v10H27zm48 0h10v10H75z" fill="#8eb7b0" />
            <circle cx="56" cy="35" r="10" fill="#fffefa" />
            <path d="M56 30v6l3 1" />
            <path d="M12 74h87" />
          </>
        ) : (
          <>
            <path d="M-4 75 35 15l41 60" fill="#8db497" />
            <path d="m18 42 17-27 17 25-10-3-8 6-8-6Z" fill="#fff" />
            <path d="M40 80 81 35l33 40" fill="#659681" />
            <path d="M0 68q62-12 112 7v15H0Z" fill="#bace87" />
          </>
        )}
      </svg>
      {name}
    </div>
  )
}
function Album({ photos }: { photos: readonly Photo[] }) {
  return (
    <div className="album">
      {photos.map(({ id, name }) => (
        <Picture key={id} name={name} />
      ))}
    </div>
  )
}

const situations = {
  hide: {
    photos: [
      { id: 1, name: '海' },
      { id: 2, name: '駅' },
      { id: 3, name: '山' },
    ],
    reply: '家族に見せるときだけ飛ばしたい。待ち合わせの目印だから、自分ではまた見たいんだ。',
  },
  remove: {
    photos: [
      { id: 1, name: '海' },
      { id: 2, name: '駅' },
      { id: 3, name: '駅' },
      { id: 4, name: '山' },
    ],
    reply: '同じ駅の写真が2枚あるんだ。保存してある分も、1枚だけでいいよ。',
  },
} as const
type Want = keyof typeof situations
export function PhotoRequest({ done }: { done: () => void }) {
  const [thought, set] = useState('')
  return (
    <>
      <h2>まず、どうしますか？</h2>
      <blockquote>駅の写真が途中に出てくるんだ。あの1枚、消してくれる？</blockquote>
      <p>一つ、頭に浮かんだことを紙か下の欄に残してから進みましょう。</p>
      <label className="small">
        自分の案（送信・保存はされません）
        <textarea rows={2} value={thought} onChange={(e) => set(e.target.value)} maxLength={160} />
      </label>
      <Next onClick={done}>友人の話を聞く</Next>
    </>
  )
}

export function PhotoTrial({ want, done }: { want: Want; done: () => void }) {
  const [decision, act] = useState<Want>()
  const [album, open] = useState(false)
  const situation = situations[want]
  const before: readonly Photo[] = situation.photos
  const station = before.find(({ name }) => name === '駅')
  const less = before.filter((photo) => photo !== station)
  const saved = decision === 'remove' ? less : before
  const ok = saved.filter(({ name }) => name === '駅').length === 1
  return (
    <>
      <div className="sheet-title">
        <h2>{want === 'hide' ? '一人目の希望' : 'もう一人の希望'}</h2>
        <span className="slip">写真の見本</span>
      </div>
      <blockquote>{situation.reply}</blockquote>
      <b>{!decision ? '今の写真' : album ? '保存した写真' : '家族に見せる写真'}</b>
      <Album photos={!decision ? before : album ? saved : less} />
      {!decision ? (
        <>
          <button className="secondary" onClick={() => act('hide')}>
            見せるときだけ1枚飛ばす
          </button>
          <button className="secondary" onClick={() => act('remove')}>
            保存した写真から1枚消す
          </button>
        </>
      ) : !album ? (
        <>
          <p>見せる枚数は1枚減りました。まだ確かめていないのはどこでしょう。</p>
          <Next onClick={() => open(true)}>保存した写真を開く</Next>
        </>
      ) : ok ? (
        <>
          <Notice good>
            {want === 'hide'
              ? '駅の写真は残っています。また自分で見られます。'
              : '同じ2枚のうち、1枚だけ残りました。'}
          </Notice>
          <Next onClick={done}>
            {want === 'hide' ? '別の人にも聞いてみる' : '今回の学びを振り返る'}
          </Next>
        </>
      ) : (
        <>
          <Notice>
            {want === 'hide'
              ? '目印に使いたい駅の写真が、保存した写真からも消えています。'
              : '保存した写真には、まだ同じ駅が2枚あります。'}
          </Notice>
          <button
            className="secondary"
            onClick={() => {
              act(undefined)
              open(false)
            }}
          >
            元に戻して試し直す
          </button>
        </>
      )}
      <Hint title="本物の写真はどうなる？">
        使っているのは教材の絵です。スマホやPCの写真には触れません。
      </Hint>
    </>
  )
}
