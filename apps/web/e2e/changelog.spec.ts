import { expect, test } from '@playwright/test'

import { releases } from '../src/releases'

const latest = releases[0]
if (!latest) throw new Error('releases.json has no release')

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('更新履歴は新しい順に、日付・変更点・協力者・リリースへのリンクを見せる', async ({
    page,
  }) => {
    await page.goto('/ja/changelog/')
    await expect(page.getByRole('heading', { level: 1, name: '更新履歴' })).toBeVisible()
    const release = page.getByRole('article', { name: `v${latest.version}` })
    await expect(release.getByText('最新')).toBeVisible()
    await expect(release.locator('time')).toHaveAttribute('datetime', latest.iso)
    await expect(release.getByRole('listitem')).toHaveCount(
      latest.changes.length + latest.contributors.length,
    )
    for (const login of latest.contributors)
      await expect(release.getByRole('link', { name: `@${login}` })).toHaveAttribute(
        'href',
        `https://github.com/${login}`,
      )
    await expect(release.getByRole('link', { name: /リリースをGitHubで見る/ })).toHaveAttribute(
      'href',
      `https://github.com/11gather11/nyanbit/releases/tag/v${latest.version}`,
    )

    await page.getByRole('link', { name: 'English' }).click()
    await expect(page).toHaveURL(/\/en\/changelog\/$/)
    await expect(page.getByRole('heading', { level: 1, name: 'What’s new' })).toBeVisible()
  })
})

test('ホームのフッターから最新版の更新履歴へ進み、外部へは何も読みこまない', async ({
  page,
  baseURL,
}) => {
  if (!baseURL) throw new Error('Set baseURL to the site under test')
  const origin = new URL(baseURL).origin
  const outside: string[] = []
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== origin) outside.push(request.url())
  })
  await page.goto('/')
  const footer = page.getByRole('contentinfo')
  await expect(footer.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute(
    'href',
    'https://creativecommons.org/licenses/by/4.0/',
  )
  await expect(footer).toContainText('コードはMIT')
  await footer.getByRole('link', { name: `更新履歴 · 最新版 v${latest.version}` }).click()
  await expect(page).toHaveURL(/\/ja\/changelog\/$/)
  await expect(page).toHaveTitle('更新履歴 | Nyanbit')
  await expect(page.getByRole('article', { name: `v${latest.version}` })).toBeVisible()

  await page.getByRole('button', { name: 'よる' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night')
  expect(outside).toEqual([])
})

test('レッスンの下に固定された操作ボタンは、フッターに隠れない', async ({ page }) => {
  await page.goto('/ja/lessons/variables/')
  const nav = page.locator('.nav')
  const footer = page.getByRole('contentinfo')
  await expect(nav.getByRole('button').last()).toBeInViewport()
  await expect(footer).not.toBeInViewport()

  await footer.scrollIntoViewIfNeeded()
  await expect(footer).toHaveCSS('position', 'static')
  const [navBox, footerBox] = [await nav.boundingBox(), await footer.boundingBox()]
  if (!navBox || !footerBox) throw new Error('missing nav or footer')
  expect(navBox.y + navBox.height).toBeLessThanOrEqual(footerBox.y)
})
