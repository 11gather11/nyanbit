import { expect, test, type Page } from '@playwright/test'

import { activities, units } from '../src/lesson/activities'

const store = (page: Page, cleared: Record<string, number>) =>
  page.addInitScript(
    (value) => localStorage.setItem('nyanbit:progress', value),
    JSON.stringify({ version: 1, cleared, resume: {} }),
  )
const day = Date.UTC(2026, 11, 1)

test('ロゴとホームのリンクから同じ言語のトップに戻れる', async ({ page }) => {
  for (const [locale, home] of [
    ['ja', '/'],
    ['en', '/en/'],
  ] as const) {
    await page.goto(`/${locale}/lessons/first-steps/`)
    await page.getByRole('link', { name: 'Nyanbit', exact: true }).click()
    await expect(page).toHaveURL(home)
    await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await page.goto(`/${locale}/changelog/`)
    await page
      .getByRole('link', { name: locale === 'ja' ? 'トップへ' : 'Home', exact: true })
      .click()
    await expect(page).toHaveURL(home)
  }
})

test('猫の紹介とAIの相談で、見出しや入力欄の参照先が一つに決まる', async ({ page }) => {
  for (const path of ['/', '/en/map/', '/ja/lessons/first-steps/', '/en/lessons/variables/']) {
    await page.goto(path)
    const broken = await page.evaluate(() => {
      const refs = [...document.querySelectorAll('[aria-labelledby], label[for]')].flatMap((el) =>
        (el.getAttribute('aria-labelledby') ?? el.getAttribute('for') ?? '').split(/\s+/),
      )
      return refs.filter((id) => document.querySelectorAll(`#${CSS.escape(id)}`).length !== 1)
    })
    expect.soft(broken, path).toEqual([])
  }
})

test('コースは「つづき」のボタン一つと、いまのステージだけを開いて見せる', async ({ page }) => {
  await store(page, { 'first-steps': day, sequence: day, 'input-output': day, practice: day })
  await page.goto('/ja/map/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('猫と暮らそう')
  await expect(page.getByText('ゴール：自分だけの猫育成ゲームを作る')).toBeVisible()
  await expect(page.getByText(`全${activities.length}課題中 4つクリア`)).toBeVisible()
  await expect(page.locator('details.unit')).toHaveCount(units.length)
  await expect(page.locator('details.unit[open] summary')).toHaveText([
    /^ステージ2 猫のことを覚えておく/,
  ])
  await expect(page.locator('details.finder[open]')).toHaveCount(0)
  await expect(page.getByText('ゲームでは：猫の名前やお腹の具合を覚えておき')).toBeVisible()
  await expect(page.getByRole('link', { name: /クリア 1行書いてみる/ })).toBeVisible()

  const start = page.locator('.map-cta')
  await expect(start).toHaveCount(1)
  await expect(start).toHaveText('つづき：同じボタンで結果が変わるのはなぜ？ →')
  await start.click()
  await expect(page).toHaveURL(/\/ja\/lessons\/state\/$/)
})

test('トップの「困りごとから探す」から、症状を選んで原因を確かめる課題へ行ける', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('.hero-ways').getByRole('link', { name: '困りごとから探す' }).click()
  await expect(page).toHaveURL(/\/ja\/map\/#troubles$/)
  const finder = page.locator('#troubles')
  await expect(finder).toHaveAttribute('open', '')
  await expect(finder.getByText('1回でいい通知が、何回も届く')).toBeInViewport()
  await finder.getByRole('link', { name: '通知を1回にする' }).click()
  await expect(page).toHaveURL(/\/ja\/lessons\/loop-notify\/$/)
})

test('トップの「スキルから探す」から、一つの言葉を使う課題を全部たどれる', async ({ page }) => {
  await page.goto('/')
  await page.locator('.hero-ways').getByRole('link', { name: 'スキルから探す' }).click()
  await expect(page).toHaveURL(/\/ja\/map\/#skills$/)
  const finder = page.locator('#skills')
  await expect(finder).toHaveAttribute('open', '')
  await expect(finder.locator('summary')).toBeInViewport()
  const loop = finder.locator('div', { has: page.locator('dt', { hasText: '繰り返し（for）' }) })
  await expect(loop.getByRole('link')).toHaveText([
    '回数を決めてなでる',
    'ごろごろは何回？',
    '猫を3回なでる',
    '通知を1回にする',
    '複数の猫をお世話する',
  ])
  await loop.getByRole('link', { name: '複数の猫をお世話する' }).click()
  await expect(page).toHaveURL(/\/ja\/lessons\/arrays\/$/)
})

test('English map offers the same ways in, and a link to a finder opens it', async ({ page }) => {
  await page.goto('/en/map/#skills')
  await expect(page.locator('#skills')).toHaveAttribute('open', '')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Life with a cat')
  await expect(page.locator('.map-cta')).toHaveText('Start: Pet the cat →')
  await expect(page.locator('details.unit[open] summary')).toHaveText([
    /^Stage 1: Tell the cat what to do/,
  ])

  await page.locator('.map-ways').getByRole('link', { name: 'Find by problem' }).click()
  const troubles = page.locator('#troubles')
  await expect(troubles).toHaveAttribute('open', '')
  await expect(troubles.getByText('Changes are gone after reopening the app')).toBeInViewport()
  await troubles.getByRole('link', { name: 'What survives reopening the app?' }).click()
  await expect(page).toHaveURL(/\/en\/lessons\/save\/$/)
})

test('320pxの画面でも、ステージと探し方を全部開いて横にはみ出さない', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const path of ['/ja/map/', '/en/map/', '/']) {
    await page.goto(path)
    const overflow = await page.evaluate(() => {
      for (const fold of document.querySelectorAll('details')) fold.open = true
      const width = document.documentElement.scrollWidth
      if (width <= innerWidth) return []
      return [
        `scrollWidth ${width}`,
        ...[...document.body.querySelectorAll('*')]
          .filter((el) => el.getBoundingClientRect().right > innerWidth)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`),
      ]
    })
    expect(overflow, path).toEqual([])
  }
})

test.describe('JavaScriptなし', () => {
  test.use({ javaScriptEnabled: false })

  test('始めるボタンと、たたんだ探し方のリンクがそのまま使える', async ({ page }) => {
    await page.goto('/ja/map/#troubles')
    await expect(page.locator('.map-cta')).toHaveAttribute('href', '/ja/lessons/first-steps/')
    await expect(page.locator('details.unit[open]')).toHaveCount(1)
    await page.locator('#troubles summary').click()
    await page.locator('#troubles').getByRole('link', { name: 'アプリを開き直したら？' }).click()
    await expect(page).toHaveURL(/\/ja\/lessons\/save\/$/)
  })
})

test('探し方を閉じても、同じリンクから開き直せる', async ({ page }) => {
  await page.goto('/ja/map/#skills')
  const finder = page.locator('#skills')
  await expect(finder).toHaveAttribute('open', '')
  await finder.locator('summary').click()
  await expect(finder).not.toHaveAttribute('open', '')
  await page.locator('.map-ways').getByRole('link', { name: 'スキルから探す' }).click()
  await expect(finder).toHaveAttribute('open', '')
})

test('リンク末尾に不完全な文字があってもコースを始められる', async ({ page }) => {
  await page.goto('/ja/map/#%')
  await page.locator('.map-cta').click()
  await expect(page).toHaveURL(/\/ja\/lessons\/first-steps\/$/)
})
