import { ArrowRight, BookOpenCheck, Check, FlaskConical, Pencil, Save } from 'lucide-react'
import { useRef, useState } from 'react'

import { CatFace } from '../components/Cat'
import { Link } from '../components/Link'
import type { Locale } from '../lesson/types'
import { useFocusAfterUpdate } from '../lib/useFocusAfterUpdate'
import { studioPath } from '../studio/catalog'
import { StudioLink } from '../studio/Guide'
import { Board } from './Board'
import { DisplayRule } from './DisplayRule'
import { Edit, type Editor } from './Edit'
import { Files } from './Files'
import { Header } from './Header'
import { Inside } from './Inside'
import { Lab } from './Lab'
import type { Change, Notebook } from './model'
import { ObjectArt } from './Objects'
import { useNotebook, type Revision } from './session'
import { stampLine } from './stamp'
import { starters } from './starters'

type Mode = 'pick' | 'build' | 'use'
type Panel = {
  readonly source: Revision
  readonly target: Editor | 'copy' | 'bag'
}

export function NotebookPage({ locale }: { readonly locale: Locale }) {
  const ja = locale === 'ja'
  const project = useNotebook()
  const { dirty } = project
  const [panel, setPanel] = useState<Panel>()
  const source = panel?.source ?? project.current
  const book = source?.book
  const [mode, setMode] = useState<Mode>(dirty ? 'build' : 'use')
  const [notice, setNotice] = useState('')
  const [all, setAll] = useState(false)
  const [problem, setProblem] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const afterUpdate = useFocusAfterUpdate()
  const picking = !book || mode === 'pick'
  const building = mode === 'build'

  function openPanel(target: Panel['target']) {
    if (source) setPanel({ source, target })
  }

  function switchTo(next: Mode) {
    setMode(next)
    setNotice('')
    setAll(false)
    afterUpdate(() => {
      heading.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
  }

  function start(next: Notebook) {
    if (
      dirty &&
      !confirm(
        ja
          ? '編集中の内容を手放して、別のメモを開きますか？'
          : 'Discard your unsaved edits and open another list?',
      )
    )
      return
    project.begin(next)
    setProblem('')
    switchTo('build')
  }

  function save() {
    if (!book) return
    if (project.conflict || project.replacing || project.unreadable) {
      const prompt = project.conflict
        ? ja
          ? '別のタブで保存内容が変わりました。今のメモで上書きしますか？'
          : 'The stored list changed in another tab. Replace it with this one?'
        : ja
          ? '前のメモを今のメモで置き換えますか？　前のメモは戻せません。'
          : 'Replace the previous list with this one? You cannot undo this.'
      if (!confirm(prompt)) return
    }
    const result = project.store(book)
    if (result === 'stored') {
      setProblem('')
      switchTo('use')
    } else if (result === 'changed') {
      setProblem(
        ja
          ? '別のタブで内容が変わったため、保存を止めました。'
          : 'The list changed elsewhere. Nothing was saved.',
      )
    } else {
      setProblem(
        ja
          ? '保存できませんでした。下の「ファイルに保存」を使えます。'
          : 'Could not save in this browser. Choose Save to file below.',
      )
    }
  }

  function apply(action: Change) {
    if (!source) return
    const { book } = source
    project.apply(source, action)
    const item = 'id' in action ? book.items.find((entry) => entry.id === action.id) : undefined
    switch (action.type) {
      case 'toggle':
        if (!item) return
        if (item.marked)
          setNotice(ja ? `${item.name}の印を外しました。` : `Unchecked ${item.name}.`)
        else if (book.hideMarked && !all)
          setNotice(
            ja
              ? `${item.name}に「${book.stamp}」。「全部」で見返せます。`
              : `Marked ${item.name} “${book.stamp}”. Choose All to find it.`,
          )
        else
          setNotice(
            ja
              ? `${item.name}に「${book.stamp}」の印をつけました。`
              : `Marked ${item.name} “${book.stamp}”.`,
          )
        break
      case 'rule':
        setAll(false)
        setNotice(
          action.hideMarked
            ? ja
              ? 'チェックした項目は「全部」に残ります。'
              : 'Checked items stay in All.'
            : ja
              ? '印も一緒に見えるようにしました。'
              : 'Checkmarks now stay in view.',
        )
        break
      case 'finish':
        setNotice(ja ? '完了のメッセージを外しました。' : 'Removed the completion message.')
        break
      case 'stamp':
        setNotice(
          ja
            ? `印の言葉は「${action.stamp}」。項目を押して試そう。`
            : `The label is now “${action.stamp}”. Try checking an item.`,
        )
        break
      case 'add':
        setNotice(ja ? `${action.name}を追加しました。` : `Added ${action.name}.`)
        break
      case 'rename':
      case 'title':
        setNotice(ja ? '名前を変えました。' : 'Name changed.')
        break
      case 'remove':
        setNotice(ja ? `${item?.name}を削除しました。` : `Removed ${item?.name}.`)
        break
      case 'clearMarks':
        setNotice(ja ? '項目はそのまま、印を外しました。' : 'Cleared the checks. All items remain.')
        break
    }
  }

  const status = dirty
    ? ja
      ? '未保存'
      : 'Unsaved changes'
    : ja
      ? 'このブラウザに保存済み'
      : 'Saved in this browser'

  return (
    <>
      <Header locale={locale} page="notebook" />
      <main className="nb-main">
        <header className="nb-page-heading">
          <div>
            <p className="nb-overline">
              <span className="nb-spark" aria-hidden="true" />
              {ja ? 'はじめてのアプリ' : 'My first app'}
            </p>
            <h1 ref={heading} tabIndex={-1}>
              {picking
                ? ja
                  ? '何を覚えておきたい？'
                  : 'What will you keep track of?'
                : building
                  ? ja
                    ? 'メモを作ろう'
                    : 'Make it yours'
                  : ja
                    ? 'わたしのチェックメモ'
                    : 'My checklist'}
            </h1>
          </div>
          {!picking && (
            <div className="nb-save">
              <span role="status" className={dirty ? 'nb-unsaved' : 'nb-saved'}>
                {!dirty && <Check size={18} aria-hidden="true" />}
                {status}
              </span>
              {dirty && (
                <button
                  className="btn primary"
                  type="button"
                  aria-describedby="nb-privacy"
                  onClick={save}
                >
                  <Save size={18} aria-hidden="true" />
                  {ja ? 'ブラウザに保存' : 'Save here'}
                </button>
              )}
            </div>
          )}
        </header>
        {project.unreadable && (
          <p role="alert" className="nb-error">
            {ja
              ? '前のメモを読み取れませんでした。置き換えるまで、前のデータには触れません。'
              : 'Could not read the previous list. Its data stays intact until you choose to replace it.'}
          </p>
        )}
        {project.unavailable && (
          <p className="nb-error">
            {ja
              ? 'ブラウザの保存が使えません。ファイルに保存して持ち帰れます。'
              : 'Browser storage is unavailable. You can save to a file.'}
          </p>
        )}
        {project.conflict && (
          <p role="alert" className="nb-error">
            {ja
              ? '別のタブで保存内容が変わりました。どちらを残すか決める前に、ファイルに保存できます。'
              : 'The stored list changed elsewhere. You can save a file before deciding which copy to keep.'}
          </p>
        )}
        {problem && (
          <p role="alert" className="nb-error">
            {problem}
          </p>
        )}

        {picking ? (
          <>
            <div className="nb-paper-guide">
              <h2>{ja ? '紙でも試せます' : 'Try it on paper'}</h2>
              <p>
                {ja
                  ? '画面で作るにはJavaScriptが必要です。紙に明日の持ちものを二つ書き、一つ入れたら印をつけよう。取り出したら、印はどうなる？'
                  : 'The editor needs JavaScript. Write two things to pack on paper. Check one as you pack it. What happens to the check if you take it out?'}
              </p>
            </div>
            <Picker locale={locale} start={start} />
            {book && (
              <button
                className="nb-plain"
                type="button"
                onClick={() => switchTo(dirty ? 'build' : 'use')}
              >
                {ja ? '← 今のメモに戻る' : '← Back to my list'}
              </button>
            )}
          </>
        ) : (
          <>
            <div className="nb-desk">
              <Board
                locale={locale}
                book={book}
                edit={building ? openPanel : undefined}
                toggle={(item) => apply({ type: 'toggle', id: item.id })}
                clear={() => apply({ type: 'clearMarks' })}
                showAll={all}
                onView={(show) => {
                  setAll(show)
                  setNotice('')
                }}
                notice={
                  notice ||
                  (book.items.length
                    ? ja
                      ? '項目を押して、印をつけたり外したりできます。'
                      : 'Select an item to check or uncheck it.'
                    : building
                      ? ja
                        ? 'まず一つ、書いてみよう。'
                        : 'Start with one item.'
                      : ja
                        ? '「メモを編集」から項目を追加できます。'
                        : 'Choose Edit my list to add an item.')
                }
                undo={
                  project.canUndo
                    ? () => {
                        project.undo()
                        setNotice(ja ? '一つ前に戻しました。' : 'Undid your last change.')
                      }
                    : undefined
                }
              />
              <div className="nb-side">
                <div className="nb-row">
                  <button
                    type="button"
                    className="btn nb-mint"
                    onClick={() => switchTo(building ? 'use' : 'build')}
                  >
                    {building ? (
                      <BookOpenCheck size={18} aria-hidden="true" />
                    ) : (
                      <Pencil size={18} aria-hidden="true" />
                    )}
                    {building
                      ? ja
                        ? '使ってみる'
                        : 'Use my list'
                      : ja
                        ? 'メモを編集'
                        : 'Edit my list'}
                  </button>
                  {book.items.length > 0 && (
                    <button type="button" className="nb-plain" onClick={() => openPanel('copy')}>
                      <FlaskConical size={17} aria-hidden="true" />
                      {ja ? 'コピーで実験' : 'Try a copy'}
                    </button>
                  )}
                </div>
                {building ? (
                  <Rules
                    book={book}
                    locale={locale}
                    edit={() => openPanel({ kind: 'stamp', stamp: book.stamp })}
                    apply={apply}
                  />
                ) : (
                  <section className="nb-help">
                    <CatFace mood="happy" />
                    <p>
                      {dirty
                        ? ja
                          ? '明日も使うなら「ブラウザに保存」を押そう。'
                          : 'Choose Save here to use this list tomorrow.'
                        : ja
                          ? 'トップの「保存したメモを開く」でまた使えます。工房の相談にも挑戦しよう。'
                          : 'Choose “Open my saved list” on the home page to return. Try a studio project next.'}
                    </p>
                  </section>
                )}
                <button className="nb-question" type="button" onClick={() => openPanel('bag')}>
                  <ObjectArt kind="bag" packed />
                  <span>
                    <small>{ja ? 'AIの提案を試す' : 'Test an AI suggestion'}</small>
                    {ja ? '印があれば、忘れものなし？' : 'Does a check mean it’s packed?'}
                  </span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
                {book.items.length > 0 && <Inside book={book} all={all} locale={locale} />}
              </div>
            </div>
            <section className="st-bridge">
              <h2>{ja ? '次は、メモの動きを自分で決めよう' : 'Choose how your list works'}</h2>
              <p>
                {ja
                  ? 'まちの相談を解きながら、表示の条件を変えたり、全部に印がついたら出す言葉を作ったりできます。'
                  : 'Solve problems around town, choose a display rule and add a message when every item is checked.'}
              </p>
              <div className="st-row">
                <StudioLink locale={locale} />
                <Link className="nb-plain" href={studioPath(locale, 'ready')}>
                  {ja ? '完了の言葉を作る' : 'Make a completion message'} →
                </Link>
              </div>
            </section>
            <div className="nb-row nb-options">
              <button type="button" className="nb-plain" onClick={() => switchTo('pick')}>
                {ja ? '別のメモを作る' : 'Make a new list'}
              </button>
              {dirty && (
                <button
                  type="button"
                  className="nb-plain"
                  onClick={() => {
                    if (
                      !confirm(
                        ja
                          ? '保存していない変更を取り消しますか？'
                          : 'Discard your unsaved changes?',
                      )
                    )
                      return
                    project.discard()
                    switchTo('use')
                    setProblem('')
                  }}
                >
                  {ja ? '変更を取り消す' : 'Discard changes'}
                </button>
              )}
            </div>
            {panel &&
              (typeof panel.target === 'string' ? (
                <Lab
                  locale={locale}
                  book={book}
                  kind={panel.target}
                  changeRule={(hideMarked) => apply({ type: 'rule', hideMarked })}
                  close={() => setPanel(undefined)}
                />
              ) : (
                <Edit
                  locale={locale}
                  editor={panel.target}
                  apply={apply}
                  close={() => setPanel(undefined)}
                />
              ))}
          </>
        )}
        <Files
          expanded={
            !!problem ||
            project.conflict ||
            project.unavailable ||
            (!picking && !building && !dirty)
          }
          locale={locale}
          open={start}
          deleted={() => {
            setProblem('')
            switchTo('pick')
          }}
        />
        <p id="nb-privacy" className="nb-privacy">
          {ja
            ? '「ブラウザに保存」で、このブラウザにメモを1枚だけ残せます。同じブラウザを使う人にも見えます。内容は送信されません。'
            : 'Save here keeps one list in this browser. Others using it can see the list. Nothing is sent.'}
        </p>
      </main>
    </>
  )
}

function Picker({
  locale,
  start,
}: {
  readonly locale: Locale
  readonly start: (next: Notebook) => void
}) {
  const ja = locale === 'ja'
  const choices = {
    bag: ja ? '持ちもの' : 'Packing',
    plant: ja ? '水やり' : 'Watering plants',
    blank: ja ? '自分で決める' : 'Start from scratch',
  }
  return (
    <>
      <p className="nb-lead">
        {ja
          ? '使いたい場面を一つ選ぼう。名前も中身も、あとから変えられます。'
          : 'Pick a starting point. You can change every name and item.'}
      </p>
      <div className="nb-choices">
        {(['bag', 'plant', 'blank'] as const).map((kind) => {
          const sample = starters[locale][kind]
          return (
            <button key={kind} type="button" onClick={() => start(sample)}>
              <ObjectArt kind={kind} />
              <strong>
                {choices[kind]} <ArrowRight size={18} aria-hidden="true" />
              </strong>
              <span>
                {sample.items.map((item) => item.name).join(ja ? '、' : ', ') ||
                  (ja ? '白紙から作る' : 'A blank list')}
              </span>
            </button>
          )
        })}
      </div>
    </>
  )
}

function Rules({
  book,
  locale,
  edit,
  apply,
}: {
  readonly book: Notebook
  readonly locale: Locale
  readonly edit: () => void
  readonly apply: (action: Change) => void
}) {
  const ja = locale === 'ja'
  return (
    <section className="nb-rules">
      <h2>{ja ? 'チェックしたら？' : 'When I check an item…'}</h2>
      <DisplayRule
        locale={locale}
        hideMarked={book.hideMarked}
        choose={(hideMarked) => apply({ type: 'rule', hideMarked })}
      />
      <p className="nb-hint">
        {book.hideMarked
          ? ja
            ? '印をつけたら、残りだけ表示。「全部」で見返せます。'
            : 'Show what’s left. Choose All to see checked items.'
          : ja
            ? '印をつけても、項目はそのまま残ります。'
            : 'Checked items stay in view.'}
      </p>
      {book.finish && (
        <div className="nb-hint">
          <p>
            {ja ? '全部に印がついたら' : 'Once everything is checked'} <b>{book.finish}</b>
          </p>
          <button
            className="nb-plain"
            type="button"
            onClick={() => apply({ type: 'finish', text: null })}
          >
            {ja ? '完了のメッセージを外す' : 'Remove completion message'}
          </button>
        </div>
      )}
      <button type="button" className="nb-line" onClick={edit}>
        <code>{stampLine(book.stamp)}</code>
        <span>
          <Pencil size={16} aria-hidden="true" />
          {ja ? '印の言葉を変える' : 'Change the label'}
        </span>
      </button>
    </section>
  )
}
