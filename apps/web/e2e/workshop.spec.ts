import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const code = (page: Page) => page.getByRole('textbox', { name: /^(コード|Code)/ })
const predictStatus = (page: Page) => page.locator('#ws-predict-status')
const status = (page: Page) => page.locator('#ws-status')
const sampleOutput = (page: Page) =>
  page.getByRole('region', { name: /^1\./ }).locator('pre[aria-labelledby="ws-sample-output"]')
const output = (page: Page) => page.locator('pre[aria-labelledby="ws-output-title"]')
const check = (page: Page, label: string, state: string) =>
  page.getByRole('listitem').filter({ hasText: label }).filter({ hasText: state })
const including = (text: string) => new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

async function editLine(page: Page, line: number, text: string) {
  const lines = (await code(page).inputValue()).split('\n')
  lines[line - 1] = text
  await code(page).fill(lines.join('\n'))
}

test('値の種類: 予想を本物の実行で確かめ、言語ごとのちがいを見て、直すとクリアになる', async ({
  page,
}) => {
  test.setTimeout(90_000)
  const requested: string[] = []
  page.on('request', (request) => requested.push(new URL(request.url()).pathname))
  await page.goto('/ja/lessons/data-types/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '名前・年齢・お腹の状態を見比べる',
  )

  await expect(button(page, '動かして確かめる')).toBeDisabled()
  await expect(predictStatus(page)).toHaveText('先に予想を1つ選んでね。')
  await page.getByRole('radio', { name: '31' }).check()
  expect(requested.filter((path) => /worker|\.wasm/.test(path))).toEqual([])
  await button(page, '動かして確かめる').click()
  await expect(sampleOutput(page)).toHaveText('31\n')
  await expect(predictStatus(page)).toContainText('予想どおり！')
  await expect(predictStatus(page)).toContainText(
    'JavaScript は文字の後ろに 1 をつなげて 31 にする',
  )
  await expect(predictStatus(page)).not.toContainText('Python')
  await expect(page.getByRole('img', { name: '「31」の札を持った猫' })).toBeVisible()

  // The same prediction, judged again by what Python really does.
  await page.getByRole('radio', { name: 'Python' }).check()
  await expect(predictStatus(page)).not.toContainText('予想')
  await button(page, '動かして確かめる').click()
  await expect(predictStatus(page)).toContainText(
    '予想とちがった！ 実際は「エラーで止まる」だった。',
    {
      timeout: 60_000,
    },
  )
  await expect(sampleOutput(page)).toContainText('TypeError')

  await page.getByRole('radio', { name: 'JavaScript' }).check()
  await button(page, '動かす').click()
  await expect(output(page)).toHaveText('string string string\n来年は 31 さい\n')
  await expect(check(page, '名前は文字（文字列）', '期待どおり')).toBeVisible()
  await expect(check(page, '年齢は数', 'まだ')).toBeVisible()
  await expect(status(page)).toContainText('年齢が文字のままだよ。')
  await expect(page.getByRole('img', { name: '確認5つのうち1つを通った猫' })).toBeVisible()

  await editLine(page, 2, 'let age = 3；')
  await button(page, '動かす').click()
  await expect(status(page)).toContainText('2行目でエラーが出て止まったよ。')
  await expect(status(page)).toContainText(
    '2行目の「；」は、コードでは読めない文字だよ。半角の「;」に書きかえよう。',
  )
  await expect(status(page)).not.toContainText('名前は文字だよ')

  await editLine(page, 2, 'let age = 3;')
  await expect(status(page)).toContainText('書き換えたあと、まだ動かしていない')
  await button(page, '動かす').click()
  await expect(check(page, '年齢は数', '期待どおり')).toBeVisible()
  // A new problem starts at its gentlest hint.
  await expect(status(page)).toContainText('はい・いいえの2つだけを持つ値は')
  await editLine(page, 3, 'let hungry = True;')
  await button(page, '動かす').click()
  await expect(status(page)).toContainText('3行目でエラーが出て止まったよ。')
  await expect(status(page)).toContainText('小文字で true / false')

  await editLine(page, 3, 'let hungry = true;')
  await button(page, '動かす').click()
  await expect(output(page)).toHaveText('string number boolean\n来年は 4 さい\n')
  await expect(status(page)).toContainText('できた！ 全部の確認が期待どおり。')
  await expect(
    check(page, '変数の中身も、文字・数・真偽値になっている', '期待どおり'),
  ).toBeVisible()
  await expect(
    page.getByText('「名前・年齢・お腹の状態を見比べる」をコースに記録したよ。'),
  ).toBeVisible()
  await expect(page.getByRole('img', { name: '確認5つのうち5つを通った猫' })).toBeVisible()

  await page.reload()
  await expect(page.getByText('コースに記録したよ')).toHaveCount(0)
  await expect(
    page
      .getByRole('main')
      .getByRole('listitem')
      .filter({ hasText: '書いて動かし、全部の確認を通す' }),
  ).toHaveClass(/done/)
})

test('AIのコード: 試していない場面で失敗を再現し、直したら4つの場面すべてを確かめる', async ({
  page,
}) => {
  await page.goto('/ja/lessons/debugging/')
  await page.getByRole('radio', { name: 'もちにおやつ' }).check()
  await button(page, '動かして確かめる').click()
  await expect(predictStatus(page)).toContainText('予想とちがった！ 実際は「何も出ない」だった。')
  await expect(sampleOutput(page)).toHaveText('（何も出力されなかった）')

  await button(page, '動かす').click()
  await expect(check(page, 'AIが試した場面', '期待どおり')).toBeVisible()
  await expect(check(page, '1匹目が空腹', 'まだ')).toBeVisible()
  await expect(check(page, '2匹とも空腹', 'まだ')).toBeVisible()
  await expect(check(page, '猫がいない', '期待どおり')).toBeVisible()
  await expect(status(page)).toContainText('並びの何番目の猫？')

  // Fixing one end of the loop and breaking the other reads past the last cat.
  await editLine(page, 3, '  for (let i = 0; i <= cats.length; i++) {')
  await button(page, '動かす').click()
  await expect(status(page)).toContainText('4行目でエラーが出て止まったよ。')
  await expect(status(page)).toContainText('配列にいない猫を読もうとしたよ。')

  await editLine(page, 3, '  for (let i = 0; i < cats.length; i++) {')
  await button(page, '動かす').click()
  for (const label of ['AIが試した場面', '1匹目が空腹', '2匹とも空腹', '猫がいない'])
    await expect(check(page, label, '期待どおり')).toBeVisible()
  await expect(page.getByText(/はじめてのバグ修正/)).toBeVisible()
  await expect(
    page.getByText('「AIが書いた間違ったコードを直す」をコースに記録したよ。'),
  ).toBeVisible()
})

test('Functions in Python: the page’s own check line points back at the learner’s missing function', async ({
  page,
}) => {
  test.setTimeout(90_000)
  await page.goto('/en/lessons/functions/')
  await page.getByRole('radio', { name: 'Python' }).check()
  await button(page, 'Run').click()
  await expect(status(page)).toContainText('Line 5', { timeout: 60_000 })
  await expect(status(page)).toContainText('Line 5 is one the page added to check.')
  await expect(status(page)).toContainText('The page called care but could not find it.')
  await expect(check(page, 'Nothing printed outside the function', 'not yet')).toBeVisible()

  await code(page).fill(
    'def care(name):\n    print(name + ": food")\n    print(name + ": pets")\n    print(name + ": good night")',
  )
  await button(page, 'Run').click()
  await expect(output(page)).toHaveText(
    '▶ Mochi\nMochi: food\nMochi: pets\nMochi: good night\n▶ Kinako\nKinako: food\nKinako: pets\nKinako: good night\n',
  )
  await expect(status(page)).toContainText('Done! Every check came out as expected.')
})

test('日本語を含む Python のコードも最後まで動く', async ({ page }) => {
  test.setTimeout(90_000)
  await page.goto('/ja/lessons/functions/')
  await page.getByRole('radio', { name: 'Python' }).check()
  await page.getByRole('radio', { name: 'お世話をはじめる' }).check()
  await button(page, '動かして確かめる').click()
  await expect(predictStatus(page)).toContainText('予想どおり！', { timeout: 60_000 })
  await expect(sampleOutput(page)).toHaveText(
    'お世話をはじめる\nもちにごはん\nもちをなでる\nたまにごはん\nたまをなでる\n',
    { timeout: 60_000 },
  )
  await expect(predictStatus(page)).toContainText('予想どおり！')
})

test('終わらないくり返しは止まり、くり返しのヒントを出す', async ({ page }) => {
  await page.goto('/ja/lessons/loops/')
  await code(page).fill(
    'let times = 3;\nfor (let i = 1; i > 0; i++) {\n}\nconsole.log("なでなで");',
  )
  await button(page, '動かす').click()
  await expect(status(page)).toContainText('4秒たっても終わらなかったので止めたよ', {
    timeout: 15_000,
  })
  await expect(status(page)).toContainText('i が毎回増えているか、止まる条件があるか')
})

test('くり返し: 3行の書き写しは times を変えた確認で落ち、times で回すとクリアになる', async ({
  page,
}) => {
  await page.goto('/ja/lessons/loops/')
  await code(page).fill(
    'let times = 3;\nconsole.log("なでなで");\nconsole.log("なでなで");\nconsole.log("なでなで");\nconsole.log("ごろごろ");',
  )
  await button(page, '動かす').click()
  await expect(check(page, 'なでなでが3回出る', '期待どおり')).toBeVisible()
  await expect(check(page, 'times を 0 にしても合う', 'まだ')).toBeVisible()
  await expect(check(page, 'times を 5 にしても合う', 'まだ動かしていない')).toBeVisible()
  await expect(status(page)).toContainText('「times を 0 にしても合う」の確認が通らなかったよ。')
  await expect(status(page)).toContainText('times の数を変えたら、なでる回数が合わなくなったよ。')
  await expect(page.getByText('コースに記録したよ')).toHaveCount(0)

  await code(page).fill(
    'let times = 3;\nfor (let i = 1; i <= times; i++) {\n  console.log("なでなで " + i);\n}\nconsole.log("ごろごろ");',
  )
  await button(page, '動かす').click()
  await expect(status(page)).toContainText('できた！ 全部の確認が期待どおり。')
  await expect(check(page, 'times を 5 にしても合う', '期待どおり')).toBeVisible()
  await expect(output(page)).toHaveText('なでなで 1\nなでなで 2\nなでなで 3\nごろごろ\n')
  await expect(page.getByText('「猫を3回なでる」をコースに記録したよ。')).toBeVisible()
})

test('Loops: stopping, editing, switching language or timing out mid-check never clears', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const loop = (extra: string) =>
    `let times = 3;\nfor (let i = 0; i < times; i++) {\n  console.log("pet");\n}\n${extra}console.log("purr");`
  const slow = loop(
    'if (times === 0) {\n  const end = Date.now() + 1500;\n  while (Date.now() < end) {}\n}\n',
  )
  const hangs = loop('while (times === 0) {}\n')
  const probing = () =>
    expect(status(page)).toContainText('Running it again to check: Still right with times = 0')
  const recorded = () => page.getByText(/is now marked in your course/)
  await page.goto('/en/lessons/loops/')
  await code(page).fill(slow)

  await button(page, 'Run').click()
  await probing()
  await button(page, 'Stop').click()
  await expect(status(page)).toContainText('The extra checks stopped before they finished.')
  await expect(status(page)).not.toContainText('Done!')
  await expect(recorded()).toHaveCount(0)

  await button(page, 'Run').click()
  await probing()
  await code(page).fill(`${slow}\n`)
  await expect(status(page)).toContainText('You changed the code')
  await expect(check(page, 'Still right with times = 5', 'as expected')).toBeVisible()
  await expect(recorded()).toHaveCount(0)

  await button(page, 'Run').click()
  await probing()
  await page.getByRole('radio', { name: 'Python' }).check()
  await expect(code(page)).toHaveValue(/^times = 3\n/)
  await button(page, 'Run').click()
  await expect(output(page)).toHaveText('pet\npurr\n', { timeout: 15_000 })
  await expect(status(page)).toContainText('Only one pet.')
  expect(await page.evaluate(() => localStorage.getItem('nyanbit:progress'))).toBeNull()
  await expect(status(page)).not.toContainText('Done!')
  await expect(recorded()).toHaveCount(0)
  await page.getByRole('radio', { name: 'JavaScript' }).check()

  await code(page).fill(hangs)
  await button(page, 'Run').click()
  await expect(status(page)).toContainText('The check “Still right with times = 0” did not pass.', {
    timeout: 15_000,
  })
  await expect(status(page)).toContainText('The loop never ended.')
  await expect(check(page, 'Still right with times = 0', 'not yet')).toBeVisible()
  await expect(recorded()).toHaveCount(0)

  await code(page).fill(slow)
  await button(page, 'Run').click()
  await expect(status(page)).toContainText('Done! Every check came out as expected.')
  await expect(check(page, 'Still right with times = 5', 'as expected')).toBeVisible()
  await expect(recorded()).toBeVisible()
})

test('AIへの文章は、選ばない限りコードも出力も含めない', async ({ page }) => {
  await page.goto('/ja/lessons/objects/')
  await editLine(page, 2, '  console.log("zq-unique-7");')
  await button(page, '動かす').click()
  await expect(check(page, 'もちの紹介が合う', 'まだ')).toBeVisible()

  await page.getByRole('button', { name: 'AIに聞く', exact: true }).click()
  const sheet = page.getByRole('dialog', { name: 'AIと学ぶ' })
  const text = sheet.getByRole('textbox', { name: 'AIにわたす文章' })
  await expect(text).toHaveValue(including('最後まで動き、確認2つのうち0つが期待どおりだった'))
  await expect(text).not.toHaveValue(/zq-unique/)
  await sheet.getByRole('checkbox', { name: '自分で書いたコードと出力も文章に入れる' }).check()
  await expect(text).toHaveValue(including('console.log("zq-unique-7");'))
  await expect(text).toHaveValue(including('introduce({ name: "たま"'))
})

test.describe('JavaScript を止めても', () => {
  test.use({ javaScriptEnabled: false })

  test('教材の文章と3言語のコードが読める', async ({ page }) => {
    await page.goto('/en/lessons/arrays/')
    const manuscript = page.getByRole('article')
    await expect(manuscript).toContainText('Which name does cats[1] print on the second line?')
    await expect(manuscript).toContainText('const cats: string[] = ["Mochi", "Tama", "Kinako"];')
    await expect(manuscript).toContainText('def feed_all(cats):')
    await expect(manuscript).toContainText('feedAll(["Kinako", "Shiratama", "Azuki"]);')
    await expect(page.getByRole('button', { name: 'Run', exact: true })).toBeHidden()
  })
})
