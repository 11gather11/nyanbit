import { test, expect, type Page } from '@playwright/test'

import { button, press } from './actions'

async function beforeAsk(page: Page) {
  await page.goto('/')
  await press(
    page,
    /鍵 毎日/,
    /財布 毎日/,
    '選んだ物を確かめる',
    'メモのページを探す',
    '持ち物メモ',
    'メモの直し方を考える',
    '届かない',
    '相談の方法を選ぶ',
  )
}
async function handkerchief(page: Page) {
  await press(page, 'コピーで試す', 'ほかの品でも試す', /明日は持っていかない/, '出る')
}
const back = 'ひとつ戻る'
test('an accurate prediction can disagree with the request, re-test on a copy and undo', async ({
  page,
}) => {
  let api = 0
  page.on('request', (r) => {
    if (r.url().endsWith('/api/ask')) api++
  })
  await page.goto('/')
  await expect(page.getByText('もちの朝ごはん')).toHaveCount(0)
  await press(page, '選んだ物を確かめる')
  await expect(page.getByRole('status')).toContainText('一つずつ')
  await press(page, /本 今日だけ/, '選んだ物を確かめる')
  await expect(page.getByRole('status')).toContainText('外せます')
  await press(
    page,
    /本 今日だけ/,
    /鍵 毎日/,
    /財布 毎日/,
    '選んだ物を確かめる',
    'メモのページを探す',
    '天気予報',
  )
  await expect(page.getByText('https://weather.example/')).toBeVisible()
  await press(page, '持ち物メモ')
  await expect(page.getByText('https://memo.example/')).toBeVisible()
  await press(page, 'メモの直し方を考える', '分からない', '相談の方法を選ぶ', '送らずに見本で試す')
  await handkerchief(page)
  await expect(page.getByText(/予想と同じ/)).toBeVisible()
  await page.reload()
  await expect(page.getByText(/予想と同じ/)).toBeVisible()
  await press(page, '「毎日」でも試す', 'まだ分からない', '2回の結果を比べる', 'どちらも同じ')
  await expect(button(page, 'どんな決まりだった？')).toHaveCount(0)
  await press(page, '今日だけの行', '鍵')
  await expect(button(page, 'どんな決まりだった？')).toHaveCount(0)
  await press(
    page,
    'ハンカチ',
    'どんな決まりだった？',
    '結果を伝えて頼み直す',
    '新しい見本を試す',
    '今日だけで試す',
  )
  await expect(button(page, '結果をもとに決める')).toHaveCount(0)
  await press(page, '毎日で試す', '結果をもとに決める', /3品で試すと/)
  await expect(button(page, '使うかどうかを決める')).toHaveCount(0)
  await press(page, /ハンカチは「毎日」/, '使うかどうかを決める', '元のメモでこの決まりを使う')
  const rows = page.locator('.items-line')
  await expect(rows.first()).toContainText('鍵財布本')
  await expect(rows.last()).toContainText('鍵財布')
  await expect(rows.last()).not.toContainText(/本|ハンカチ/)
  await press(page, '前の決まりに戻す')
  await expect(rows.last()).toContainText('鍵財布本')
  await press(page, '第1章を振り返る')
  await expect(page.locator('main')).toContainText('最初と最後に、教材の見本を試しました。')
  expect(api).toBe(0)
  await press(page, back, 'もう一度決める', 'いったん保留する')
  await expect(page.getByRole('heading', { name: '今回は保留しました' })).toBeVisible()
})
test('an AI request is optional, previewed and never includes unrelated state', async ({
  page,
}) => {
  const sent: unknown[] = []
  await page.route('**/api/ask', (route) => {
    const request = route.request()
    if (request.method() === 'POST') {
      sent.push(request.postDataJSON())
      return route.fulfill({ json: { rule: 'daily' } })
    }
    return route.fulfill({ json: { available: true } })
  })
  await beforeAsk(page)
  await press(page, '実際のAIに相談するには')
  const text = '「毎日」なら明日も持っていきたいです。'
  await page.getByRole('textbox').fill(text)
  await press(page, '何を送るか確かめる')
  await expect(page.getByText(text)).toBeVisible()
  await expect(page.getByText('CloudflareのWorkers AI')).toBeVisible()
  expect(sent).toEqual([])
  await press(page, 'この文をAIに送る')
  await expect(page.getByText('AIからの返事')).toBeVisible()
  await handkerchief(page)
  await expect(page.getByText(/予想とは違う/)).toBeVisible()
  await press(
    page,
    '「毎日」でも試す',
    '出る',
    '2回の結果を比べる',
    'どちらも同じ',
    'どんな決まりだった？',
    'この案で考える',
    /ハンカチは「毎日」/,
    '使うかどうかを決める',
    'いったん保留する',
  )
  expect(sent).toEqual([{ text, kind: 'tomorrow' }])
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(text)
})
test('when the AI cannot answer, do not submit twice and allow a sample', async ({ page }) => {
  let attempts = 0
  await page.route('**/api/ask', (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: { available: true } })
    attempts++
    return route.abort()
  })
  await beforeAsk(page)
  await press(page, '実際のAIに相談するには', '何を送るか確かめる', 'この文をAIに送る')
  await expect(page.getByRole('status')).toContainText('届いているかも')
  await press(page, '見本の案を試す', 'コピーで試す')
  await expect(page.getByText('教材の見本')).toBeVisible()
  expect(attempts).toBe(1)
})
test('same-place double taps advance only once and the first action fits a small phone', async ({
  browser,
}) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true })
  await page.goto('/')
  await expect(button(page, '選んだ物を確かめる')).toBeInViewport({ ratio: 1 })
  await button(page, /鍵 毎日/).dblclick()
  await expect(button(page, /鍵 毎日/)).toHaveAttribute('aria-pressed', 'true')
  await button(page, /財布 毎日/).tap()
  await button(page, '選んだ物を確かめる').tap()
  await expect(page.getByText('こうなったらうれしい')).toBeVisible()
  await page.close()
})

test('the person can point to either discrepancy in the two rows for a show-everything rule', async ({
  page,
}) => {
  await page.route('**/api/ask', (route) =>
    route.fulfill({
      json: route.request().method() === 'GET' ? { available: true } : { rule: 'all' },
    }),
  )
  await beforeAsk(page)
  await press(
    page,
    '実際のAIに相談するには',
    '何を送るか確かめる',
    'この文をAIに送る',
    'コピーで試す',
    'ほかの品でも試す',
    /明日も持っていく/,
    '出る',
    '「今日だけ」でも試す',
    '出る',
    '2回の結果を比べる',
    '両方の行',
    'ハンカチ',
  )
  await expect(page.getByRole('status')).toContainText('「今日だけ」のハンカチ')
  await press(page, '本')
  await expect(page.getByRole('status')).toContainText('の本が違います')
  await press(
    page,
    'どんな決まりだった？',
    'いったん保留したい',
    /まだ希望と違うところ/,
    '使うかどうかを決める',
  )
  await expect(button(page, '元のメモでこの決まりを使う')).toHaveCount(0)
})

async function sampleReason(page: Page) {
  await beforeAsk(page)
  await press(page, '送らずに見本で試す')
  await handkerchief(page)
  await press(
    page,
    '「毎日」でも試す',
    '出る',
    '2回の結果を比べる',
    '今日だけの行',
    'ハンカチ',
    'どんな決まりだった？',
  )
}

test('leaving a retry before testing it keeps the observed values of the first sample', async ({
  page,
}) => {
  await sampleReason(page)
  await press(page, '結果を伝えて頼み直す', '新しい見本を試す', back, back)
  await page.reload()
  await press(page, 'いったん保留したい')
  await expect(page.locator('[data-slot=callout] span')).toHaveText(['出た', '出た'])
  await press(page, 'まだ希望と違うところがあった', '使うかどうかを決める')
  await expect(page.getByRole('blockquote')).toHaveText('本以外の品を出す')
  await press(page, 'いったん保留する', '第1章を振り返る')
  await expect(page.locator('main')).toContainText('教材の見本をコピーで試しました。')
})

test('reconsidering an acceptable AI answer returns to the replay, recording both sources', async ({
  page,
}) => {
  await page.route('**/api/ask', (route) =>
    route.fulfill({
      json: route.request().method() === 'GET' ? { available: true } : { rule: 'daily' },
    }),
  )
  await beforeAsk(page)
  await press(page, '実際のAIに相談するには', '何を送るか確かめる', 'この文をAIに送る')
  await handkerchief(page)
  await press(
    page,
    '「毎日」でも試す',
    '出る',
    '2回の結果を比べる',
    'どちらも同じ',
    'どんな決まりだった？',
    'この案で考える',
    /ハンカチは「毎日」/,
    '使うかどうかを決める',
    '頼み直す',
    '新しい見本を試す',
    '毎日で試す',
    '今日だけで試す',
    '結果をもとに決める',
    back,
  )
  await page.reload()
  await expect(button(page, '結果をもとに決める')).toBeVisible()
  await press(
    page,
    '結果をもとに決める',
    /ハンカチは「毎日」/,
    '使うかどうかを決める',
    '元のメモでこの決まりを使う',
    '第1章を振り返る',
  )
  await expect(page.locator('main')).toContainText('最初の案はAIの返事')
  await expect(page.locator('main')).toContainText('最後に試したのは教材の見本')
})

test('another request refers to the most recently tested plan', async ({ page }) => {
  await page.route('**/api/ask', (route) =>
    route.fulfill({
      json: route.request().method() === 'GET' ? { available: true } : { rule: 'pair' },
    }),
  )
  await sampleReason(page)
  await press(
    page,
    '結果を伝えて頼み直す',
    '実際のAIに相談するには',
    '何を送るか確かめる',
    'この文をAIに送る',
    '毎日で試す',
    '今日だけで試す',
    '結果をもとに決める',
    'まだ希望と違うところがあった',
    '使うかどうかを決める',
    '頼み直す',
  )
  await expect(page.getByRole('blockquote')).toContainText(
    '「毎日」のハンカチが、明日出ませんでした。',
  )
  await press(page, '新しい見本を試す')
  await expect(page.getByRole('row').nth(1).getByRole('cell').first()).toHaveText('鍵・財布')
  await press(
    page,
    '毎日で試す',
    '今日だけで試す',
    '結果をもとに決める',
    /ハンカチは「毎日」/,
    '使うかどうかを決める',
    'いったん保留する',
    '第1章を振り返る',
  )
  await expect(page.getByRole('main')).toContainText('途中でAIの返事も受け取りました。')
})

test('a retry draft belongs to its proposal and survives a step back only in this chapter', async ({
  page,
}) => {
  await page.route('**/api/ask', (route) => route.fulfill({ json: { available: true } }))
  await sampleReason(page)
  await press(page, '結果を伝えて頼み直す', '実際のAIに相談するには')
  const edited = '明日使うのは毎日の物だけです。'
  await page.getByRole('textbox').fill(edited)
  await press(page, back, '結果を伝えて頼み直す')
  await expect(page.getByRole('blockquote')).toHaveText(edited)
  await page.reload()
  await expect(page.getByRole('blockquote')).not.toHaveText(edited)
})
