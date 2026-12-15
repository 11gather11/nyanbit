import { expect, test } from '@playwright/test'

test('一行戻すと、猫を呼ぶ名前も前の値に戻る', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: '「変数で名前を変える」へ' }).click()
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

test('予想する行と動いた行を読み分けられ、コピーしてもコードだけが入る', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: '「変数で名前を変える」へ' }).click()
  await page.getByRole('button', { name: '1行目を動かす', exact: true }).click()
  await page.getByRole('button', { name: 'つぎへ', exact: true }).click()

  const code = page.getByRole('region', { name: 'コード' })
  await expect(code.getByText('1行目（いま動いた）')).toBeAttached()
  await expect(code.getByText('2行目（予想する行）')).toBeAttached()

  await code.locator('pre').selectText()
  await page.keyboard.press('ControlOrMeta+C')
  await page.getByRole('button', { name: 'AIと学ぶ', exact: true }).click()
  const text = page.getByRole('dialog').getByRole('textbox', { name: 'AIにわたす文章' })
  await text.fill('')
  await text.press('ControlOrMeta+V')
  expect((await text.inputValue()).trimEnd()).toBe('let catName = "もち";\ncatName = "きなこ";')
})

test('自分で書き換えた2行目の値が名札に出て、目標の名前で達成になる', async ({ page }) => {
  await page.goto('/ja/lessons/variables/#practice')
  const line = page.getByRole('textbox', { name: '2行目（書き換える）' })
  const run = page.getByRole('button', { name: '2行目を動かす', exact: true })

  await line.fill('catName = たま;')
  await run.click()
  await expect(
    page.getByText('囲まないと、箱の名前だと思われてしまうよ', { exact: false }),
  ).toBeVisible()
  await expect(page.getByText('この行は読み取れなかったので、何も動いていないよ。')).toBeVisible()

  await line.fill('catName = "そら";')
  await run.click()
  await expect(page.getByRole('img', { name: '名札に「そら」と書かれた猫' })).toBeVisible()

  await line.fill('catName = "たま";')
  await expect(
    page.getByText('書き換えたあと、まだ動かしていないよ。', { exact: false }),
  ).toBeVisible()
  await line.press('Enter')
  await expect(page.getByRole('img', { name: '名札に「たま」と書かれた猫' })).toBeVisible()
  await expect(page.getByText('できた！', { exact: false })).toBeVisible()

  await page.getByRole('radio', { name: /Python/ }).check()
  await expect(line).toHaveValue('cat_name = "きなこ"')
})
