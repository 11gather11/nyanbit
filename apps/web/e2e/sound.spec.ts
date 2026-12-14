import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const music = (page: Page) => page.evaluate(() => document.documentElement.dataset['music'] ?? '')

test.beforeEach(async ({ page }) => {
  // Counts audio contexts, so a page that makes none is known to be silent.
  await page.addInitScript(() => {
    const Real = window.AudioContext
    let made = 0
    window.AudioContext = class extends Real {
      constructor(options?: AudioContextOptions) {
        super(options)
        made += 1
      }
    }
    Object.defineProperty(window, 'audioContexts', { get: () => made })
  })
})

const contexts = (page: Page) =>
  page.evaluate(() => (window as unknown as { audioContexts: number }).audioContexts)

async function setVisibility(page: Page, state: 'hidden' | 'visible') {
  await page.evaluate((state) => {
    Object.defineProperty(document, 'visibilityState', { value: state, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  }, state)
}

test('BGMは最初はオフ。マップの設定からオンにすると、場所ごとの曲が一つだけ流れ、隠すと止まる', async ({
  page,
}) => {
  await page.goto('/ja/map/')
  await page.getByRole('link', { name: /はじめる：/ }).click()
  await button(page, 'なでる').click()
  expect(await music(page)).toBe('')
  expect(await contexts(page)).toBe(0)

  await page.goto('/ja/map/')
  await button(page, '設定').click()
  const sheet = page.getByRole('dialog', { name: '設定' })
  await sheet.getByRole('checkbox', { name: 'BGMを流す' }).check()
  await expect.poll(() => music(page)).toBe('map')
  await sheet.getByRole('slider', { name: 'BGMの大きさ' }).fill('20')
  await sheet.getByRole('button', { name: 'とじる' }).click()

  // Moving between pages swaps the loop instead of stacking a second one.
  await page.getByRole('link', { name: /はじめる：/ }).click()
  await expect.poll(() => music(page)).toBe('meadow')
  expect(await contexts(page)).toBe(1)

  await setVisibility(page, 'hidden')
  await expect.poll(() => music(page)).toBe('')
  await setVisibility(page, 'visible')
  await expect.poll(() => music(page)).toBe('meadow')

  // After a reload the setting stays on, but sound waits for the learner to touch the page.
  await page.reload()
  await page.waitForTimeout(300)
  expect(await music(page)).toBe('')
  await page.getByRole('heading', { level: 1 }).click()
  await expect.poll(() => music(page)).toBe('meadow')
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('nyanbit:settings') ?? '{}'),
  )
  expect(stored).toMatchObject({ music: true, musicVolume: 0.2, sound: false })

  await button(page, '設定').click()
  await sheet.getByRole('checkbox', { name: 'BGMを流す' }).uncheck()
  await expect.poll(() => music(page)).toBe('')
})

test('効果音はボタン一つで切り替えられ、BGMとは別に覚えておく', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('nyanbit:settings', JSON.stringify({ calm: true, theme: 'night' })),
  )
  await page.goto('/ja/lessons/sequence/')
  const toggle = button(page, '効果音を鳴らす')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  expect(await music(page)).toBe('')
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('nyanbit:settings') ?? '{}'),
  )
  expect(stored).toMatchObject({ calm: true, theme: 'night', sound: true, music: false })
  await expect(page.locator('html')).toHaveClass(/calm/)
})
