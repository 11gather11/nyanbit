import { useId, useRef, useState, type FormEvent } from 'react'

import type { CompanionView } from '../companion/achievements'
import {
  nicknameLength,
  nicknameLimit,
  parseNickname,
  saveCat,
  type CompanionCat,
} from '../companion/companion'
import { useCompanionState } from '../companion/hooks'
import {
  coatColours,
  coats,
  defaultLook,
  patterns,
  wears,
  type Coat,
  type Pattern,
  type Wear,
} from '../companion/look'
import { companionText } from '../companion/text'
import type { Locale } from '../lesson/types'
import { closeOnBackdrop } from './AiSheet'
import { Cat, CatFace } from './Cat'

type Draft = {
  readonly name: string
  readonly coat: Coat
  readonly pattern: Pattern
  readonly wear: Wear | undefined
}

const firstDraft: Draft = { name: '', coat: 'ginger', pattern: 'plain', wear: undefined }

/** The learner's own cat: how it looks, how it has grown, what it has earned, and its editor. */
export function CompanionPanel({ locale }: { readonly locale: Locale }) {
  const text = companionText[locale]
  const { record, view, look } = useCompanionState()
  const { cat } = record
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState<Draft>()
  const earned = view.achievements.filter((a) => a.earned).length

  const open = () => {
    setDraft(cat ? { ...cat, name: cat.name } : firstDraft)
    dialogRef.current?.showModal()
  }

  return (
    <section className="companion" aria-labelledby={titleId}>
      <div className="companion-scene pixel-scene">
        <Cat
          look={look ?? defaultLook}
          mood="happy"
          name={cat?.name}
          label={cat ? text.preview(cat.name) : text.title}
        />
      </div>
      <div className="companion-body">
        <h2 id={titleId}>{cat ? text.yours(cat.name) : text.title}</h2>
        {cat ? (
          <p className="companion-growth">
            <span className="badge">{text.growth[view.growth]}</span>{' '}
            {view.toNextGrowth === undefined
              ? text.grown
              : text.toGrow(
                  view.toNextGrowth,
                  text.growth[view.growth === 'kitten' ? 'young' : 'adult'],
                )}
          </p>
        ) : (
          <p className="companion-lead">{text.emptyLead}</p>
        )}
        <NextGoal view={view} locale={locale} />
        <button type="button" className="btn primary companion-edit" onClick={open}>
          {cat ? text.edit : text.create}
        </button>
        <details className="companion-achievements">
          <summary>{text.achievementsTitle(earned, view.achievements.length)}</summary>
          <ul>
            {view.achievements.map((achievement) => {
              const about = text.achievements[achievement.id]
              return (
                <li key={achievement.id} className={achievement.earned ? 'earned' : undefined}>
                  <span className="achievement-state">
                    {achievement.earned ? `★ ${text.earned}` : `・ ${text.locked}`}
                  </span>
                  <span className="achievement-name">{about.name}</span>
                  <span className="achievement-how">
                    {about.how}
                    {achievement.reward && ` ・ ${text.reward(text.wears[achievement.reward])}`}
                  </span>
                </li>
              )
            })}
          </ul>
        </details>
      </div>
      <dialog
        className="sheet wide-sheet companion-sheet"
        ref={dialogRef}
        aria-labelledby={`${titleId}-editor`}
        onClick={closeOnBackdrop}
        onClose={() => setDraft(undefined)}
      >
        {draft && (
          <Editor
            locale={locale}
            draft={draft}
            change={setDraft}
            view={view}
            titleId={`${titleId}-editor`}
            close={() => dialogRef.current?.close()}
          />
        )}
      </dialog>
    </section>
  )
}

function NextGoal({ view, locale }: { readonly view: CompanionView; readonly locale: Locale }) {
  const text = companionText[locale]
  const { next } = view
  if (!next) return <p className="companion-next">{text.allEarned}</p>
  return (
    <p className="companion-next">
      {text.next(text.achievements[next.id].how)}
      {next.reward && ` ・ ${text.reward(text.wears[next.reward])}`}
    </p>
  )
}

function Editor({
  locale,
  draft,
  change,
  view,
  titleId,
  close,
}: {
  readonly locale: Locale
  readonly draft: Draft
  readonly change: (draft: Draft) => void
  readonly view: CompanionView
  readonly titleId: string
  readonly close: () => void
}) {
  const text = companionText[locale]
  const id = useId()
  const parsed = parseNickname(draft.name)
  const set = (part: Partial<Draft>) => change({ ...draft, ...part })
  const look = { ...draft, growth: view.growth }
  // The field may hold more than fits while typing; the counter says so instead of cutting it off.
  const length = nicknameLength(draft.name.trim())

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!parsed.ok) return
    const cat: CompanionCat = {
      name: parsed.name,
      coat: draft.coat,
      pattern: draft.pattern,
      wear: draft.wear && view.unlocked.has(draft.wear) ? draft.wear : undefined,
    }
    saveCat(cat)
    close()
  }

  return (
    <form onSubmit={save} className="companion-form">
      <h2 id={titleId}>{text.editorTitle}</h2>
      <div className="companion-preview pixel-scene">
        <Cat
          look={look}
          mood="happy"
          name={parsed.ok ? parsed.name : undefined}
          label={text.preview(parsed.ok ? parsed.name : '?')}
        />
      </div>
      <div className="companion-name">
        <label htmlFor={`${id}-name`}>{text.nameLabel}</label>
        <input
          id={`${id}-name`}
          value={draft.name}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          aria-invalid={!parsed.ok && draft.name !== ''}
          aria-describedby={`${id}-help ${id}-count`}
          onChange={(event) => set({ name: event.target.value })}
        />
        <p className="companion-count" id={`${id}-count`} aria-live="polite">
          {!parsed.ok && draft.name !== ''
            ? text.nameError[parsed.reason]
            : text.nameCount(length, nicknameLimit)}
        </p>
        <p className="companion-help" id={`${id}-help`}>
          {text.nameHelp}
        </p>
      </div>
      <fieldset className="companion-pick swatches">
        <legend>{text.coatLegend}</legend>
        {coats.map((coat) => (
          <label key={coat}>
            <input
              type="radio"
              name={`${id}-coat`}
              checked={draft.coat === coat}
              onChange={() => set({ coat })}
            />
            <span
              className="swatch"
              aria-hidden="true"
              style={{ background: coatColours[coat].o }}
            />
            <span>{text.coats[coat]}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="companion-pick">
        <legend>{text.patternLegend}</legend>
        {patterns.map((pattern) => (
          <label key={pattern}>
            <input
              type="radio"
              name={`${id}-pattern`}
              checked={draft.pattern === pattern}
              onChange={() => set({ pattern })}
            />
            <CatFace className="pick-face" look={{ ...look, pattern, wear: undefined }} />
            <span>{text.patterns[pattern]}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="companion-pick wears">
        <legend>{text.wearLegend}</legend>
        <label>
          <input
            type="radio"
            name={`${id}-wear`}
            checked={draft.wear === undefined}
            onChange={() => set({ wear: undefined })}
          />
          <span>{text.noWear}</span>
        </label>
        {wears.map((wear) => {
          const open = view.unlocked.has(wear)
          const how = lockedHow(view, wear)
          return (
            <label key={wear} className={open ? undefined : 'locked'}>
              <input
                type="radio"
                name={`${id}-wear`}
                checked={draft.wear === wear}
                disabled={!open}
                onChange={() => set({ wear })}
              />
              <span>
                {text.wears[wear]}
                {!open && how && (
                  <small className="pick-lock">
                    <span aria-hidden="true">🔒 </span>
                    {text.achievements[how].how}
                  </small>
                )}
              </span>
            </label>
          )
        })}
      </fieldset>
      <div className="sheet-row companion-actions">
        <button type="button" className="btn ghost" onClick={close}>
          {text.cancel}
        </button>
        <button type="submit" className="btn primary" disabled={!parsed.ok}>
          {text.save}
        </button>
      </div>
    </form>
  )
}

function lockedHow(view: CompanionView, wear: Wear) {
  return view.achievements.find((a) => a.reward === wear && !a.earned)?.id
}

/** The learner's cat's name, shown beside a lesson cat whose tag the lesson controls. */
export function CatNick({ locale }: { readonly locale: Locale }) {
  const { record, look } = useCompanionState()
  if (!record.cat || !look) return null
  return (
    <p className="cat-nick">
      <CatFace className="nick-face" look={look} />
      <span className="sr-only">{companionText[locale].nickLabel}</span>
      {record.cat.name}
    </p>
  )
}

/** The learner's cat cheering, for the first clear of an activity. */
export function CheerCat({ locale }: { readonly locale: Locale }) {
  const { record, look } = useCompanionState()
  return (
    <p className="cheer">
      <CatFace className="cheer-cat" look={look ?? defaultLook} mood="happy" />
      <span>{companionText[locale].cheer(record.cat?.name)}</span>
    </p>
  )
}

/** Marks where the learner goes next on the map: their own cat once they made one. */
export function HereMark() {
  const { look } = useCompanionState()
  return look ? <CatFace className="here-mark" look={look} /> : '▶'
}
