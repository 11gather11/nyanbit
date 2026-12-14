import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const heading = (page: Page) => page.getByRole('heading', { level: 1 })
const pick = (page: Page, group: string, option: string) =>
  page.getByRole('group', { name: group }).getByRole('radio', { name: option, exact: true }).check()
const recorded = (page: Page, name: string) =>
  expect(page.getByRole('main').getByText(`「${name}」をコースに記録したよ。`)).toBeVisible()

async function expectNoSideScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

test('繰り返しのステージ: なでる回数 → 中とあと → 本物のコード → 通知の直し、と一つずつ進んで全部クリアできる', async ({
  page,
}) => {
  test.setTimeout(60_000)
  await page.goto('/ja/lessons/loop-count/')
  await expectNoSideScroll(page)
  await expect(page.getByRole('main')).not.toContainText('くり返し')

  await button(page, 'なでる').click()
  await button(page, 'なでる').click()
  await expect(page.getByText('2 / 3回')).toBeVisible()
  await button(page, 'なでる').click()
  await expect(heading(page)).toHaveText('ごろごろ！')
  await button(page, '100回なでるなら？').click()
  await expect(page.getByRole('img', { name: '100回のうち3回。あと97回' })).toBeVisible()
  await button(page, 'まとめてたのんでみる').click()
  await button(page, '「3回なでて」とたのむ').click()
  await expect(heading(page)).toHaveText('1回押しただけで、全部なでた！')
  await pick(page, '何回なでてもらう？', '100回')
  await button(page, '「100回なでて」とたのむ').click()
  await expect(page.getByRole('img', { name: '100回なでて、そのあと1回ごろごろ' })).toBeVisible()
  await expect(heading(page)).toHaveText('これが「くり返し」')
  await recorded(page, '回数を決めてなでる')
  await page.getByRole('link', { name: 'つぎへ：ごろごろは何回？' }).click()

  await expect(heading(page)).toHaveText('ごろごろは何回？')
  await expectNoSideScroll(page)
  await button(page, 'コードを動かす').click()
  await expect(heading(page)).toHaveText('動かす前に予想しよう')
  await pick(page, '動かしたら、ごろごろは何回？', '1回')
  await button(page, 'コードを動かす').click()
  await expect(heading(page)).toHaveText('予想とちがった')
  await expect(
    page.getByRole('main').getByText('purr() の行は、色のついた枠の中にある？ 外にある？'),
  ).toBeVisible()
  const trace = page.getByRole('list', { name: '動いた順番' })
  await expect(trace.getByRole('listitem')).toHaveCount(3)
  await expect(trace.getByRole('listitem').nth(2)).toHaveText(/3周目\s*なでる\s*ごろごろ/)

  await pick(page, '動かしたら、ごろごろは何回？', '3回')
  await button(page, 'コードを動かす').click()
  await expect(heading(page)).toHaveText('予想どおり！')
  await pick(page, 'purr() の行を置く場所', 'くり返しのあと')
  await expect(page.getByRole('main').locator('.code-line.moving')).toContainText('purr();')
  await pick(page, '動かしたら、ごろごろは何回？', '1回')
  await button(page, 'コードを動かす').click()
  await expect(heading(page)).toHaveText('中は毎回、あとは1回')
  const compare = page.getByRole('region', { name: '置き場所で比べる' })
  await expect(compare).toContainText('ごろごろは3回（予想は3回）')
  await expect(compare).toContainText('ごろごろは1回（予想は1回）')
  await recorded(page, 'ごろごろは何回？')

  await pick(page, 'コードの言語', 'Python')
  await expect(page.getByRole('main').locator('.code-line.in-loop')).toHaveCount(2)
  await page.getByRole('link', { name: 'つぎへ：猫を3回なでる' }).click()

  await expect(heading(page)).toHaveText('猫を3回なでる')
  const editor = page.getByRole('textbox', { name: /^コード/ })
  await expect(editor).toBeVisible()
  await expect(page.getByRole('radio', { name: '4行' })).toBeHidden()
  await page.getByText('迷ったら、見本を予想してから動かしてみる').click()
  await expect(page.getByRole('radio', { name: '4行' })).toBeVisible()
  await editor.fill(
    [
      'let times = 3;',
      'for (let i = 1; i <= times; i++) {',
      '  console.log("なでなで");',
      '}',
      'console.log("ごろごろ");',
    ].join('\n'),
  )
  await button(page, '動かす').click()
  await expect(page.locator('#ws-status')).toContainText('できた！ 全部の確認が期待どおり。')
  await recorded(page, '猫を3回なでる')
  await page.getByRole('link', { name: 'つぎへ：通知を1回にする' }).click()

  await expect(page.getByRole('note')).toContainText('まねっこアプリ')
  await expectNoSideScroll(page)
  await button(page, 'アプリを動かす').click()
  await expect(heading(page)).toHaveText('通知が何回も来た！')
  const phone = page.getByRole('region', { name: 'スマホに届いた通知' })
  await expect(phone.getByRole('listitem')).toHaveCount(3)
  await pick(page, 'notifyDone() の行を置く場所', 'くり返しのあと')
  await button(page, 'アプリを動かす').click()
  await expect(heading(page)).toHaveText('通知が1回になった！')
  await expect(phone.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByText('コースに記録したよ')).toHaveCount(0)
  await pick(page, '整理する写真の枚数', '5枚')
  await button(page, 'アプリを動かす').click()
  await expect(heading(page)).toHaveText('何枚でも、通知は1回')
  await recorded(page, '通知を1回にする')

  await page.getByRole('link', { name: 'コース', exact: true }).click()
  await expect(
    page.getByRole('group').filter({ hasText: 'ステージ4 同じお世話をくり返す' }),
  ).toContainText('✓ 4/4')
})

test('通知の直しは、写真1枚だけで試しても、くり返しの中のままならクリアにならない', async ({
  page,
}) => {
  await page.goto('/ja/lessons/loop-notify/')
  await pick(page, '整理する写真の枚数', '1枚')
  await button(page, 'アプリを動かす').click()
  await expect(heading(page)).toHaveText('1枚だと、通知は1回')
  await pick(page, '整理する写真の枚数', '3枚')
  await button(page, 'アプリを動かす').click()
  await expect(heading(page)).toHaveText('通知が何回も来た！')
  await expect(page.getByRole('main').locator('.feedback.hint')).toHaveCount(0)
  await pick(page, '整理する写真の枚数', '5枚')
  await button(page, 'アプリを動かす').click()
  await expect(page.getByRole('main').locator('.feedback.hint')).toContainText('動いた順番')
  await expect(page.getByRole('main').locator('.feedback.hint')).not.toContainText('くり返しのあと')
  await expect(page.getByText('コースに記録したよ')).toHaveCount(0)
})

test('設定で動きをへらすと、写真の通知はすぐに読める', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/ja/lessons/loop-notify/')
  await button(page, '設定').click()
  await page.getByRole('checkbox', { name: '動きをへらす' }).check()
  await page.keyboard.press('Escape')
  await button(page, 'アプリを動かす').click()
  const notices = page.getByRole('region', { name: 'スマホに届いた通知' }).getByRole('listitem')
  await expect(notices).toHaveCount(3)
  await expect(notices.last()).toHaveCSS('animation-name', 'none')
})

test.describe('動きをへらす設定でも', () => {
  test.use({ reducedMotion: 'reduce', viewport: { width: 320, height: 640 } })

  test('狭い画面で横にはみ出さず、結果は動きなしでそのまま読める', async ({ page }) => {
    await page.goto('/en/lessons/loop-scope/')
    await expectNoSideScroll(page)
    await page
      .getByRole('group', { name: 'When it runs, how many purrs?' })
      .getByRole('radio', { name: '3 times' })
      .check()
    await button(page, 'Run the code').click()
    const purr = page.getByRole('list', { name: 'What ran, in order' }).getByText('purr').last()
    await expect(purr).toBeVisible()
    expect(await purr.evaluate((el) => getComputedStyle(el).animationName)).toBe('none')
    await expectNoSideScroll(page)

    await page.goto('/en/lessons/loop-notify/')
    await button(page, 'Run the app').click()
    await expect(
      page.getByRole('region', { name: 'Notices on the phone' }).getByRole('listitem'),
    ).toHaveCount(3)
    await expectNoSideScroll(page)
  })
})

test.describe('JavaScript を止めても', () => {
  test.use({ javaScriptEnabled: false })

  test('繰り返しのステージの新しい3つの課題は、本文とコードと枠の範囲を文字で読める', async ({
    page,
  }) => {
    await page.goto('/ja/lessons/loop-scope/')
    const manuscript = page.getByRole('article')
    await expect(manuscript).toContainText('for i in range(1, times + 1):')
    await expect(manuscript).toContainText('2行目（くり返しの範囲） / 3行目（くり返しの範囲）')
    await page.goto('/en/lessons/loop-notify/')
    await expect(page.getByRole('article')).toContainText('for (let i = 1; i <= photos; i++) {')
    await page.goto('/ja/lessons/loop-count/')
    await expect(page.getByRole('article')).toContainText('まとめてたのんでみる')
  })
})
