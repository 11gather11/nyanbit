import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const heading = (page: Page) => page.getByRole('heading', { level: 1 })
const group = (page: Page, name: string | RegExp) => page.getByRole('group', { name })
const pick = (page: Page, groupName: string | RegExp, option: string) =>
  group(page, groupName).getByRole('radio', { name: option, exact: true }).check()

async function expectNoSideScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

test('入力と出力は、つなぎ直して予想どおりに押すとクリアになり、外れたら線をたどるヒントが出る', async ({
  page,
}) => {
  await page.goto('/ja/lessons/input-output/')
  await expectNoSideScroll(page)

  await button(page, 'ベルを押す').click()
  await expect(heading(page)).toHaveText('押す前に予想しよう')
  await expect(page.getByText('上の3つから予想を選んで、もう一度押そう。')).toBeInViewport()

  await pick(page, '押したら、どこが変わる？', 'スピーカー')
  await button(page, 'ベルを押す').click()
  await expect(heading(page)).toHaveText('注文とちがう結果が出た')
  await expect(
    page.getByRole('main').getByText('ベルの線がどの動きにつながっているか'),
  ).toBeVisible()
  await expect(page.getByRole('main').getByText('予想: スピーカー / 結果: ランプ')).toBeVisible()

  await pick(page, /ベルの線をつなぐ先/, '鳴く')
  await pick(page, '押したら、どこが変わる？', 'スピーカー')
  await button(page, 'ベルを押す').click()
  await expect(heading(page)).toHaveText('1つ、注文どおりに動いた！')
  await expect(page.getByRole('main').getByText('コースに記録したよ')).toHaveCount(0)

  await pick(page, /レバーの線をつなぐ先/, '光る')
  await pick(page, '押したら、どこが変わる？', 'ランプ')
  await button(page, 'レバーを引く').click()
  await expect(heading(page)).toHaveText('入力から出力まで、つながった！')
  await expect(page.getByRole('main').getByText(/コースに記録したよ/)).toBeVisible()
})

test('状態は、同じボタンでも押す前のランプとびんの中身で結果が変わることを当てるとクリアになる', async ({
  page,
}) => {
  await page.goto('/ja/lessons/state/')
  const lamp = page.getByRole('region', { name: 'ランプ' })
  const jar = page.getByRole('region', { name: 'おやつのびん' })
  const press = async (where: typeof lamp, guess: string, label: string) => {
    await where.getByRole('radio', { name: guess, exact: true }).check()
    await where.getByRole('button', { name: label, exact: true }).click()
  }

  await press(lamp, 'つく', 'スイッチを押す')
  await expect(heading(page)).toHaveText('予想どおり！')
  await press(lamp, 'つく', 'スイッチを押す')
  await expect(heading(page)).toHaveText('予想とちがった')
  await expect(
    page.getByRole('main').getByText('押す前のランプは「ついている」だったね'),
  ).toBeVisible()
  await expect(lamp.getByText('消えている', { exact: true })).toBeVisible()

  await press(lamp, 'つく', 'スイッチを押す')
  await press(lamp, '消える', 'スイッチを押す')
  await press(jar, 'おやつが1こ出る', 'おやつボタンを押す')
  await press(jar, 'おやつが1こ出る', 'おやつボタンを押す')
  await expect(jar.getByText('からっぽ', { exact: true })).toBeVisible()
  await expect(page.getByRole('main').getByText(/コースに記録したよ/)).toHaveCount(0)

  await press(jar, '何も出ない', 'おやつボタンを押す')
  await expect(heading(page)).toHaveText('同じボタン、ちがう結果！')
  await expect(page.getByRole('main').getByText(/コースに記録したよ/)).toBeVisible()
})

test('保存は、まねっこアプリだと明示し、保存しない変更が消えて保存した変更が残るのを予想するとクリアになる', async ({
  page,
}) => {
  await page.goto('/ja/lessons/save/')
  await expect(page.getByRole('note')).toContainText('シミュレーション')
  const reopen = button(page, 'アプリを閉じて開き直す')

  await pick(page, 'おもちゃを変える', '毛糸')
  await expect(page.getByRole('main').getByText('まだ保存していない変更があります')).toBeVisible()
  await pick(page, '開き直したら、どのおもちゃが出る？', '毛糸')
  await reopen.click()
  await expect(heading(page)).toHaveText('あれ？ 変えたおもちゃが消えた')
  await expect(page.getByRole('img', { name: 'ボールで遊んでいる猫' })).toBeVisible()

  await pick(page, 'おもちゃを変える', '毛糸')
  await pick(page, '開き直したら、どのおもちゃが出る？', 'ボール')
  // Keyboard only: the reopen button works from Enter as well.
  await reopen.focus()
  await page.keyboard.press('Enter')
  await expect(heading(page)).toHaveText('予想どおり、消えた')

  await pick(page, 'おもちゃを変える', 'ねこじゃらし')
  await button(page, '保存する').click()
  await expect(page.getByRole('main').getByText('お気に入り: ねこじゃらし')).toBeVisible()
  await pick(page, '開き直したら、どのおもちゃが出る？', 'ねこじゃらし')
  await reopen.click()
  await expect(heading(page)).toHaveText('保存したものだけが残る！')
  await expect(page.getByRole('main').getByText(/コースに記録したよ/)).toBeVisible()
})

test('条件分岐は、両方の場合と雨の日のコードで動く行を当てるとクリアになり、言語を変えると本物のコードが変わる', async ({
  page,
}) => {
  await page.goto('/ja/lessons/conditions/')
  const predict = '動かしたら、3行目と5行目のどちらが動く？'
  const run = button(page, 'コードを動かす')

  await pick(page, predict, '3行目 feed()')
  await run.click()
  await expect(heading(page)).toHaveText('予想どおり！ もう1つの場合は？')
  await expect(page.getByRole('main').getByText('3行目が動いた：ごはんを食べた')).toBeVisible()

  await pick(page, 'コードの言語', 'Python')
  await expect(page.getByRole('main').getByText('hungry = True')).toBeVisible()
  await pick(page, /hungry.*の値/, 'False いっぱい')
  await expect(page.getByRole('main').getByText('hungry = False')).toBeVisible()
  await pick(page, predict, '5行目 play()')
  await run.click()
  await expect(heading(page)).toHaveText('2つの場合、どちらも当たった！')

  await pick(page, 'ためすコード', '雨の日（応用）')
  await pick(page, predict, '5行目 walk()')
  await run.click()
  await expect(heading(page)).toHaveText('予想とちがう行が動いた')
  await expect(page.getByRole('main').getByText('2行目の if が見ているのは何？')).toBeVisible()
  await expect(page.getByRole('main').getByText(/コースに記録したよ/)).toHaveCount(0)

  await pick(page, predict, '3行目 nap()')
  await run.click()
  await expect(heading(page)).toHaveText('if で道を選べた！')
  await expect(page.getByRole('main').getByText(/コースに記録したよ/)).toBeVisible()
})

test('反例は、期待を決めてから試し、AIのコードが外れる名前を見つけて直し、全部試し直すとクリアになる', async ({
  page,
}) => {
  await page.goto('/en/lessons/counterexample/')
  await expectNoSideScroll(page)
  await expect(page.getByRole('note')).toContainText('Nothing is sent anywhere')
  const testName = async (name: string, expected: 'Should fit' | 'Should not fit') => {
    await pick(page, `Should “${name}” fit?`, expected)
    await button(page, `Test “${name}”`).click()
  }

  await button(page, 'Test “Tom”').click()
  await expect(heading(page)).toHaveText('Decide what you expect first')

  await testName('Biscuit', 'Should fit')
  await expect(heading(page)).toHaveText('Your expectation and the rule disagree')

  await testName('Mochi', 'Should not fit')
  const row = page.getByRole('listitem').filter({ has: button(page, 'Test “Mochi”') })
  await expect(row).toContainText('Matches your prediction')
  await expect(row).toContainText('Breaks the tag rule')
  await testName('Mochi', 'Should fit')
  await expect(heading(page)).toHaveText('You found a counterexample!')
  await expect(page.getByRole('img', { name: /tag still says “\?”/ })).toBeVisible()

  await pick(page, 'How line 2 compares', '<=')
  await expect(page.getByRole('main').getByText('return name.length <= 5;')).toBeVisible()
  await expect(page.getByRole('main').getByText('The code changed; test it again')).toHaveCount(2)

  await testName('Mochi', 'Should fit')
  await expect(page.getByRole('img', { name: 'A cat whose tag says “Mochi”' })).toBeVisible()
  await testName('Tom', 'Should fit')
  await testName('Luna', 'Should fit')
  await expect(page.getByRole('main').getByText(/is now marked in your course/)).toHaveCount(0)
  await testName('Biscuit', 'Should not fit')
  await expect(heading(page)).toHaveText('Found, fixed and checked!')
  await expect(page.getByRole('main').getByText(/is now marked in your course/)).toBeVisible()
})

test('どのレッスンも、スクリプトなしで本文と自分のアプリで試す手順が読める', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  for (const slug of ['input-output', 'state', 'save', 'conditions', 'counterexample']) {
    await page.goto(`/ja/lessons/${slug}/`)
    await expect(page.getByRole('article')).toContainText('原稿を文章で読む')
    await expect(page.getByRole('heading', { name: '自分のアプリで試す', level: 2 })).toBeVisible()
  }
  await context.close()
})
