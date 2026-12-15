import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

import { expect, test, type Page } from '@playwright/test'

function card(page: Page) {
  const press = (name: string | RegExp) =>
    page.getByRole('button', { name, exact: typeof name === 'string' }).click()
  const check = (name: string) => page.getByRole('checkbox', { name, exact: true }).check()
  const edit = (name: string, words: string) =>
    page.getByRole('textbox', { name, exact: true }).fill(words)
  const choose = (name: string) => page.getByRole('radio', { name, exact: true }).check()
  const file = async (path: string) => {
    const download = page.waitForEvent('download')
    await press('カードをファイルに保存')
    await (await download).saveAs(path)
  }
  return { press, check, edit, choose, file }
}

test('自分のメモをそのまま使えないときは、理由を読んで名前や数を直せる', async ({ page }) => {
  const prompt = page.getByRole('button', { name: /メモの項目を選択肢にする/ })
  await page.goto('/ja/studio/make/')
  const load = async (names: string[]) => {
    await page.evaluate((labels) => {
      const items = labels.map((name, i) => ({ id: i + 1, name, marked: false }))
      const book = { title: '本棚', stamp: '読んだ', items, hideMarked: true }
      localStorage.setItem('nyanbit:notebook', JSON.stringify({ version: 1, book }))
    }, names)
    await page.reload()
  }
  await load(['本'])
  await expect(page.getByText(/選択肢は2〜8個/)).toBeVisible()
  await expect(prompt).toHaveCount(0)
  await load(['本', '本'])
  await expect(page.getByText(/同じ選択肢/)).toBeVisible()
  await page.getByRole('link', { name: /メモを直す/ }).click()
  await expect(page).toHaveURL(/\/ja\/notebook\/$/)
  await page.goBack()
  await load(['絵本', '図鑑'])
  await prompt.click()
  await expect(page.getByRole('textbox', { name: '選択肢1' })).toHaveValue('絵本')
})

test('自分の用事で試し、直した1行で同じ操作をやり直し、使ったカードを翌日も直せる', async ({
  page,
  browser,
}, info) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const { press, edit, check, choose, file } = card(page)
  await page.goto('/')
  await page.getByRole('link', { name: '作品から始める' }).click()
  await press(/家族の買い物を聞く/)
  await edit('質問', '朝ごはんに足すものは？')
  await edit('選択肢2', '牛乳')
  await expect(page.getByText(/同じ選択肢がある/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'カードを試す' })).toBeDisabled()
  await edit('選択肢2', 'りんご')
  await press('カードを試す')
  await press('答えを見せる')
  await expect(page.getByText('出た結果 今日は買わなくて大丈夫')).toBeVisible()
  await check('たまご')
  await press('答えを見せる')
  await check('牛乳')
  await press('答えを見せる')
  await expect(page.getByText('ほしい結果 買うもの · 牛乳、たまご')).toBeVisible()
  const save = page.getByRole('button', { name: 'カードをファイルに保存' })
  await expect(save).toHaveCount(0)
  await press('1行を自分で書く')
  await edit('読み取る1行', 'const picks = form.getAll("answers")')
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByRole('button', { name: '答えを見せる' })).toBeDisabled()
  await edit('読み取る1行', 'const picks = form.getAll("answer")')
  await expect(save).toHaveCount(0)
  await press('前の選び方でもう一度')
  await expect(page.getByText('出た結果 買うもの · 牛乳、たまご')).toBeVisible()
  await expect(save).toBeVisible()
  const original = info.outputPath('card.html')
  await page.context().setOffline(true)
  await file(original)
  await expect(page.getByRole('status').filter({ hasText: 'nyanbit-card.html' })).toContainText(
    '閉じる前に',
  )
  await page.context().setOffline(false)
  await page.getByRole('link', { name: '使って、ひとつ直す' }).click()
  await expect(page.getByRole('group', { name: '朝ごはんに足すものは？' })).toBeVisible()
  await page.reload()
  await page.getByLabel('カードのファイル').setInputFiles(original)
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0)
  await check('たまご')
  await check('牛乳')
  await press('答えを見せる')
  await choose('使う人の役で練習した')
  await press(/選択肢3/)
  const compare = page.getByRole('button', { name: '同じ押し方で比べる' })
  await expect(compare).toBeDisabled()
  await edit('言葉を変えてみよう', '牛乳')
  await expect(compare).toBeDisabled()
  await edit('言葉を変えてみよう', 'たまご 6個入り')
  await compare.click()
  await expect(page.getByText('買うもの · 牛乳、たまご', { exact: true })).toBeVisible()
  await expect(page.getByText('買うもの · 牛乳、たまご 6個入り', { exact: true })).toBeVisible()
  await expect(save).toHaveCount(0)
  await press('直した版を使う')
  await page.getByText('次の相談を自分の言葉で').click()
  const draft = page.getByRole('textbox', { name: '相談の下書き' })
  await expect(draft).toHaveValue(/使う人の役で練習した/)
  await expect(draft).not.toHaveValue(/たまご|牛乳|朝ごはん/)
  const revised = info.outputPath('revised.html')
  await file(revised)
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(
    /たまご|朝ごはん|りんご/,
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const other = await browser.newPage({
    javaScriptEnabled: false,
    offline: true,
    viewport: { width: 320, height: 568 },
  })
  try {
    const offline = card(other)
    const external: string[] = []
    other.on('request', (r) => {
      if (!r.url().startsWith('file:')) external.push(r.url())
    })
    await other.goto(pathToFileURL(revised).href)
    const answer = other.getByRole('status')
    await expect(answer).toHaveText('今日は買わなくて大丈夫', { useInnerText: true })
    await offline.check('たまご 6個入り')
    await offline.check('牛乳')
    await expect(answer.getByRole('listitem')).toHaveText(['牛乳', 'たまご 6個入り'])
    await offline.press('選び直す')
    await expect(answer.getByRole('heading')).toHaveCount(0)
    await expect(other.getByRole('checkbox', { checked: true })).toHaveCount(0)
    expect(await other.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    expect(external).toEqual([])
  } finally {
    await other.close()
  }
  await page.getByRole('link', { name: '工房の記録を見る' }).click()
  await expect(page.getByText('確かめた 2 / 10')).toBeVisible()
})

test('相手が選び直したら前の答えを変更の根拠に残さない', async ({ page }) => {
  const { press, choose, check } = card(page)
  await page.goto('/en/studio/make/')
  await press(/Pick up groceries/)
  await press('Try my card')
  await choose('getAll')
  await press('Show my answer')
  await check('Bread')
  await press('Show my answer')
  await check('Milk')
  await press('Show my answer')
  await page.getByRole('link', { name: 'Try it and change one thing' }).click()
  await check('Milk')
  await press('Show my answer')
  await choose('Someone else tried it')
  await expect(page.getByRole('button', { name: /Choice 1/ })).toBeEnabled()
  await press('Clear choices')
  await expect(page.getByText('Shopping list · Milk')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Choice 1/ })).toHaveCount(0)
  await press('Show my answer')
  await expect(page.getByRole('status')).toHaveText('Nothing today, thanks')
  await expect(page.getByRole('button', { name: /Choice 1/ })).toBeDisabled()
  await check('Bread')
  await expect(page.getByRole('group', { name: 'Who tried it?' })).toHaveCount(0)
})

test('比べて元の言葉を採用した場合は、その版だけをファイルにする', async ({ page }, info) => {
  const { press, choose, check, edit } = card(page)
  await page.goto('/ja/studio/make/')
  await press(/友だちと予定/)
  await press('カードを試す')
  await choose('getAll')
  await press('答えを見せる')
  await check('金曜の午後')
  await press('答えを見せる')
  await check('土曜の朝')
  await press('答えを見せる')
  await page.getByRole('link', { name: '使って、ひとつ直す' }).click()
  await press('答えを見せる')
  await choose('自分の用事で試した')
  await press(/選ばないときの文/)
  await edit('言葉を変えてみよう', '学校で決めよう')
  await page.getByRole('link', { name: '制作に戻る' }).click()
  await expect(page.getByRole('link', { name: /言い換えに戻る/ })).toBeVisible()
  await page.getByRole('link', { name: /言い換えに戻る/ }).click()
  await expect(page.getByRole('textbox', { name: '言葉を変えてみよう' })).toHaveValue(
    '学校で決めよう',
  )
  await press('同じ押し方で比べる')
  const keep = page.getByRole('button', { name: '元の版を使う' })
  await expect(keep).toBeVisible()
  await keep.click()
  await expect(page.getByRole('heading', { name: /変える前 · 選んだ版/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'ここまで確かめた！' })).toBeVisible()
  await page.getByText('次の相談を自分の言葉で').click()
  await expect(page.getByRole('textbox', { name: '相談の下書き' })).toHaveValue(
    /元の版を選びました/,
  )
  const path = info.outputPath('original.html')
  await card(page).file(path)
  const text = await readFile(path, 'utf8')
  expect(text).not.toContain('学校で決めよう')
  await page.getByRole('link', { name: /自分の困りごとを試す/ }).click()
  await expect(page.locator('#my-task')).toHaveJSProperty('open', true)
})

test('カードを開く途中で別の作品を書き始めても、遅れて届いたファイルが置き換えない', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const read = File.prototype.text
    File.prototype.text = async function () {
      const text = await read.call(this)
      await new Promise<void>((resolve) => {
        addEventListener('resume-read', () => resolve(), { once: true })
        dispatchEvent(new Event('read-started'))
      })
      return text
    }
  })
  await page.goto('/ja/studio/make/')
  const started = page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        addEventListener('read-started', () => resolve(), { once: true }),
      ),
  )
  await page.getByLabel('カードのファイル').setInputFiles({
    name: 'example.html',
    mimeType: 'text/html',
    buffer: Buffer.from(
      '<template id="nyanbit-choice-card">{"version":1,"question":"予定は？","options":["土","日"],"reply":"行ける日","empty":"未定"}</template>',
    ),
  })
  await started
  const { press, edit } = card(page)
  await press(/白紙から作る/)
  await edit('質問', 'パンはどれがいい？')
  await page.evaluate(() => dispatchEvent(new Event('resume-read')))
  await edit('選択肢1', 'あんパン')
  await edit('選択肢2', 'ジャムパン')
  await press('カードを試す')
  await expect(page.getByRole('group', { name: 'パンはどれがいい？' })).toBeVisible()
})

test('自分の用事と試した結果は持ち帰る紙だけに残し、記録や作品とは分ける', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/ja/studio/#my-task')
  const sheet = page.locator('#my-task')
  await expect(sheet).toHaveJSProperty('open', true)
  const { edit, press } = card(page)
  await edit('どんなときに、誰が困る？', '図書係が、同じ題名の本を返すとき')
  await edit('今回はしないこと', '延長はあとで')
  await page.getByRole('link', { name: '最初の相談を開く' }).click()
  await page.goBack()
  await expect(sheet.getByRole('textbox').first()).toHaveValue(/図書係/)
  await sheet.getByText('違いが出そうな場面を試す').click()
  await edit('どんな操作をする？', '下の本を返す')
  await edit('どうなってほしい？', '下だけ消える')
  await edit('実際にはどうなった？', '両方消えた')
  await sheet.getByText('使った人と振り返る').click()
  await edit('誰が試して、何が楽になった？', '今回は代役。まだ分からない。')
  const download = page.waitForEvent('download')
  await press('実験シートを保存')
  const file = await download
  expect(file.suggestedFilename()).toBe('nyanbit-trial.txt')
  const path = info.outputPath('trial.txt')
  await file.saveAs(path)
  const text = await readFile(path, 'utf8')
  expect(text).toMatch(/図書係.*\n[\s\S]*下だけ消える[\s\S]*両方消えた[\s\S]*まだ分からない/)
  expect(text).toContain('前にできた操作も、もう一度試すと？')
  await expect(page.getByText('確かめた 0 / 10')).toBeVisible()
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(/図書係|代役/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.reload()
  await expect(sheet.getByRole('textbox').first()).toHaveValue('')
})

test('画面切替の直後に押したスペースは、選んでいる欄に届く', async ({ page }) => {
  await page.clock.install({ time: 0 })
  await page.clock.pauseAt(10_000)
  await page.goto('/ja/studio/make/')
  await page.getByRole('button', { name: /家族の買い物/ }).press('Enter')
  const next = page.getByRole('button', { name: /カードを試す/ })
  await next.press('Enter')
  await page.getByRole('button', { name: '答えを見せる' }).press('Enter')
  const milk = page.getByRole('checkbox', { name: '牛乳' })
  await milk.focus()
  await page.keyboard.down('Space')
  await page.clock.runFor(32)
  await page.keyboard.up('Space')
  await expect(milk).toBeChecked()
})
