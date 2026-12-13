import { expect, test } from '@playwright/test'

test('一行戻すと、猫を呼ぶ名前も前の値に戻る', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'レッスン1をはじめる' }).click()
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('1行目を動かす').click()
  await button('つぎへ').click()
  await button('もち').click()
  await expect(button('えらんでね')).toBeDisabled()
  await button('きなこ').click()
  await button('2行目を動かして確かめる').click()
  await button('よぶ').click()
  await expect(page.getByText('「きなこ〜」と呼んだ', { exact: true }).first()).toBeVisible()
  await button('もどる').click()
  await button('よぶ').click()
  await expect(page.getByText('「もち〜」と呼んだ', { exact: true }).first()).toBeVisible()
})
