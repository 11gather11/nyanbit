import { expect, test, type Locator, type Page } from '@playwright/test'

import { focusNextControl } from './keyboard'

function button(page: Page, name: string) {
  return page.getByRole('button', { name, exact: true })
}

async function choose(page: Page, ...names: string[]) {
  for (const name of names) {
    const action = button(page, name)
    await expect(action).toBeInViewport({ ratio: 1 })
    await action.click()
  }
}

test('初めての仕事は小さなスマホで絵を押して始められる', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/ja/first/')
  const feed = page.getByRole('button', { name: 'ごはんをあげる' })
  await expect(feed).toBeInViewport({ ratio: 1, timeout: 2500 })
  await expect(page.getByRole('textbox')).toHaveCount(0)
  await feed.click()
  await expect(page.getByRole('button', { name: '「あげた」と記録する' })).toBeInViewport({
    ratio: 1,
  })
  await page.getByRole('button', { name: 'もどる', exact: true }).click()
  await expect(feed).toBeVisible()
})

for (const locale of ['ja', 'en'] as const) {
  test(`最初のひと押しから絵と声で休憩まで進める (${locale})`, async ({ page }) => {
    const ja = locale === 'ja'
    const files = new Set<string>()
    page.on('request', (r) => {
      if (r.url().endsWith('.mp3')) files.add(r.url())
    })
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(ja ? '/' : '/en/')
    const open = page.getByRole('link', {
      name: ja ? 'もちの朝ごはんを始める' : 'Start breakfast for Mochi',
    })
    await expect(open).toBeInViewport({ ratio: 1 })
    await open.click()
    await expect(page).toHaveURL(new RegExp(`/${locale}/first/$`))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      ja ? 'もちの朝ごはん' : 'Breakfast for Mochi',
    )
    expect(files.size).toBe(0)
    const requested = new Set<string>()
    if (ja) {
      const clip = page.waitForResponse((r) => r.url().endsWith('.mp3'))
      await button(page, '声で聞く').click()
      const response = await clip
      expect(response.ok()).toBe(true)
      expect(response.url()).toMatch(/\/first-job\/bowl-[a-f0-9]+[.]mp3$/)
      requested.add(response.url())
      await button(page, '音を切る').click()
    }
    await choose(
      page,
      ...(ja
        ? ['ごはんをあげる', '「あげた」と記録する', 'わからない。見てみる']
        : ['Feed Mochi', 'Mark as fed', 'Not sure. Let’s look']),
    )
    await expect(page.getByText(ja ? '記録なし' : 'No note', { exact: true })).toBeVisible()
    await choose(
      page,
      ...(ja
        ? ['ユイさんに聞いてみる', 'AI（エーアイ）に相談する']
        : ['Ask Yui what she needs', 'Ask AI for ideas']),
    )
    await expect(page.getByText(ja ? /外には送りません/ : /Nothing is sent/)).toBeVisible()
    await choose(page, ja ? 'あとで見返したい' : 'I want to check later')
    await expect(page.getByText(ja ? 'AIの返事（見本）' : 'Example AI reply')).toBeVisible()
    await choose(page, ja ? '閉じて、開き直す' : 'Close and reopen')
    await expect(page.getByText(ja ? '記録なし' : 'No note', { exact: true })).toBeVisible()
    await choose(
      page,
      ...(ja
        ? [
            '「別のスマホで」と伝える',
            'そのノート、どこにあるの？',
            'AIにもっとやさしく聞く',
            'ノートに印を送る',
          ]
        : [
            'Add “on another phone”',
            'Where is this notebook?',
            'Ask AI for a simpler example',
            'Send the mark',
          ]),
    )
    const fed = page.getByText(ja ? 'あげた' : 'Fed', { exact: true })
    await expect(fed).toHaveCount(1)
    await choose(page, ja ? 'ネットって何？' : 'What is the internet?')
    await expect(page.getByText(ja ? 'アンテナ' : 'Cell tower', { exact: true })).toBeInViewport()
    await choose(page, ja ? 'ユイさんのスマホで開く' : 'Open it on Yui’s phone')
    await expect(fed).toHaveCount(2)
    await choose(
      page,
      ...(ja
        ? ['ユイさんの返事を見る', '今日はここまで']
        : ['See Yui’s reply', 'Finish for today']),
    )
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      ja ? '相手の画面まで確かめた。' : 'You checked both screens.',
    )
    expect(files).toEqual(requested)
    await expect(page.getByRole('textbox')).toHaveCount(0)
  })
}

test('電波を切って困り事を見つけ、手順を変えて、両方で試し直す', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/ja/first/')
  await choose(
    page,
    'お話を選ぶ',
    'トンネルの中で',
    'AIに表示の案を聞く',
    'AIに試し方を聞く',
    '自分で試す',
    '電波ありで開く',
    '電波なしで開く',
  )
  await expect(page.getByText('まだ', { exact: true })).toBeVisible()
  await choose(page, 'ユイさんの様子を見る', '決め方を変える', 'いつでも')
  await expect(page.getByText('試す前')).toHaveCount(2)
  await choose(page, '電波なしで開く', '電波ありで開く')
  await expect(page.getByText('確認できない', { exact: true })).toHaveCount(2)
  await choose(page, '決め方を変える', '読めなかった時だけ', '電波なしで開く')
  await expect(button(page, '作った手順を見てみる')).toHaveCount(0)
  await choose(page, '電波ありで開く', '作った手順を見てみる')
  await expect(page.getByText('あげた', { exact: true })).toHaveCount(1)
  await expect(page.getByText('確認できない', { exact: true })).toHaveCount(1)
  await choose(page, 'ユイさんに見せる', 'パンの相談を聞く')
  await expect(page.getByText('ねこパン', { exact: true })).toBeVisible()
})

test('「消して」に同じAIの案を試し、夕方と練習で違う結果を受け取る', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/ja/first/')
  await choose(
    page,
    'お話を選ぶ',
    'パンの注文',
    'AIに方法を聞く',
    '見本で試す',
    'ねこパンを渡す',
    'メモの中も見る',
  )
  await expect(button(page, 'この案を使ってもらう')).toHaveCount(0)
  await choose(page, 'ユイさんに聞いてみる', '中の記録を確かめる', 'この案を使ってもらう')
  await expect(page.getByText('「あれ、見返せないよ」')).toBeVisible()
  await choose(page, 'もう一方も試す', 'ねこパンを渡す')
  const bun = page.getByText('ねこパン', { exact: true })
  await expect(bun).toHaveCount(0)
  await choose(page, 'メモの中も見る')
  await expect(bun).toBeVisible()
  await choose(
    page,
    'この案を使ってもらう',
    '別の日も試す',
    'AIに方法を聞く',
    '見本で試す',
    'ねこパンを渡す',
    'ユイさんに見せる',
    '中の記録を確かめる',
  )
  await expect(bun).toHaveCount(0)
  await choose(page, 'この案を使ってもらう', '今日のふりかえり')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('目的に合わせて選んだ。')
  await choose(page, 'AIへの聞き方を見る', '案を確かめたい', 'もうひとつの聞き方', '最初から試す')
  await expect(button(page, 'ごはんをあげる')).toBeVisible()
  await expect(button(page, 'もどる')).toHaveCount(0)
})

test('キーボードで戻るときにフォーカスが残り、動きを減らしても結果が見える', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/ja/first/')
  const start = button(page, 'ごはんをあげる')
  await start.focus()
  await page.keyboard.press('Space')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await focusNextControl(page)
  await expect(button(page, '「あげた」と記録する')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByText('あげた', { exact: true })).toBeVisible()
  expect(
    await page
      .locator('main')
      .evaluate(
        (el) => el.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation).length,
      ),
  ).toEqual(0)
  const menu = button(page, 'お話を選ぶ')
  await menu.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await choose(page, 'もどる')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
})

test('教材内の記録と編集中のメモを混ぜず、戻ったときに下書きを残す', async ({ page }) => {
  await page.goto('/ja/notebook/')
  await page.getByRole('button', { name: /持ちもの/ }).click()
  await button(page, '項目を追加').click()
  await page.getByRole('textbox').fill('カフェの鍵')
  await page.keyboard.press('Enter')
  await page.getByRole('link', { name: 'Nyanbit', exact: true }).click()
  await page.getByRole('link', { name: 'もちの朝ごはんを始める' }).click()
  await choose(page, 'お話を選ぶ', 'パンの注文', 'AIに方法を聞く', '見本で試す', 'ねこパンを渡す')
  await page.getByRole('link', { name: 'ほかの教材' }).click()
  await page.getByRole('link', { name: '編集中のメモに戻る' }).click()
  await expect(page.getByRole('checkbox', { name: 'カフェの鍵', exact: true })).toBeVisible()
  await expect(page.getByText('ねこパン', { exact: true })).toHaveCount(0)
  expect(await page.evaluate(() => localStorage.getItem('nyanbit:notebook'))).toBeNull()
})

test('ダブルクリックは一つの操作。もどると声のボタンは同じ位置に残る', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/ja/first/')
  await page.getByText('ごはんをあげる', { exact: true }).dblclick()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ぺろり、完食！', {
    timeout: 1500,
  })
  const coordinates = () =>
    Promise.all(
      ['もどる', '声で聞く'].map((text) =>
        button(page, text).evaluate((el) => Math.round(el.getBoundingClientRect().y)),
      ),
    )
  const before = await coordinates()
  await choose(page, '「あげた」と記録する')
  const after = await coordinates()
  expect(after).toEqual(before)
  await page.getByRole('button', { name: '見えると思う', exact: true }).dblclick()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('あれ、印がない。')
  await button(page, 'もどる').dblclick()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ユイさんにも見える？')
  await button(page, '声で聞く').dblclick()
  await expect(button(page, '音を切る')).toBeVisible()
})

test.describe('スマホの操作', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })

  async function tapTwice(page: Page, target: Locator) {
    const bounds = await target.boundingBox()
    if (!bounds) throw new Error('Missing tap target')
    const x = bounds.x + bounds.width / 2
    const y = bounds.y + bounds.height / 2
    await page.touchscreen.tap(x, y)
    await page.touchscreen.tap(x + 2, y + 2)
  }

  test('同じ所を二度タップしても、ごはんの記録は次の操作まで待つ', async ({ page }) => {
    await page.goto('/ja/first/')
    await tapTwice(page, page.getByText('ごはんをあげる', { exact: true }))
    await expect(button(page, '「あげた」と記録する')).toBeVisible()
    await button(page, 'もどる').tap()
    await expect(button(page, 'ごはんをあげる')).toBeVisible()
  })

  test('もどるを続けてタップしても一つ前の場面で止まる', async ({ page }) => {
    await page.goto('/ja/first/')
    await choose(page, 'ごはんをあげる', '「あげた」と記録する', '見えると思う')
    await tapTwice(page, button(page, 'もどる'))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('ユイさんにも見える？')
  })
})
