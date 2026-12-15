import { FolderOpen } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { maxPortableBytes } from '../lib/portable'

type Props<T> = {
  readonly label: string
  readonly button: string
  readonly className: string
  readonly parse: (text: string) => T | undefined
  readonly open: (data: T) => void
  readonly error: (failed: boolean) => void
}

export function OpenLocalFile<T>({ label, button, className, parse, open, error }: Props<T>) {
  const input = useRef<HTMLInputElement>(null)
  const [file, select] = useState<File>()
  const finish = useEffectEvent((text: string | undefined) => {
    select(undefined)
    const data = text === undefined ? undefined : parse(text)
    if (data === undefined) error(true)
    else open(data)
  })
  useEffect(() => {
    if (!file) return
    let canceled = false
    const read = file.size > maxPortableBytes ? Promise.resolve(undefined) : file.text()
    void read
      .catch(() => undefined)
      .then((text) => {
        if (!canceled) finish(text)
      })
    return () => {
      canceled = true
    }
  }, [file])

  return (
    <>
      <input
        ref={input}
        type="file"
        accept=".html,text/html"
        hidden
        aria-label={label}
        onChange={(event) => {
          const source = event.target.files?.[0]
          event.target.value = ''
          if (source) {
            error(false)
            select(source)
          }
        }}
      />
      <button
        type="button"
        className={className}
        disabled={!!file}
        onClick={() => input.current?.click()}
      >
        <FolderOpen size={18} aria-hidden="true" />
        {button}
      </button>
    </>
  )
}
