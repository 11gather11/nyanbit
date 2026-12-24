import { expect, test } from '@playwright/test'

import { forEachInOrder } from '../../../scripts/in-order.ts'
import { button, press } from './actions'

test('the address and browser history follow pages, not individual choices', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/learn\/tomorrow\/pick$/)
  const first = page.url()
  await press(page, /鍵 毎日/, /財布 毎日/)
  await expect(page).toHaveURL(first)
  await press(page, '選んだ物を確かめる', 'メモのページを探す')
  await expect(page).toHaveURL(/\/learn\/tomorrow\/tabs$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/learn\/tomorrow\/goal$/)
  await expect(page.getByText('こうなったらうれしい')).toBeVisible()
  await expect(page.locator('h1')).toBeFocused()
  await page.goForward()
  await expect(button(page, '天気予報')).toBeVisible()
  await page.reload()
  await expect(button(page, '天気予報')).toBeVisible()
  await press(page, 'ひとつ戻る')
  await expect(page).toHaveURL(/\/learn\/tomorrow\/goal$/)
  await page.goto('/')
  await expect(page).toHaveURL(/\/learn\/tomorrow\/goal$/)
})

test('a link with no experiment cannot manufacture the conclusion', async ({ page }) => {
  await page.goto('/learn/tomorrow/end')
  await expect(button(page, '選んだ物を確かめる')).toBeVisible()
  await expect(page).toHaveURL(/\/learn\/tomorrow\/pick$/)
  await press(page, /鍵 毎日/, /財布 毎日/, '選んだ物を確かめる')
  await press(page, 'もくじ', '今の章を最初から', '第1章をやり直す')
  await expect(page).toHaveURL(/\/learn\/tomorrow\/pick$/)
  await page.goBack()
  await expect(button(page, '選んだ物を確かめる')).toBeVisible()
  await expect(page).toHaveURL(/\/learn\/tomorrow\/pick$/)
})

test('the table of contents links to separate chapters, and Back restores the page', async ({
  page,
}) => {
  await page.goto('/learn/files')
  await press(page, '残り', '傘の色をメモする')
  await expect(page).toHaveURL(/\/learn\/files\/device$/)
  await press(page, 'もくじ')
  await page.getByRole('link', { name: /使う人に聞いて直す/ }).press('Enter')
  await expect(page).toHaveURL(/\/learn\/request\/start$/)
  await page.goBack()
  await expect(page.getByText('どこで練習しますか？')).toBeVisible()
  await page.goForward()
  await expect(page).toHaveURL(/\/learn\/request\/start$/)
})

test('unknown chapters and scenes return a useful 404 page', async ({ page }) => {
  await forEachInOrder(['/learn/missing', '/learn/files/unknown', '/ja/first/'], async (path) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { name: 'ページが見つかりません' })).toBeVisible()
    await expect(page.getByRole('link', { name: '教材を開く' })).toHaveAttribute('href', '/')
  })
})

test('reopen a saved page after a chapter fails to download', async ({ page }) => {
  await page.goto('/')
  await press(page, /鍵 毎日/, /財布 毎日/, '選んだ物を確かめる')
  await expect(page).toHaveURL(/\/learn\/tomorrow\/goal$/)
  await page.route('**/assets/*.js', (route) => route.abort())
  await press(page, 'もくじ')
  await page.getByRole('link', { name: /PCでファイルを扱う/ }).click()
  await expect(page.getByRole('heading', { name: '教材を開けませんでした' })).toBeVisible()
  await page.unroute('**/assets/*.js')
  await page.getByRole('link', { name: '教材を開き直す' }).click()
  await expect(page.getByText('こうなったらうれしい')).toBeVisible()
  await press(page, 'もくじ')
  await page.getByRole('link', { name: /PCでファイルを扱う/ }).click()
  await expect(page).toHaveURL(/\/learn\/files\/start$/)
})
