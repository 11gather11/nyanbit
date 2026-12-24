import { expect, test, type Page } from '@playwright/test'

import { button, press } from './actions'

async function first(page: Page) {
  const response = await page.goto('/')
  await press(page, /鍵 毎日/, /財布 毎日/, '選んだ物を確かめる')
  return response
}
async function move(page: Page, title: string) {
  await press(page, 'もくじ')
  await page.getByRole('dialog').getByRole('link').filter({ hasText: title }).press('Enter')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('.kicker')).toContainText(title)
}
const key = 'nyanbit:learn:v1:tomorrow'
test('resume on this browser, focus the heading, preserve unrelated records and clear only the selected chapter', async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('started')) {
      localStorage.setItem('another:record', 'earlier')
      sessionStorage.setItem('started', '1')
    }
  })
  await first(page)
  await expect(page.locator('h1')).toBeFocused()
  await press(page, '使い方')
  await page.keyboard.press('Escape')
  await expect(button(page, '使い方')).toBeFocused()
  await move(page, 'PCでファイルを扱う')
  await press(page, '残り', '傘の色をメモする')
  await page.goto('/')
  await expect(page.getByText('どこで練習しますか？')).toBeVisible()
  await move(page, 'AIの案を試す')
  await expect(page.getByText('こうなったらうれしい')).toBeVisible()
  await press(page, 'もくじ')
  await button(page, '今の章を最初から').press('Enter')
  await button(page, '第1章をやり直す').press('Enter')
  await expect(button(page, '選んだ物を確かめる')).toBeVisible()
  await move(page, 'PCでファイルを扱う')
  await expect(page.getByText('どこで練習しますか？')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('another:record'))).toBe('earlier')
})
test('blocked storage: keep chapter positions in this tab until reload', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('storage unavailable')
      },
    }),
  )
  await first(page)
  await expect(page.getByText(/端末には保存できません/)).toBeVisible()
  await move(page, 'PCでファイルを扱う')
  await move(page, 'AIの案を試す')
  await expect(page.getByText('こうなったらうれしい')).toBeVisible()
  await page.reload()
  await expect(button(page, '選んだ物を確かめる')).toBeVisible()
})
test('keep unreadable data intact unless explicitly replaced', async ({ page }) => {
  await page.goto('/')
  await expect(button(page, '選んだ物を確かめる')).toBeVisible()
  await page.evaluate((name) => localStorage.setItem(name, 'unreadable'), key)
  await page.reload()
  await expect(page.getByText(/前の記録を読み取れません/)).toBeVisible()
  await press(page, /鍵 毎日/, /財布 毎日/, '選んだ物を確かめる')
  expect(await page.evaluate((name) => localStorage.getItem(name), key)).toBe('unreadable')
  await button(page, '保存する内容を選ぶ').press('Enter')
  await button(page, '今の続きで上書き').press('Enter')
  await page.reload()
  await expect(page.getByText('こうなったらうれしい')).toBeVisible()
})
test('keep the edited chapter from a second tab untouched', async ({ page, context }) => {
  await first(page)
  const second = await context.newPage()
  await second.goto('/')
  await press(second, 'メモのページを探す')
  await expect(page.getByText(/別のタブで記録/)).toBeVisible()
  await press(page, 'ひとつ戻る')
  await second.reload()
  await expect(button(second, '天気予報')).toBeVisible()
  await button(page, '保存する内容を選ぶ').press('Enter')
  await button(page, '今の続きは捨てて保存済みの場所へ').press('Enter')
  await expect(button(page, '天気予報')).toBeVisible()
})

test('restart resets even the first screen and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await press(page, /鍵 毎日/)
  await expect(button(page, /鍵 毎日/)).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'もくじ').press('Enter')
  await button(page, '今の章を最初から').press('Enter')
  await button(page, '第1章をやり直す').press('Enter')
  await expect(button(page, /鍵 毎日/)).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('h1')).toBeFocused()
  expect(
    await page.locator('.sheet').evaluate((sheet) => getComputedStyle(sheet).animationName),
  ).toBe('none')
})

test('the preview can load and restore saved choices under its script policy', async ({ page }) => {
  await page.addInitScript(() =>
    document.addEventListener('securitypolicyviolation', (event) => {
      document.documentElement.setAttribute('data-blocked', event.violatedDirective)
    }),
  )
  const response = await first(page)
  const policy = response?.headers()['content-security-policy']
  expect(policy).toMatch(/script-src 'self' 'nonce-[^']+'/)
  expect(policy).not.toMatch(/script-src[^;]+'unsafe-(eval|inline)'/)
  const nonce = await page
    .locator('script[nonce]')
    .first()
    .evaluate((script) => script.nonce)
  expect(policy).toContain("'nonce-" + nonce + "'")
  expect(await page.locator('html').getAttribute('data-blocked')).toBeNull()
  const reloaded = await page.reload()
  await expect(page.getByText('こうなったらうれしい')).toBeVisible()
  expect(reloaded?.headers()['content-security-policy']).not.toContain(nonce)
  expect(await page.locator('html').getAttribute('data-blocked')).toBeNull()
})
