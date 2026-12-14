import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const editor = (page: Page) => page.getByRole('dialog', { name: '猫をえらぶ' })
const nickname = 'み🐾け'

// Progress as an earlier visit stored it, before the cat existed.
async function cleared(page: Page, ids: readonly string[]) {
  await page.addInitScript((ids) => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    const cleared = Object.fromEntries(ids.map((id, i) => [id, 1_700_000_000_000 + i]))
    localStorage.setItem('nyanbit:progress', JSON.stringify({ version: 1, cleared, resume: {} }))
  }, ids)
}

async function makeCat(page: Page) {
  await button(page, '猫をつくる').click()
  const sheet = editor(page)
  await sheet.getByRole('textbox', { name: '呼び名' }).fill(nickname)
  await sheet.getByRole('radio', { name: 'よぞら' }).check()
  await sheet.getByRole('radio', { name: 'しましま' }).check()
  await sheet.getByRole('radio', { name: 'リボン' }).check()
  await sheet.getByRole('button', { name: '保存する' }).click()
  await expect(sheet).toBeHidden()
}

test('自分の猫をつくると、保存され、マップとレッスンに見た目と呼び名が付いていく。名札はレッスンのまま', async ({
  page,
}) => {
  await page.goto('/')
  const panel = page.getByRole('region', { name: 'あなたの猫' })
  await expect(panel.getByText('つぎの目標：自分の猫をつくる')).toBeVisible()

  // Cancel keeps nothing.
  await button(page, '猫をつくる').click()
  await editor(page).getByRole('textbox', { name: '呼び名' }).fill('すてる')
  await editor(page).getByRole('button', { name: 'やめる' }).click()
  await expect(editor(page)).toBeHidden()
  await expect(button(page, '猫をつくる')).toBeVisible()

  // A name that is too long cannot be saved; the editor says why.
  await button(page, '猫をつくる').click()
  await editor(page).getByRole('textbox', { name: '呼び名' }).fill('ながいながいなまえだよ')
  await expect(editor(page).getByText('8文字までにしてね')).toBeVisible()
  await expect(editor(page).getByRole('button', { name: '保存する' })).toBeDisabled()
  await expect(editor(page).getByRole('radio', { name: /お花/ })).toBeDisabled()
  await editor(page).getByRole('button', { name: 'やめる' }).click()

  await makeCat(page)
  const mine = page.getByRole('region', { name: `あなたの猫「${nickname}」` })
  await expect(mine.getByText('こねこ', { exact: true })).toBeVisible()
  await expect(mine.locator('.companion-scene svg.cat')).toHaveAttribute('data-coat', 'midnight')
  await expect(mine.locator('.companion-scene svg.cat')).toHaveAttribute('data-growth', 'kitten')
  await expect(mine.locator('[data-wear="bow"]')).toHaveCount(1)
  await expect(page.locator('.hero-cat .cat-nick')).toHaveText(`あなたの猫：${nickname}`)

  await page.reload()
  await expect(mine).toBeVisible()
  const stored = await page.evaluate(() => ({
    companion: JSON.parse(localStorage.getItem('nyanbit:companion') ?? 'null'),
    progress: localStorage.getItem('nyanbit:progress'),
  }))
  expect(stored.companion).toEqual({
    version: 1,
    cat: { name: nickname, coat: 'midnight', pattern: 'tabby', wear: 'bow' },
    firstFix: false,
  })
  expect(stored.progress).toBeNull()

  await page.goto('/ja/map/')
  await expect(page.locator('.here-mark')).toHaveAttribute('data-coat', 'midnight')
  await page.getByRole('link', { name: /はじめる：/ }).click()

  // The tag still shows what the lesson put there; the nickname is shown beside it.
  await expect(page.locator('.first-cat svg.cat')).toHaveAttribute('data-coat', 'midnight')
  await expect(page.getByRole('img', { name: /名札|猫/ }).first()).toBeVisible()
  await expect(page.locator('.first-cat .tag-text')).toHaveText('?')
  await expect(page.locator('.first-cat .cat-nick')).toHaveText(`あなたの猫：${nickname}`)

  await page.goto('/ja/lessons/sequence/')
  await button(page, '1番目「写真をとる」を動かす').click()
  await expect(page.locator('.photo-shot svg.cat')).toHaveAttribute('data-coat', 'midnight')
  await expect(page.locator('.photo-shot .tag-text')).toHaveText('?')
  await button(page, 'AIと学ぶ').click()
  const text = page.getByRole('dialog', { name: 'AIと学ぶ' }).getByRole('textbox')
  await expect(text).toHaveValue(/順番/)
  expect(await text.inputValue()).not.toContain(nickname)
  expect(page.url()).not.toContain(encodeURIComponent(nickname))
})

test('育ち方とごほうびは、前からのクリア記録で決まり、つけたものは外せる', async ({ page }) => {
  await cleared(page, ['first-steps', 'sequence', 'variables', 'practice', 'playground'])
  await page.goto('/')
  await makeCat(page)
  const mine = page.getByRole('region', { name: `あなたの猫「${nickname}」` })
  await expect(mine.locator('.companion-scene svg.cat')).toHaveAttribute('data-growth', 'adult')
  await expect(mine.getByText('りっぱなおとなねこに育ったよ')).toBeVisible()

  await button(page, '見た目を変える').click()
  const sheet = editor(page)
  await expect(sheet.getByRole('radio', { name: 'おうかん' })).toBeEnabled()
  await expect(sheet.getByRole('radio', { name: /ほしピン/ })).toBeDisabled()
  await sheet.getByRole('radio', { name: 'おうかん' }).check()
  await sheet.getByRole('button', { name: '保存する' }).click()
  await expect(mine.locator('[data-wear="crown"]')).toHaveCount(1)

  await button(page, '見た目を変える').click()
  await sheet.getByRole('radio', { name: 'なし' }).last().check()
  await sheet.getByRole('button', { name: '保存する' }).click()
  await expect(mine.locator('[data-wear]')).toHaveCount(0)

  await mine.getByText(/^実績 /).click()
  await expect(mine.getByText('コードを書いた', { exact: true })).toBeVisible()
  await expect(mine.getByText(/つぎの目標：コードを動かしてエラーが出たら/)).toBeVisible()
})

test.describe('育つ段階', () => {
  for (const [ids, growth] of [
    [[], 'kitten'],
    [['first-steps', 'sequence'], 'young'],
  ] as const) {
    test(`${ids.length}つクリアなら ${growth}`, async ({ page }) => {
      await cleared(page, ids)
      await page.goto('/ja/map/')
      await makeCat(page)
      await expect(page.locator('.companion-scene svg.cat')).toHaveAttribute('data-growth', growth)
    })
  }
})

test('エラーを読んでコードを直し、同じ言語でもう一度動かしたときだけ「はじめてのバグ修正」になる', async ({
  page,
}) => {
  await page.goto('/ja/lessons/playground/')
  const code = page.getByRole('textbox', { name: /^コード（/ })
  const earned = page.getByText('実績「はじめてのバグ修正」')

  // Breaking it and restoring the example is no fix.
  await code.fill('console.log(')
  await button(page, '動かす').click()
  await expect(page.locator('#play-status')).toContainText('エラー')
  await button(page, '見本に戻す').click()
  await button(page, '動かす').click()
  await expect(page.locator('.play-output')).toContainText('もち')
  await expect(earned).toHaveCount(0)

  await code.fill('console.log(')
  await button(page, '動かす').click()
  await expect(page.locator('#play-status')).toContainText('エラー')
  await code.fill('console.log("なおった")')
  await button(page, '動かす').click()
  await expect(earned).toBeVisible()
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('nyanbit:companion') ?? '{}')),
  ).toEqual({ version: 1, firstFix: true })

  // Earned once: the same fix again shows nothing new.
  await page.reload()
  await code.fill('console.log(')
  await button(page, '動かす').click()
  await expect(page.locator('#play-status')).toContainText('エラー')
  await code.fill('console.log("また")')
  await button(page, '動かす').click()
  await expect(page.locator('.play-output')).toContainText('また')
  await expect(earned).toHaveCount(0)
})

test('はじめてのクリアでは猫が喜び、もう一度クリアしても喜びはくり返さない', async ({ page }) => {
  await page.goto('/ja/lessons/first-steps/')
  const pet = button(page, 'なでる')
  await pet.click()
  await page.getByRole('radio', { name: 'ジャンプ' }).check()
  await pet.click()
  const clear = page.getByRole('status').filter({ hasText: 'クリア！' })
  await expect(clear.getByText('猫もおおよろこび！')).toBeVisible()
  await expect(clear.locator('.cheer-cat')).toBeVisible()
  await expect(clear.getByText(/新しく手に入れた：はじめの一歩（お花）/)).toBeVisible()

  await page.reload()
  await pet.click()
  await page.getByRole('radio', { name: 'ジャンプ' }).check()
  await pet.click()
  await expect(clear.getByText('もうクリアしているよ', { exact: false })).toBeVisible()
  await expect(clear.locator('.cheer-cat')).toHaveCount(0)
  await expect(clear.getByText(/新しく手に入れた/)).toHaveCount(0)
})
