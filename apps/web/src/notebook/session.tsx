import {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'

import { Link } from '../components/Link'
import type { Locale } from '../lesson/types'
import { useWarnOnClose } from '../lib/useWarnOnClose'
import { change, parseNotebook, serializeNotebook, type Change, type Notebook } from './model'
import { notebookPath } from './starters'
import { readNotebook, subscribeNotebook, writeNotebook, type Snapshot } from './storage'

export type Revision = {
  readonly base: Snapshot
  readonly replacing: boolean
  readonly book: Notebook
}

type Draft = Revision & { readonly previous?: Notebook }

function sameList(left: Notebook, right: Notebook | undefined) {
  return !!right && (left === right || serializeNotebook(left) === serializeNotebook(right))
}

function useSession() {
  const raw = useSyncExternalStore(subscribeNotebook, readNotebook, () => null)
  const saved = useMemo(() => parseNotebook(raw ?? null), [raw])
  const [draft, setDraft] = useState<Draft>()
  if (draft && sameList(draft.book, saved)) setDraft(undefined)
  const current: Revision | undefined =
    draft ?? (saved && { base: raw, replacing: false, book: saved })
  const dirty = !!draft

  useWarnOnClose(dirty)

  function begin(next: Notebook) {
    setDraft({ base: raw, replacing: raw != null, book: next })
  }

  function apply({ book, base, replacing }: Revision, action: Change) {
    const next = change(book, action)
    if (sameList(next, book)) return
    setDraft({ base, replacing, previous: book, book: next })
  }

  function undo() {
    if (draft?.previous)
      setDraft({ base: draft.base, replacing: draft.replacing, book: draft.previous })
  }

  function store(value: Notebook | null) {
    const result = writeNotebook(raw, value)
    if (result === 'stored') setDraft(undefined)
    return result
  }

  return {
    current,
    dirty,
    conflict: !!draft && raw !== draft.base,
    canUndo: !!draft?.previous,
    unavailable: raw === undefined,
    unreadable: raw != null && !saved,
    hasCopy: raw != null,
    replacing: !!draft?.replacing,
    begin,
    apply,
    undo,
    store,
    discard: () => setDraft(undefined),
  }
}

const Session = createContext<ReturnType<typeof useSession> | null>(null)

export function NotebookProvider({ children }: { readonly children: ReactNode }) {
  const value = useSession()
  return <Session value={value}>{children}</Session>
}

export function useNotebook() {
  const session = useContext(Session)
  if (!session) throw new Error('Missing NotebookProvider')
  return session
}

export function NotebookLink({
  locale,
  className,
}: {
  readonly locale: Locale
  readonly className: string
}) {
  const { current, dirty } = useNotebook()
  const ja = locale === 'ja'
  const label = dirty
    ? ja
      ? '編集中のメモに戻る'
      : 'Keep editing my list'
    : current
      ? ja
        ? '保存したメモを開く'
        : 'Open my saved list'
      : ja
        ? '自分のメモを作る'
        : 'Make my checklist'
  return (
    <Link href={notebookPath(locale)} className={className}>
      {label}
      <span aria-hidden="true">→</span>
    </Link>
  )
}
