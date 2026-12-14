import { expect, test, type Page } from '@playwright/test'

import { activities, units } from '../src/lesson/activities'

const store = (page: Page, cleared: Record<string, number>) =>
  page.addInitScript(
    (value) => localStorage.setItem('nyanbit:progress', value),
    JSON.stringify({ version: 1, cleared, resume: {} }),
  )

test('トップには最初の課題か続きへのボタンが一つだけあり、コース全体へも行ける', async ({
  page,
}) => {
  await page.goto('/')
  const hero = page.locator('.hero-actions')
  await expect(hero.getByRole('link')).toHaveText([
    'はじめる：猫をなでる →',
    `全${units.length}ステージ・${activities.length}課題を見る`,
  ])
  await expect(page.getByText(/レッスン1|はじめての人はここから/)).toHaveCount(0)

  await store(page, { 'first-steps': Date.UTC(2026, 11, 1) })
  await page.reload()
  await expect(hero.getByRole('link').first()).toHaveText('つづき：順番を入れ替える →')
  await hero.getByRole('link', { name: /課題を見る/ }).click()
  await expect(page.getByText('ステージ1 猫に指示を伝える', { exact: true })).toBeVisible()
})

test('クリアの記録は、はじめてクリアした日が新しい順に並び、もう一度遊べる', async ({ page }) => {
  await page.goto('/ja/map/')
  await page.getByText('クリアの記録').click()
  await expect(page.getByText('まだクリアした課題はありません', { exact: false })).toBeVisible()

  await store(page, {
    'first-steps': Date.UTC(2026, 10, 3, 3),
    practice: Date.UTC(2026, 11, 9, 3),
    sequence: Date.UTC(2026, 10, 20, 3),
  })
  await page.reload()
  await page.getByText('クリアの記録').click()
  const history = page.locator('.history li')
  await expect(history.locator('.history-name')).toHaveText([
    '1行書いてみる',
    '順番を入れ替える',
    '猫をなでる',
  ])
  await expect(history.first()).toContainText('はじめてクリアした日 2026/12/09')
  await page.getByRole('link', { name: '「1行書いてみる」をもう一度' }).click()
  await expect(page).toHaveURL(/\/ja\/lessons\/variables\/#practice$/)
  await expect(page.locator('#practice')).toBeInViewport()
})

test('English history uses English dates and the same first-clear time', async ({ page }) => {
  await store(page, { loops: Date.UTC(2026, 11, 9, 3) })
  await page.goto('/en/map/')
  await page.getByText('Your clears').click()
  await expect(page.locator('.history li')).toContainText('First cleared Dec 9, 2026')
  await expect(
    page.getByRole('link', { name: 'Replay “Pet the cat three times”' }),
  ).toHaveAttribute('href', '/en/lessons/loops/')
})

test('動きを減らしても、なでる前と後の動きと結果を文字で見比べられる', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/ja/lessons/first-steps/')
  const pet = page.getByRole('button', { name: 'なでる', exact: true })
  await pet.click()
  await page.getByRole('radio', { name: 'びっくり' }).check()
  await pet.click()
  const steps = page.getByRole('region', { name: 'いま何が起きた？' }).getByRole('listitem')
  await expect(steps).toHaveText([
    /入力「なでる」を押した（2回目）/,
    /決めておいた動きびっくり.*その前: 喜ぶ/,
    /結果びっくりして目を丸くした.*その前: うれしそうに目を細めた/,
  ])
  expect(await steps.nth(1).evaluate((li) => getComputedStyle(li).animationName)).toBe('none')
})

test('変数の箱は、書き換えた行の前と後の値を並べて見せる', async ({ page }) => {
  await page.goto('/ja/lessons/variables/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('1行目を動かす').click()
  await button('つぎへ').click()
  await button('きなこ').click()
  await button('2行目を動かして確かめる').click()
  await expect(page.locator('.box-value')).toHaveText(/まえ\s*"もち"\s*→\s*いま\s*"きなこ"/)
})

test('コード欄は色付きでも中身は普通の文字で、Enterでインデントが続き、元に戻せる', async ({
  page,
}) => {
  await page.goto('/ja/lessons/loops/')
  const code = page.locator('#ws-code')
  await code.fill('for (let i = 1; i <= 3; i++) {\n  console.log(i);')
  await code.press('End')
  await code.press('Enter')
  await code.pressSequentially('console.log("done");')
  await expect(code).toHaveValue(
    'for (let i = 1; i <= 3; i++) {\n  console.log(i);\n  console.log("done");',
  )
  await expect(page.locator('.editor-paint .tok-kw').first()).toHaveText('for')
  await expect(page.locator('.editor-paint .tok-str')).toHaveText(['"done"'])

  for (let i = 0; i < 25; i++) await code.press('ControlOrMeta+z')
  await expect(code).not.toHaveValue(/done/)
})
