import { expect, test, type Page } from '@playwright/test'

import { focusNextControl } from './keyboard'

const ja = '/ja/lessons/cat-game/'
const en = '/en/lessons/cat-game/'

const panel = (page: Page, title: RegExp) => page.getByRole('region', { name: title })
const care = (page: Page, name: string) =>
  page.getByRole('group', { name: 'お世話をえらぶ' }).getByRole('button', { name, exact: true })

async function press(page: Page, ...names: string[]) {
  for (const name of names) await care(page, name).click()
}

// The sample rules with one more day to play: playing three times runs out of food first,
// and feed, feed, play, nap, play wins on day 5.
async function buildAndTest(page: Page) {
  await page.getByLabel('名前', { exact: true }).fill('きなこ')
  await page.getByLabel('遊べる日数').selectOption('9')
  await press(page, 'あそぶ', 'あそぶ', 'あそぶ')
  await expect(panel(page, /^2\. あそぶ$/)).toContainText('おなかが0になって、おしまい。')
  await page.getByRole('button', { name: 'もう一度あそぶ' }).click()
  await press(page, 'ごはん', 'ごはん', 'あそぶ', 'おひるね', 'あそぶ')
  await expect(panel(page, /^2\. あそぶ$/)).toContainText('ゴール！')
}

test('自分で変えたルールで勝ちと負けを両方ためすとクリアになり、ルールを変えると記録の結果が変わる', async ({
  page,
}) => {
  await page.goto(ja)
  await expect(panel(page, /^1\. つくる$/).getByText('// ルール1：おなかが2以下なら')).toBeVisible()

  // Playing the sample alone never clears: the learner has to build something.
  await press(page, 'あそぶ', 'あそぶ', 'あそぶ')
  await page.getByRole('button', { name: 'もう一度あそぶ' }).click()
  await press(page, 'ごはん', 'ごはん', 'あそぶ', 'おひるね', 'あそぶ')
  const tests = panel(page, /^3\. ためす$/)
  await expect(tests.getByRole('row', { name: /^テスト2/ })).toContainText('ゴール！')
  await expect(page.getByText(/自分だけの猫育成ゲームを作る/)).toHaveCount(0)

  // Changing a rule replays the kept tests with it.
  await page.getByLabel('遊べる日数').selectOption('4')
  await expect(tests.getByRole('row', { name: /^テスト2/ })).toContainText('結果が変わった')
  await expect(
    panel(page, /^1\. つくる$/).getByText('const goal = { stat: "joy", reach: 10, days: 4 }'),
  ).toBeVisible()

  await page.getByLabel('遊べる日数').selectOption('9')
  await expect(tests.getByText('チェックがそろったよ')).toBeVisible()
  await tests.getByRole('button', { name: 'テストを全部もう一度ためす' }).click()
  await expect(tests.getByText('2件は前と同じ、0件は結果が変わりました。')).toBeVisible()
  await expect(page.getByText(/自分だけの猫育成ゲームを作る/)).toBeVisible()
  await expect(tests.getByText('最初にちがったのは1日目。')).toBeVisible()
})

test('保存した版を開き直せて、保存していない変更は確かめてから捨てる', async ({ page }) => {
  await page.goto(ja)
  await buildAndTest(page)
  const keep = panel(page, /^4\. のこす$/)
  await keep.getByRole('button', { name: '版として保存' }).click()
  await expect(keep.getByText('版1として、このブラウザに保存したよ。')).toBeVisible()

  await page.reload()
  await expect(page.getByLabel('名前', { exact: true })).toHaveValue('きなこ')
  await expect(page.getByLabel('遊べる日数')).toHaveValue('9')
  await expect(keep.getByText('版1と同じ内容です。')).toBeVisible()
  await expect(panel(page, /^3\. ためす$/).getByRole('row', { name: /^テスト\d/ })).toHaveCount(2)

  await page.getByLabel('名前', { exact: true }).fill('たま')
  await expect(keep.getByText('保存していない変更があります。')).toBeVisible()
  await keep.getByRole('button', { name: '版1を開く' }).click()
  await keep.getByRole('button', { name: '保存していない変更をすてて、版1を開く' }).click()
  await expect(page.getByLabel('名前', { exact: true })).toHaveValue('きなこ')
})

test('ダウンロードしたファイルは通信せずに遊べて、書いた名前は文字のまま。開き直すと続きから直せる', async ({
  page,
  context,
}, testInfo) => {
  await page.goto(ja)
  await buildAndTest(page)
  await page.getByLabel('名前', { exact: true }).fill('<b>x</b>')
  const keep = panel(page, /^4\. のこす$/)
  await keep.getByLabel('ふりかえりメモ').fill('負けたのは3日目の<img src=x>')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    keep.getByRole('button', { name: 'HTMLファイルにする' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('nyanbit-cat-game.html')
  const file = testInfo.outputPath('game.html')
  await download.saveAs(file)

  const game = await context.newPage()
  const requests: string[] = []
  game.on('request', (request) => requests.push(request.url()))
  const errors: string[] = []
  game.on('pageerror', (error) => errors.push(error.message))
  await game.goto(`file://${file}`)
  await expect(game.getByRole('heading', { level: 1 })).toHaveText('<b>x</b>の育成ゲーム')
  await expect(game.locator('b', { hasText: /^x$/ })).toHaveCount(0)
  await expect(game.getByText('負けたのは3日目の<img src=x>')).toBeVisible()
  await expect(game.locator('img')).toHaveCount(0)

  for (const name of ['あそぶ', 'あそぶ', 'あそぶ'])
    await game.getByRole('button', { name, exact: true }).click()
  await expect(game.getByRole('status')).toHaveText('おなかが0になって、おしまい。')
  await game.getByRole('button', { name: 'もう一度あそぶ' }).click()
  for (const name of ['ごはん', 'ごはん', 'あそぶ', 'おひるね', 'あそぶ'])
    await game.getByRole('button', { name, exact: true }).click()
  await expect(game.getByRole('status')).toHaveText('ゴール！ うまく育てられたね。')

  await game.getByRole('button', { name: 'テストを実行' }).click()
  await expect(game.getByText('テスト1：前と同じ「おなかが0になって、おしまい。」')).toBeVisible()
  await expect(game.getByText('テスト2：前と同じ「ゴール！ うまく育てられたね。」')).toBeVisible()
  await game.getByText('このゲームのコードを読む').click()
  await expect(game.getByText('if (cat.full <= 2) change(cat, "joy", -2)')).toBeVisible()
  expect(requests.filter((url) => !url.startsWith('file:'))).toEqual([])
  expect(errors).toEqual([])

  await page.getByLabel('名前', { exact: true }).fill('たま')
  await keep.getByLabel('作ったファイルから開く').setInputFiles(file)
  await expect(keep.getByText('ファイルから開いたよ。')).toBeVisible()
  await expect(page.getByLabel('名前', { exact: true })).toHaveValue('<b>x</b>')
  await expect(page.getByLabel('遊べる日数')).toHaveValue('9')
})

test('AI への文章には猫の名前もメモも入らず、共有を選んだときだけルールのコードが入る', async ({
  page,
}) => {
  await page.goto(ja)
  await page.getByLabel('名前', { exact: true }).fill('ひみつ')
  await panel(page, /^4\. のこす$/)
    .getByLabel('ふりかえりメモ')
    .fill('家族の話')
  await page.getByLabel('遊べる日数').selectOption('12')
  await page.getByRole('button', { name: 'AIと学ぶ' }).first().click()
  const sheet = page.getByRole('dialog')
  const text = sheet.getByRole('textbox')
  // The lesson text always carries the sample rules; the learner's own rules only when shared.
  await expect(text).toHaveValue(/days: 8 \}/)
  await expect(text).not.toHaveValue(/days: 12 \}/)
  await sheet.getByRole('checkbox').check()
  await expect(text).toHaveValue(/days: 12 \}/)
  await expect(text).not.toHaveValue(/ひみつ|家族の話/)
})

test('English works with the keyboard alone', async ({ page }) => {
  await page.goto(en)
  await expect(
    page.getByRole('region', { name: '1. Build' }).getByText('// Rule 1: if Full is 2 or less'),
  ).toBeVisible()
  const play = page.getByRole('group', { name: 'Choose care' })
  await play.getByRole('button', { name: 'Feed', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Day 1 of 8')).toBeVisible()
  await focusNextControl(page)
  await expect(play.getByRole('button', { name: 'Pet', exact: true })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByRole('heading', { name: 'Day 2: Pet' })).toBeVisible()
})

test('JavaScript がなくても本文と見本のコードを読める', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto(ja)
  await expect(page.getByRole('heading', { name: /原稿を文章で読む/ })).toBeVisible()
  await expect(
    page.locator('#manuscript').getByText('if (cat.full <= 2) change(cat, "joy", -2)'),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'ごはん', exact: true })).toBeHidden()
  await context.close()
})
