import { expect, test } from '@playwright/test'

test('はじめての人は、なでて成功し、選んだ動きが同じボタンで起きてから変数レッスンへ進める', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'はじめる：猫をなでる' }).click()
  const pet = page.getByRole('button', { name: 'なでる', exact: true })

  await pet.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('喜んだ！ 最初の一歩、成功')

  await page.getByRole('radio', { name: 'ジャンプ' }).check()
  const trace = page.getByRole('region', { name: 'いま何が起きた？' })
  await expect(trace).toContainText('喜ぶ')
  await expect(page.getByText('まだ試していない', { exact: true })).toBeVisible()

  await pet.click()
  await expect(trace).toContainText('ぴょんとジャンプした')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '同じボタンなのに、結果が変わった',
  )

  await page.getByRole('link', { name: '第2章「変数で名前を変える」へ進む' }).click()
  await expect(page.getByRole('button', { name: '1行目を動かす', exact: true })).toBeVisible()
})
