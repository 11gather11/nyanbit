import { useCallback, useId, useRef, useState, type MouseEvent, type RefObject } from 'react'

import { ui } from '../i18n'
import { aiPrompt, helpAsks, type AiContext, type HelpAsk } from '../lesson/ai'

export type AiSheetControl = {
  readonly dialogRef: RefObject<HTMLDialogElement | null>
  readonly askId: string
  readonly setAskId: (id: string) => void
  readonly isOpen: boolean
  readonly setOpen: (open: boolean) => void
  readonly open: (askId?: string) => void
}

export function useAiSheet(firstAsk = 'hint'): AiSheetControl {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [askId, setAskId] = useState(firstAsk)
  const [isOpen, setOpen] = useState(false)
  const open = useCallback((id?: string) => {
    if (id) setAskId(id)
    setOpen(true)
    dialogRef.current?.showModal()
  }, [])
  return { dialogRef, askId, setAskId, isOpen, setOpen, open }
}

// One sheet for every activity: pick a request, read and edit the text, then copy it yourself.
// Nothing is sent from here.
export function AiSheet({
  control,
  context,
  asks,
}: {
  readonly control: AiSheetControl
  readonly context: AiContext
  // Requests that only make sense for this activity, after the shared ones.
  readonly asks: readonly HelpAsk[]
}) {
  const id = useId()
  const t = ui[context.locale]
  const all = [...helpAsks(context.locale), ...asks]
  const ask = all.find((candidate) => candidate.id === control.askId) ?? all[0]
  const [shareDraft, setShareDraft] = useState(false)
  const [edit, setEdit] = useState<{ readonly base: string; readonly text: string }>()
  const [status, setStatus] = useState('')
  const textRef = useRef<HTMLTextAreaElement>(null)

  // Built only while open: the context changes with every keystroke in the practice.
  const generated = control.isOpen && ask ? aiPrompt(context, ask, { shareDraft }) : ''
  // An edit belongs to the text it was made on; choosing another request starts fresh.
  const edited = edit?.base === generated ? edit.text : undefined
  const text = edited ?? generated

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus(t.copied)
    } catch {
      textRef.current?.select()
      setStatus(t.copyFailed)
    }
  }

  return (
    <dialog
      className="sheet wide-sheet"
      ref={control.dialogRef}
      aria-labelledby={`${id}-title`}
      onClick={closeOnBackdrop}
      onClose={() => {
        control.setOpen(false)
        setStatus('')
        setShareDraft(false)
        setEdit(undefined)
      }}
    >
      <form method="dialog">
        <h2 id={`${id}-title`}>{t.learnWithAi}</h2>
        <p className="sheet-lead">{t.aiLead}</p>
        <fieldset className="asks">
          <legend>{t.aiAskLegend}</legend>
          {all.map((candidate) => (
            <label key={candidate.id} className="ask">
              <input
                type="radio"
                name={`${id}-ask`}
                value={candidate.id}
                checked={candidate.id === ask?.id}
                onChange={() => {
                  control.setAskId(candidate.id)
                  setStatus('')
                }}
              />
              <span>{candidate.label}</span>
            </label>
          ))}
        </fieldset>
        {context.code && (
          <div className="ai-share">
            <label className="switch">
              <input
                type="checkbox"
                checked={shareDraft}
                onChange={(event) => {
                  setShareDraft(event.target.checked)
                  setStatus('')
                }}
              />
              <span>{context.code.unit === 'line' ? t.ai.share : t.ai.shareProgram}</span>
            </label>
            <p>{t.ai.shareNote}</p>
          </div>
        )}
        <label className="ai-label" htmlFor={`${id}-text`}>
          {t.aiTextLabel}
        </label>
        <textarea
          id={`${id}-text`}
          ref={textRef}
          rows={9}
          value={text}
          spellCheck={false}
          onChange={(event) => setEdit({ base: generated, text: event.target.value })}
        />
        {edited !== undefined && (
          <p className="ai-edited">
            {t.ai.edited}{' '}
            <button type="button" className="text-link" onClick={() => setEdit(undefined)}>
              {t.ai.resetText}
            </button>
          </p>
        )}
        <p className="copy-status" role="status">
          {status}
        </p>
        <div className="sheet-row">
          <button type="button" className="btn primary" onClick={copy}>
            {t.copy}
          </button>
          {context.markdownPath && (
            <a className="text-link" href={context.markdownPath} target="_blank" rel="noreferrer">
              {t.openMarkdown}
            </a>
          )}
          <button className="btn ghost" value="close">
            {t.close}
          </button>
        </div>
      </form>
    </dialog>
  )
}

export function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
  if (event.target === event.currentTarget) event.currentTarget.close()
}
