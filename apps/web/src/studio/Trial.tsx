import { Download, NotebookPen } from 'lucide-react'

import type { Locale } from '../lesson/types'
import { useProject } from './project'
import { steps } from './worksheet'

export function Trial({ locale }: { readonly locale: Locale }) {
  const ja = locale === 'ja'
  const { trial } = useProject()
  const { notes, started, dirty } = trial
  return (
    <details className="st-sheet" id="my-task">
      <summary>
        <NotebookPen size={22} aria-hidden="true" />
        {ja ? '自分の困りごとを試す' : 'Bring your own problem'}
        {dirty && <small>{ja ? '未保存' : 'Unsaved'}</small>}
      </summary>
      <div className="st-stack">
        <p>
          {ja
            ? '紙でも、作ったアプリでも大丈夫。まずは一言だけ。分からないところは空けておこう。'
            : 'Try it on paper or in your app. Start with a few words. Leave anything you don’t know blank.'}
        </p>
        <p className="st-caption">
          {ja
            ? '名前や連絡先は書かないでね。ページを読み直すと消えます。残すときは、自分の端末に保存しよう。'
            : 'Leave out names and contact details. Reloading will clear this sheet. Download a copy to keep it.'}
        </p>
        <details>
          <summary>{ja ? '書き方の例を見る' : 'See a worked example'}</summary>
          <ol className="st-directions">
            <li>
              {ja
                ? '当番の人が、明日の当番を見つけにくい。交代の申し込みはあとで。'
                : 'Helpers struggle to find tomorrow’s shift. Shift swaps can wait.'}
            </li>
            <li>
              {ja
                ? '日曜に「明日」を押した。次の月曜がほしいのに、過ぎた月曜が出た。曜日だけで探すのをやめ、日付も使う。'
                : 'On Sunday I tapped Tomorrow. I wanted next Monday but got last Monday. I’ll use the date as well as the weekday.'}
            </li>
            <li>
              {ja
                ? '日曜にもう一度試すと次の月曜が出た。金曜から土曜も見られる。自分で試しただけなので、次は当番の人に聞く。'
                : 'Sunday now shows next Monday. Friday still leads to Saturday. So far I’ve only tested it myself. Next I’ll ask a helper.'}
            </li>
          </ol>
        </details>
        {steps.map((step, i) => (
          <details key={step.title.en} open={i === 0} className="st-sheet-step">
            <summary>
              <span aria-hidden="true">{i + 1}</span>
              {step.title[locale]}
            </summary>
            <div className="st-stack">
              {step.fields.map((f) => (
                <label key={f.id} className="st-field">
                  {f[locale]}
                  <textarea
                    rows={2}
                    autoComplete="off"
                    value={notes[f.id] ?? ''}
                    onChange={(event) => trial.write(f.id, event.target.value)}
                  />
                </label>
              ))}
            </div>
          </details>
        ))}
        <div className="st-row">
          <button className="btn primary" type="button" onClick={() => trial.save(locale)}>
            <Download aria-hidden="true" size={18} />
            {ja ? '実験シートを保存' : 'Download my worksheet'}
          </button>
          {started && (
            <button
              className="nb-plain"
              type="button"
              onClick={() => {
                if (
                  confirm(
                    ja
                      ? '実験シートの書き込みを全部消しますか？'
                      : 'Clear all your answers on this sheet?',
                  )
                )
                  trial.clear()
              }}
            >
              {ja ? '白紙に戻す' : 'Clear sheet'}
            </button>
          )}
        </div>
        <p className="st-caption">
          {ja
            ? '自分用のテキストファイルです。回答は作品にも、工房の記録にも入りません。空のまま保存して、あとで書き込めます。'
            : 'This is a text file for you. Your notes stay out of your projects and studio progress. You can download a blank copy to fill in later.'}
        </p>
      </div>
    </details>
  )
}
