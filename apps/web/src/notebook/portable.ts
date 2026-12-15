import type { Locale } from '../lesson/types'
import { embeddedJson, escapeHtml, readEmbedded, templateLicense } from '../lib/portable'
import { parseNotebook, serializeNotebook, type Notebook } from './model'

const start = '<template id="nyanbit-checklist">'
export function readListFile(text: string) {
  return parseNotebook(readEmbedded(text, start) ?? null)
}

export function listHtml(book: Notebook, locale: Locale) {
  const license = templateLicense()
  const ja = locale === 'ja'
  const title = escapeHtml(book.title)
  const stamp = escapeHtml(book.stamp)
  const items = book.items
    .map(
      (item) =>
        `<li><label><input type="checkbox"${item.marked ? ' checked' : ''}><span>${escapeHtml(item.name)}</span><b>${stamp}</b></label></li>`,
    )
    .join('\n')
  const view = book.hideMarked
    ? `<label class="all"><input type="checkbox" id="all">${ja ? '印のついた項目も見る' : 'Show checked items too'}</label>`
    : ''
  const content = items
    ? `${view}
<ul>${items}</ul>
<p class="done" role="status">${book.finish ? escapeHtml(book.finish) : ja ? '残りはありません。' : 'Nothing left to check.'}</p>
<button type="reset">${ja ? '開いたときに戻す' : 'Reset to the original'}</button>`
    : `<p class="empty">${ja ? 'まだ項目がありません。' : 'Your list is empty.'}</p>`
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${title}</title>
<style>${css}</style>
</head>
<body>
<main>
<form autocomplete="off">
<h1>${title}</h1>
${content}
</form>
<p>${ja ? 'ここでの変更はファイルに残りません。編集するときは、Nyanbitでこのファイルを開いてください。' : 'These changes do not update the file. Open the file in Nyanbit to edit your list.'}</p>
<details><summary>Nyanbit · ${ja ? 'テンプレートのライセンス' : 'Template license'}</summary><pre>${escapeHtml(license)}</pre></details>
</main>
${start}${embeddedJson(serializeNotebook(book))}</template>
</body>
</html>`
}

const css = `
*{box-sizing:border-box}
:root{color-scheme:light dark;--ink:light-dark(#30233f,#fff8e7);--leaf:light-dark(#dcf7e9,#1f4239)}
body{margin:0;color:var(--ink);background:light-dark(#fff8e7,#1d1a30);font:1rem/1.6 system-ui,sans-serif;overflow-wrap:anywhere}
main{max-width:34rem;margin:6vh auto;padding:1rem}
form{background:light-dark(#fffdf6,#29253f);border:3px solid;border-radius:.6rem;box-shadow:3px 5px #30233f;overflow:hidden}
h1{font-size:1.4rem;margin:0;background:var(--leaf);padding:1rem;border-bottom:2px solid}
ul{margin:0 1rem;padding:0;list-style:none}
li{border-bottom:2px dashed light-dark(#e7d6b8,#6d63a0)}
label{display:flex;gap:.65rem;align-items:center;padding:1.125rem 0;cursor:pointer;font-weight:700}
.all{margin:0 1rem;font-size:.91rem}
input{width:1.5rem;height:1.5rem;flex:none;margin:0;accent-color:light-dark(#1c6b4f,#8ff0cd)}
span{flex:1;min-width:25%}
b{display:none;padding:2px 6px;background:var(--leaf);border:2px solid;border-radius:.3rem}
:is(h1,span,b,.done){white-space:pre-wrap}
input:checked~b{display:block}
.all,.done{display:none}
.empty,.done{text-align:center}
.done{margin:1.25rem 1rem 0}
@supports selector(:has(*)){
.all{display:flex}
form:has(#all:not(:checked)) li:has(input:checked:not(:focus-visible)){display:none}
form:has(#all:not(:checked)) li:has(:checked:focus-visible){position:relative;height:0;border:0}
form:has(#all:not(:checked)) li:has(:checked) label{position:absolute;top:-.875rem;width:100%;height:1.75rem;padding:0 .25rem;background:var(--leaf);font-size:.85rem;border-radius:.25rem}
form:has(#all:not(:checked)) li:has(:checked) :is(span,b){padding:0;border:0;overflow:hidden;text-overflow:ellipsis;white-space:pre}
ul:not(:has(input:not(:checked)))+.done{display:block}
}
button{font:inherit;font-weight:700;cursor:pointer;color:#30233f;background:#ffba57;min-height:44px;padding:.4rem .8rem;margin:1rem;border:2px solid;border-radius:6px;box-shadow:0 3px}
p,details{font-size:.9rem}summary{cursor:pointer}pre{white-space:pre-wrap}
`
