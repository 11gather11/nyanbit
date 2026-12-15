import { faceIconSvg } from '../components/pixelCat'
import type { Locale } from '../lesson/types'
import { embeddedJson, escapeHtml, readEmbedded, templateLicense } from '../lib/portable'
import { cleanCard, issue, sameCard, type Card } from './card'

const start = '<template id="nyanbit-choice-card">'

export function readCardFile(html: string): Card | undefined {
  const data = readEmbedded(html, start)
  if (!data) return undefined
  let value: unknown
  try {
    value = JSON.parse(data)
  } catch {
    return undefined
  }
  if (typeof value !== 'object' || !value || Array.isArray(value)) return undefined
  const record = value as Record<string, unknown>
  const { version, question, reply, empty, options } = record
  if (
    version !== 1 ||
    Object.keys(record).length !== 5 ||
    typeof question !== 'string' ||
    typeof reply !== 'string' ||
    typeof empty !== 'string' ||
    !Array.isArray(options)
  )
    return undefined
  if (!options.every((option: unknown): option is string => typeof option === 'string'))
    return undefined
  const card = { question, reply, empty, options }
  return !issue(card) && sameCard(cleanCard(card), card) ? card : undefined
}

export function cardHtml(card: Card, locale: Locale) {
  if (issue(card)) throw new Error('Incomplete choice card')
  const license = templateLicense()
  const ja = locale === 'ja'
  const { question, options, reply, empty } = cleanCard(card)
  const title = escapeHtml(question)
  const choices = options
    .map(
      (text, i) =>
        `<label><input type="checkbox" id="opt${i}"><span>${escapeHtml(text)}</span></label>`,
    )
    .join('\n')
  const picked = options.map((text, i) => `<li id="pick${i}">${escapeHtml(text)}</li>`).join('\n')
  const rules = options
    .map((_, i) => `form:has(#opt${i}:checked) #pick${i}{display:list-item}`)
    .join('\n')
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${title}</title>
<style>${style}
${rules}</style>
</head>
<body>
<main>
<form autocomplete="off">
<header><span aria-hidden="true">${faceIconSvg()}</span>${ja ? 'おたずねカード' : 'Choice card'}</header>
<h1>${title}</h1>
<fieldset>
<legend>${ja ? 'いくつでも選べます' : 'Choose as many as you like'}</legend>
${choices}
</fieldset>
<div role="status" aria-live="polite">
<p>${escapeHtml(empty)}</p>
<section><h2>${escapeHtml(reply)}</h2><ul>${picked}</ul></section>
</div>
<button type="reset">${ja ? '選び直す' : 'Clear choices'}</button>
</form>
<footer>${ja ? 'この画面を見せて答えを伝えよう。選んだ答えはどこにも送られず、このファイルにも残りません。' : 'Show this screen to share your answer. Your choices aren’t sent or saved in the file.'}</footer>
<details><summary>Nyanbit · ${ja ? 'テンプレートのライセンス' : 'Template license'}</summary>
<p><a href="https://github.com/11gather11/nyanbit" rel="noreferrer">Nyanbit</a> © 11gather11 · ${ja ? '猫のドット絵' : 'Cat pixel art'} · <a href="https://creativecommons.org/licenses/by/4.0/" rel="noreferrer">CC BY 4.0</a></p>
<pre>${escapeHtml(license)}</pre></details>
</main>
${start}${embeddedJson(JSON.stringify({ version: 1, question, reply, empty, options }))}</template>
</body>
</html>`
}

const style = `
*{box-sizing:border-box}
:root{color-scheme:light dark;--leaf:light-dark(#dcf7e9,#1f4239)}
body{margin:0;background:light-dark(#fff8e7,#1d1a30);color:light-dark(#30233f,#fff8e7);font:1rem/1.6 system-ui,sans-serif;overflow-wrap:anywhere}
main{margin:5vh auto;padding:1rem;max-width:34rem}
form{border:3px solid;border-radius:12px;background:light-dark(#fffdf6,#29253f);box-shadow:4px 5px #30233f;overflow:hidden}
header{display:flex;align-items:center;gap:10px;font-weight:900;background:var(--leaf);padding:8px 16px;border-bottom:2px solid}
header svg{display:block;width:40px}
h1{font-size:1.36rem;line-height:1.35;margin:1.25rem 1rem}
fieldset{border:0;min-width:0;margin:0;padding:0 1rem}
legend{font-weight:600;font-size:.95rem;padding:0 0 .5rem}
label{display:flex;align-items:center;gap:12px;min-height:3.3rem;border-top:2px dashed light-dark(#dfceae,#6d63a0);font-weight:750;cursor:pointer}
input{accent-color:light-dark(#176646,#a9eccb);margin:0;flex:none;width:1.5rem;height:1.5rem}
div{margin:.7rem 1rem;padding:.8rem;border:2px solid;border-radius:6px;background:var(--leaf)}
p,ul,h2{margin:0;font-size:1rem}
a{color:inherit}
ul{padding-left:1.5rem}
form p{font-weight:700}
h1,h2,span,li,p{white-space:pre-wrap}
button{cursor:pointer;background:#ffba57;color:#30233f;border:2px solid;box-shadow:0 3px;border-radius:6px;font:inherit;font-weight:800;margin:.4rem 1rem 1rem;padding:.45rem 1rem;min-height:44px}
footer,details{margin:1rem 0;font-size:.9rem}
pre{white-space:pre-wrap}
summary{cursor:pointer}
section,li,form:has(input:checked) p{display:none}
form:has(input:checked) section{display:block}
@supports not selector(:has(*)){div{display:none}}
@media print{button,details,footer{display:none}form{box-shadow:none}}
`
