import { expect, test, type Page } from '@playwright/test'

import { activities } from '../src/lesson/activities'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const code = (page: Page) => page.getByRole('textbox', { name: /^コード（/ })
const output = (page: Page) =>
  page
    .getByRole('region', { name: '名前を2回呼んだら？' })
    .locator('pre[aria-labelledby="play-output-title"]')
const status = (page: Page) => page.locator('#play-status')
const including = (text: string) => new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

async function runCode(page: Page, source: string) {
  await code(page).fill(source)
  await button(page, '動かす').click()
}

test('見本を本当に動かし、2回目だけ「たま」にするとクリアになる。エンジンは押すまで読まない', async ({
  page,
}) => {
  const requested: string[] = []
  page.on('request', (request) => requested.push(new URL(request.url()).pathname))
  await page.goto('/ja/map/')
  await expect(page.getByText(`全${activities.length}課題中 0つクリア`)).toBeVisible()
  await page.getByText('ステージ2 猫のことを覚えておく', { exact: true }).click()
  await page.getByRole('link', { name: /名前を2回呼ぶ/ }).click()

  await expect(status(page)).toHaveText(/まだ動かしていない/)
  expect(requested.filter((path) => /worker|\.wasm/.test(path))).toEqual([])

  await button(page, '動かす').click()
  await expect(output(page)).toHaveText('もち\nきなこ\n')
  await expect(status(page)).toContainText('目標の「もち」「たま」の2行とはちがう')
  expect(requested.some((path) => /quickjs\.worker-.*\.js$/.test(path))).toBe(true)
  expect(requested.some((path) => /python/.test(path))).toBe(false)

  const lines = (await code(page).inputValue()).split('\n')
  lines[2] = 'catName = "たま";'
  await code(page).fill(lines.join('\n'))
  await expect(status(page)).toContainText('書き換えたあと、まだ動かしていない')
  await button(page, '動かす').click()
  await expect(output(page)).toHaveText('もち\nたま\n')
  await expect(page.getByText('「名前を2回呼ぶ」をコースに記録したよ。')).toBeVisible()
  await expect(
    page.getByRole('img', { name: '最後に呼ばれた「たま」の名札をつけた猫' }),
  ).toBeVisible()

  await page.reload()
  await expect(page.getByText('コースに記録したよ')).toHaveCount(0)
  await page.getByRole('link', { name: 'コース', exact: true }).click()
  await expect(page.getByText(`全${activities.length}課題中 1つクリア`)).toBeVisible()
  await page.getByText('ステージ2 猫のことを覚えておく', { exact: true }).click()
  await expect(page.getByRole('link', { name: /クリア 名前を2回呼ぶ/ })).toBeVisible()
})

test('Python と TypeScript も動き、エラーは学ぶ人の行番号とヒントで示す', async ({ page }) => {
  await page.goto('/ja/lessons/playground/')
  await page.getByRole('radio', { name: 'Python' }).check()
  await button(page, '動かす').click()
  await expect(output(page)).toHaveText('もち\nきなこ\n', { timeout: 60_000 })

  await runCode(page, 'cat_name = "もち"\nprint(cat_name)\nprint(cat_nmae)')
  await expect(status(page)).toContainText('3行目でエラーが出て止まったよ。')
  await expect(status(page)).toContainText("NameError: name 'cat_nmae' is not defined")
  await expect(status(page)).toContainText('大文字・小文字や _ までそろえよう')
  await expect(output(page)).toContainText('もち')

  await runCode(page, 'print(input())')
  await expect(status(page)).toContainText('入力（input）を受け取れない')

  await page.getByRole('radio', { name: 'TypeScript' }).check()
  await runCode(
    page,
    'interface Cat {\n  name: string\n}\nconst cat: Cat = { name: "もち" }\nconsole.log(cat.name)\nconsole.log(cat.nmae.length)',
  )
  await expect(status(page)).toContainText('6行目でエラーが出て止まったよ。')
  await expect(output(page)).toHaveText('もち\n')

  await runCode(page, 'let n: number = (1 +\nconsole.log(n')
  await expect(status(page)).toContainText('2行目のあたりで、かっこや引用符が閉じているか')
})

test('終わらないコードは時間切れか「止める」で止まり、次の実行は前の変数を持ち越さない', async ({
  page,
}) => {
  await page.goto('/ja/lessons/playground/')
  await runCode(page, 'globalThis.left = "のこり";\nconsole.log("start");\nwhile (true) {}')
  await expect(status(page)).toContainText('4秒たっても終わらなかったので止めたよ', {
    timeout: 15_000,
  })
  await expect(output(page)).toHaveText('start\n')
  await expect(page.locator('.play-earlier')).toHaveCount(0)

  await runCode(page, 'console.log(typeof left)')
  await expect(output(page)).toHaveText('undefined\n')

  await runCode(page, 'let i = 0;\nwhile (true) { i++ }')
  await expect(button(page, '止める')).toBeVisible()
  await button(page, '止める').click()
  await expect(status(page)).toContainText('止めたよ')
  await expect(button(page, '動かす')).toBeVisible()
  await page.locator('.play-earlier summary').click()
  await expect(page.locator('.play-earlier pre')).toHaveText('undefined\n')

  // A run replaced by a language switch never shows its result.
  await runCode(page, 'while (true) {}')
  await page.getByRole('radio', { name: 'Python' }).check()
  await expect(status(page)).toHaveText(/まだ動かしていない/)
  await button(page, '動かす').click()
  await expect(output(page)).toHaveText('もち\nきなこ\n', { timeout: 60_000 })
})

test('学ぶ人のコードはページの通信・保存・画面に届かない', async ({ page }) => {
  const policies = new Map<string, string | undefined>()
  page.on('response', (response) => {
    if (/worker-.*\.js$/.test(response.url()))
      policies.set(new URL(response.url()).pathname, response.headers()['content-security-policy'])
  })
  await page.goto('/ja/lessons/playground/')
  await page.evaluate(() => localStorage.setItem('nyanbit:secret', 'cat'))

  await runCode(
    page,
    'console.log(typeof fetch, typeof localStorage, typeof window, typeof document, typeof postMessage, typeof setTimeout)',
  )
  await expect(output(page)).toHaveText(
    'undefined undefined undefined undefined undefined undefined\n',
  )

  await runCode(
    page,
    'Promise.resolve("あと").then((v) => console.log(v));\nconsole.log("さき", [1, "a", { b: null }])',
  )
  await expect(output(page)).toHaveText('さき [ 1, "a", { b: null } ]\nあと\n')

  await runCode(page, 'const big = new ArrayBuffer(64 * 1024 * 1024);')
  await expect(status(page)).toContainText('大きすぎるデータ')

  await page.getByRole('radio', { name: 'Python' }).check()
  await runCode(page, 'import js')
  await expect(status(page)).toContainText('ModuleNotFoundError', { timeout: 60_000 })
  await runCode(page, 'import socket\nsocket.create_connection(("example.com", 80))')
  await expect(status(page)).toContainText('2行目でエラー')
  await runCode(page, 'print(open("/etc/hosts").read())')
  await expect(status(page)).toContainText('FileNotFoundError')
  await runCode(page, 'data = bytearray(80 * 1024 * 1024)')
  await expect(status(page)).toContainText('MemoryError')

  expect(await page.evaluate(() => localStorage.getItem('nyanbit:secret'))).toBe('cat')
  expect([...policies.values()]).toHaveLength(2)
  for (const policy of policies.values()) expect(policy).toContain("connect-src 'none'")
})

test('AIへの文章は、選ばない限りコードも出力もエラーも含めない', async ({ page }) => {
  await page.goto('/ja/lessons/playground/')
  await runCode(
    page,
    'const secret = "zq-unique-7";\nconsole.log(secret);\nconsole.log(missing_zq)',
  )
  await expect(status(page)).toContainText('3行目でエラー')

  await page.getByRole('button', { name: 'AIに聞く', exact: true }).click()
  const sheet = page.getByRole('dialog', { name: 'AIと学ぶ' })
  const text = sheet.getByRole('textbox', { name: 'AIにわたす文章' })
  await expect(text).toHaveValue(including('コードの言語: JavaScript'))
  await expect(text).toHaveValue(including('エラーで止まった（種類: 名前が見つからない、3行目）'))
  await expect(text).not.toHaveValue(/zq/)

  await sheet.getByRole('checkbox', { name: '自分で書いたコードと出力も文章に入れる' }).check()
  await expect(text).toHaveValue(including('```js\nconst secret = "zq-unique-7";'))
  await expect(text).toHaveValue(including('動かしたときの出力:\n\n```text\nzq-unique-7\n'))
  await sheet.getByRole('button', { name: 'とじる', exact: true }).click()

  await code(page).fill('console.log("```")')
  await button(page, 'AIに聞く').click()
  await expect(text).not.toHaveValue(including('console.log("```")'))
  await expect(text).toHaveValue(including('そのあとコードを書き換えて、まだ動かしていない。'))
  await sheet.getByRole('checkbox', { name: '自分で書いたコードと出力も文章に入れる' }).check()
  await expect(text).toHaveValue(including('````js\nconsole.log("```")\n````'))
  await expect(text).not.toHaveValue(/動かしたときの出力/)
})
