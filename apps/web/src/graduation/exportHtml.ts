import {
  body,
  face,
  faceOffset,
  moods,
  pixelPaths,
  tail,
  toys,
  type Sprite,
} from '../components/pixelCat'
import type { Locale, Mood } from '../lesson/types'
import { codeText, gameCode, type CodeWords } from './code'
import { bounds, parseProject, type CareId, type Project, type StatId } from './model'

// The learner's game as one HTML file that plays offline. The rules are the generated program;
// everything the learner typed travels as JSON data and reaches the screen as text only.

export const exportFormat = 'nyanbit-cat-game'
const exportVersion = 1
const dataId = 'nyanbit-game'
// The line that separates the learner's rules from the code that draws the screen.
const screenMark = '// ---- screen ----'

export type ExportWords = {
  readonly lang: Locale
  readonly title: string
  // `{name}` is the cat's name.
  readonly heading: string
  readonly catLabel: string
  // `{day}` and `{days}`.
  readonly day: string
  // `{stat}`, `{reach}` and `{days}`.
  readonly goal: string
  readonly stat: Readonly<Record<StatId, string>>
  readonly care: Readonly<Record<CareId, string>>
  readonly careLegend: string
  // `lost` has `{stat}`.
  readonly outcome: { readonly win: string; readonly lost: string; readonly timeUp: string }
  readonly again: string
  readonly logTitle: string
  // `{day}` and `{care}`.
  readonly logDay: string
  readonly codeTitle: string
  readonly testsTitle: string
  readonly testsLead: string
  readonly runTests: string
  // `{n}`, `{before}` and `{now}`.
  readonly testSame: string
  readonly testDiffer: string
  readonly unfinished: string
  readonly noteTitle: string
  readonly madeWith: string
  readonly screenComment: string
}

type ExportData = {
  readonly format: typeof exportFormat
  readonly version: number
  readonly project: Project
  readonly text: ExportWords
}

/** Escapes JSON so no value can close the script element or change how the line is read. */
export function scriptJson(value: unknown): string {
  return JSON.stringify(value).replace(
    /[<>&\u2028\u2029]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`,
  )
}

export function exportScript(project: Project, code: CodeWords, words: ExportWords): string {
  return [
    codeText(gameCode(project.game.logic, code)),
    screenMark,
    `// ${words.screenComment}`,
    runtime,
  ].join('\n')
}

export async function exportHtml(
  project: Project,
  code: CodeWords,
  words: ExportWords,
): Promise<string> {
  const { default: license } = await import('../../../../LICENSE?raw')
  const data: ExportData = { format: exportFormat, version: exportVersion, project, text: words }
  const script = exportScript(project, code, words)
  const policy = [
    "default-src 'none'",
    `script-src '${await sha256(script)}'`,
    "style-src 'unsafe-inline'",
    "img-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ')
  return `<!doctype html>
<html lang="${words.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<title>${escapeHtml(words.title)}</title>
<style>${exportCss}</style>
</head>
<body>
<main>
<h1 id="heading"></h1>
<p id="goal"></p>
<div class="scene">${catSvg(project)}</div>
<p id="day" aria-live="polite"></p>
<ul class="stats">
${(['full', 'joy', 'energy'] as const)
  .map(
    (stat) =>
      `<li><span id="label-${stat}"></span><meter id="meter-${stat}" min="0" max="10" low="3" optimum="10"></meter><b id="value-${stat}"></b></li>`,
  )
  .join('\n')}
</ul>
<div class="care" id="care" role="group"></div>
<p id="result" role="status"></p>
<button type="button" id="again" hidden></button>
<h2 id="log-title"></h2>
<ol id="log"></ol>
<section id="tests" hidden><h2 id="tests-title"></h2><p id="tests-lead"></p><button type="button" id="run-tests"></button><ul id="test-results"></ul></section>
<section id="note" hidden><h2 id="note-title"></h2><p id="note-text"></p></section>
<details><summary id="code-title"></summary><pre id="source"></pre></details>
<p class="made" id="made"></p>
<details><summary>${words.lang === 'ja' ? '素材とライセンス' : 'Credits and licenses'}</summary>
<p><a href="https://github.com/11gather11/nyanbit">Nyanbit</a> © 11gather11 · ${words.lang === 'ja' ? '猫のドット絵' : 'Cat pixel art'} · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
<pre>${escapeHtml(license)}</pre></details>
</main>
<script type="application/json" id="${dataId}">${scriptJson(data)}</script>
<script>${script}</script>
</body>
</html>
`
}

/** The project inside a file this page exported, or undefined if it is not one. */
export function readExport(html: string): Project | undefined {
  const match = new RegExp(
    `<script type="application/json" id="${dataId}">([\\s\\S]*?)</script>`,
  ).exec(html)
  if (!match?.[1]) return undefined
  try {
    const data: unknown = JSON.parse(match[1])
    if (typeof data !== 'object' || data === null) return undefined
    const record = data as Record<string, unknown>
    if (record['format'] !== exportFormat || record['version'] !== exportVersion) return undefined
    return parseProject(record['project'])
  } catch {
    return undefined
  }
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  let binary = ''
  for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte)
  return `sha256-${btoa(binary)}`
}

function escapeHtml(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c,
  )
}

function paths(sprite: Sprite): string {
  return pixelPaths(sprite)
    .map(({ fill, d }) => `<path fill="${fill}" d="${d}"/>`)
    .join('')
}

// The same pixel cat as the site. The name tag's text is filled in by the script.
function catSvg(project: Project): string {
  const moodIds: readonly Mood[] = ['open', 'happy', 'wow', 'hmm']
  const width = tagWidth(project.game.name)
  const left = 13.5 - width / 2
  return `<svg class="cat" viewBox="0 0 40 29" shape-rendering="crispEdges" role="img" id="cat" data-mood="open">
<g class="body">${paths(body)}<g class="tail">${paths(tail[0])}</g>
<g transform="translate(${faceOffset.x} ${faceOffset.y})">${paths(face)}${moodIds
    .map(
      (mood) =>
        `<g class="mood" data-for="${mood}">${paths(moods[mood].eyes)}${paths(moods[mood].mouth)}</g>`,
    )
    .join('')}</g></g>
<rect x="${left}" y="23" width="${width}" height="5" fill="#30233f"/>
<rect x="${left + 0.6}" y="23.6" width="${width - 1.2}" height="3.8" fill="#ffe197"/>
<text id="tag" x="13.5" y="26.45" text-anchor="middle"></text>
<g class="toy">${paths(toys[project.game.toy])}</g>
</svg>`
}

function tagWidth(name: string): number {
  let width = 0
  for (const char of name.slice(0, bounds.name * 2))
    width += char.charCodeAt(0) < 0x2e80 ? 1.7 : 2.7
  const n = Math.ceil(Math.max(7, width + 3))
  return n % 2 === 1 ? n : n + 1
}

// Runs after the learner's rules above it, and only calls them. Reads every word from the data.
const runtime = String.raw`const data = JSON.parse(document.getElementById("${dataId}").textContent)
const text = data.text
const game = data.project.game
const $ = (id) => document.getElementById(id)
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => String(values[key]))
const statIds = Object.keys(start)
let cat

function moodOf(result, action) {
  if (result) return result.end === "win" ? "happy" : result.end === "timeUp" ? "wow" : "hmm"
  if (action === favorite) return "happy"
  return statIds.some((stat) => cat[stat] <= 2) ? "hmm" : "open"
}

function outcomeText(result) {
  if (result.end === "lost") return fill(text.outcome.lost, { stat: text.stat[result.stat] })
  return result.end === "unfinished" ? text.unfinished : text.outcome[result.end]
}

function show(result, action) {
  for (const stat of statIds) {
    $("meter-" + stat).value = cat[stat]
    $("value-" + stat).textContent = cat[stat] + " / 10"
  }
  $("day").textContent = fill(text.day, { day: cat.day, days: goal.days })
  $("cat").dataset.mood = moodOf(result, action)
  $("cat").classList.toggle("playing", action === "play")
  $("result").textContent = result ? outcomeText(result) : ""
  $("again").hidden = !result
  for (const button of $("care").querySelectorAll("button")) button.disabled = Boolean(result)
}

function newGame() {
  cat = { ...start, day: 0 }
  $("log").replaceChildren()
  show(null, null)
}

for (const action of Object.keys(actions)) {
  const button = document.createElement("button")
  button.type = "button"
  button.textContent = text.care[action]
  button.addEventListener("click", () => {
    const before = { ...cat }
    const result = care(cat, action)
    const moved = statIds
      .filter((stat) => cat[stat] !== before[stat])
      .map((stat) => text.stat[stat] + " " + before[stat] + "→" + cat[stat])
    const item = document.createElement("li")
    item.textContent = fill(text.logDay, { day: cat.day, care: text.care[action] }) + " " + moved.join(", ")
    $("log").append(item)
    show(result, action)
  })
  $("care").append(button)
}

$("heading").textContent = fill(text.heading, { name: game.name })
document.title = $("heading").textContent
$("cat").setAttribute("aria-label", fill(text.catLabel, { name: game.name }))
$("tag").textContent = game.name
$("goal").textContent = fill(text.goal, { stat: text.stat[goal.stat], reach: goal.reach, days: goal.days })
for (const stat of statIds) $("label-" + stat).textContent = text.stat[stat]
$("care").setAttribute("aria-label", text.careLegend)
$("again").textContent = text.again
$("again").addEventListener("click", newGame)
$("log-title").textContent = text.logTitle
$("code-title").textContent = text.codeTitle
$("source").textContent = document.currentScript.text.split("${screenMark}")[0].trim()
$("made").textContent = text.madeWith

const tests = data.project.playtests
if (tests.length > 0) {
  $("tests").hidden = false
  $("tests-title").textContent = text.testsTitle
  $("tests-lead").textContent = text.testsLead
  $("run-tests").textContent = text.runTests
  $("run-tests").addEventListener("click", () => {
    $("test-results").replaceChildren(...tests.map((test, i) => {
      const now = playtest(test.choices)
      const same = JSON.stringify(now) === JSON.stringify(test.ended)
      const item = document.createElement("li")
      item.textContent = fill(same ? text.testSame : text.testDiffer, {
        n: i + 1,
        before: outcomeText(test.ended),
        now: outcomeText(now),
      })
      return item
    }))
  })
}

if (data.project.note) {
  $("note").hidden = false
  $("note-title").textContent = text.noteTitle
  $("note-text").textContent = data.project.note
}

newGame()
`

const exportCss = `
:root{--bg:#fff8e7;--surface:#fffdf6;--ink:#30233f;--soft:#5f4f6e;--line:#e7d6b8;--accent:#f48044;--sky:#9cdcd6;--grass:#73bb99;--soil:#57987c;color-scheme:light dark}
@media (prefers-color-scheme:dark){:root{--bg:#1d1a30;--surface:#29253f;--ink:#fff5dc;--soft:#d3c9e3;--line:#463f6b;--sky:#484481;--grass:#8b80bf;--soil:#6b6099}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:500 1rem/1.7 system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif}
main{max-width:34rem;margin:0 auto;padding:16px}
h1{font-size:1.4rem;margin:.2em 0}
h2{font-size:1.05rem;margin:1.4em 0 .4em}
.scene{background:linear-gradient(var(--sky) 0 76%,var(--grass) 76% 81%,var(--soil) 81%);border:3px solid #30233f;border-radius:6px;padding:28px 18% 6px}
.cat{display:block;width:100%;height:auto;overflow:visible}
.cat text{font:800 2.7px system-ui,sans-serif;fill:#30233f}
.cat .mood,.cat .toy{display:none}
.cat[data-mood="open"] [data-for="open"],.cat[data-mood="happy"] [data-for="happy"],.cat[data-mood="wow"] [data-for="wow"],.cat[data-mood="hmm"] [data-for="hmm"],.cat.playing .toy{display:inline}
.cat .tail{animation:tail 1.6s steps(1) infinite}
@keyframes tail{50%{opacity:0}}
.stats{list-style:none;padding:0;margin:12px 0;display:grid;gap:6px}
.stats li{display:grid;grid-template-columns:5.5em 1fr 4em;align-items:center;gap:8px}
meter{width:100%;height:14px}
.care{display:flex;flex-wrap:wrap;gap:8px}
button{min-height:48px;padding:0 1.1em;border:3px solid #30233f;border-radius:6px;background:#fffdf6;color:#30233f;font:inherit;font-weight:800;box-shadow:0 4px 0 #30233f;cursor:pointer}
button:hover:not(:disabled),button:focus-visible{background:#ffba57}
button:disabled{opacity:.5;box-shadow:none;cursor:not-allowed}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
#result{font-weight:800;font-size:1.15rem;min-height:1.7em;margin:12px 0}
#again{background:var(--accent)}
#log{padding-left:1.4em;color:var(--soft)}
pre{background:#30233f;color:#fffcf2;padding:12px;border-radius:6px;overflow-x:auto;font:.85rem/1.6 ui-monospace,Menlo,Consolas,monospace}
summary{cursor:pointer;font-weight:800;margin-top:1.2em}
#note-text{white-space:pre-wrap;background:var(--surface);border:2px solid var(--line);border-radius:6px;padding:10px 12px}
.made{color:var(--soft);font-size:.85rem;margin-top:2em}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`
