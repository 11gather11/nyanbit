import { createContext, useContext, useState, type ReactNode } from 'react'

import { useWarnOnClose } from '../lib/useWarnOnClose'
import { cleanCard, issue, readLine, sameCard, testCard, type Card, type FieldTest } from './card'
import { revision, revisionText, type Choice, type Review } from './revision'
import { useTrial } from './worksheet'

type Project = {
  readonly draft: Card
  readonly line: string
  readonly tests: readonly FieldTest[]
  readonly stage: 'edit' | 'try'
  readonly file: Card | undefined
  readonly review?: Review | undefined
}

function useProjectState() {
  const trial = useTrial()
  const [current, setCurrent] = useState<Project>()
  const review = current?.review
  const unsavedEdit =
    review && review.stage !== 'kept' && review.value !== revisionText(review.before, review.spot)
  const dirty =
    !!current &&
    (!current.file || !sameCard(cleanCard(current.draft), current.file) || !!unsavedEdit)
  useWarnOnClose(dirty)

  function start(draft: Card, fromFile = false) {
    setCurrent({
      draft,
      line: readLine(fromFile ? 'getAll' : 'get'),
      stage: 'edit',
      tests: [],
      file: fromFile ? draft : undefined,
    })
  }
  function edit(draft: Card) {
    if (!current) return
    setCurrent({ ...current, draft, tests: [], stage: 'edit', review: undefined })
  }
  function change(patch: Partial<Pick<Project, 'line' | 'stage' | 'tests' | 'review'>>) {
    if (!current) return
    setCurrent({ ...current, ...patch })
  }
  function downloaded(card: Card) {
    setCurrent((p) =>
      p && !issue(p.draft) && sameCard(cleanCard(p.draft), card) ? { ...p, file: card } : p,
    )
  }
  function revise(choice: Choice) {
    if (!current || !review || review.stage !== 'compared') return
    const next = revision(review)
    if (!next.ok || !next.result.match) return
    const picked = choice === 'after' ? next.after : review.before
    const tests = current.tests
      .filter((t) => t.method === 'getAll')
      .map((t) => testCard(picked, t.method, t.checked))
    setCurrent({
      ...current,
      draft: picked,
      tests,
      line: readLine('getAll'),
      stage: 'try',
      review: { ...review, stage: 'kept', choice },
    })
  }
  return {
    current,
    trial,
    dirty,
    start,
    edit,
    change,
    downloaded,
    revise,
    discard: () => setCurrent(undefined),
  }
}

const ProjectContext = createContext<ReturnType<typeof useProjectState> | null>(null)

export function ProjectProvider({ children }: { readonly children: ReactNode }) {
  return <ProjectContext value={useProjectState()}>{children}</ProjectContext>
}

export function useProject() {
  const project = useContext(ProjectContext)
  if (!project) throw new Error('Missing ProjectProvider')
  return project
}
