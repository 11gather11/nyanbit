import { expect, test, type Page } from '@playwright/test'

import { activities } from '../src/lesson/activities'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
// A textarea's text is its value, not its content.
const including = (text: string) => new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

test('コースから始めて二つクリアすると、再読み込みしてもコースに残り、お祝いはくり返さない', async ({
  page,
}) => {
  await page.goto('/ja/map/')
  await expect(page.getByText(`全${activities.length}課題中 0つクリア`)).toBeVisible()
  await page.getByRole('link', { name: 'はじめる：猫をなでる' }).click()

  await button(page, 'なでる').click()
  await page.getByRole('radio', { name: 'ジャンプ' }).check()
  await button(page, 'なでる').click()
  await expect(page.getByText('「猫をなでる」をコースに記録したよ。')).toBeVisible()
  await page.getByRole('link', { name: 'つぎへ：順番を入れ替える' }).click()

  // The lesson starts in the wrong order: the photo keeps the cat before its tag.
  await button(page, '1番目「写真をとる」を動かす').click()
  await expect(page.getByRole('img', { name: '名札が「？」のままの猫が写った写真' })).toBeVisible()
  await button(page, '2番目「名札をつける」を動かす').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'あれ？ 写真に名札が写っていない',
  )
  await expect(page.getByRole('img', { name: '名札に「きなこ」と書かれた猫' })).toBeVisible()
  const play = page.getByRole('region', { name: '順番を入れ替えたら？' })
  await expect(play.getByText('名札をつけるのは、写真の前？ 後？')).toBeVisible()
  await expect(page.getByText('コースに記録したよ')).toHaveCount(0)

  await button(page, '「名札をつける」を上へ').click()
  await button(page, '1番目「名札をつける」を動かす').click()
  await button(page, '2番目「写真をとる」を動かす').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('名札つきの記念写真がとれた！')
  await expect(
    page.getByRole('img', { name: '名札に「きなこ」と書かれた猫が写った写真' }),
  ).toBeVisible()
  await expect(page.getByText('「順番を入れ替える」をコースに記録したよ。')).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('写真に名札を写そう')
  await expect(page.getByText('コースに記録したよ')).toHaveCount(0)

  await page.getByRole('link', { name: 'コース', exact: true }).click()
  await expect(page.getByText(`全${activities.length}課題中 2つクリア`)).toBeVisible()
  await page.reload()
  await expect(page.getByText(`全${activities.length}課題中 2つクリア`)).toBeVisible()
  await expect(page.getByRole('link', { name: /クリア 猫をなでる/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /クリア 順番を入れ替える/ })).toBeVisible()
  await page.getByRole('link', { name: 'つづき：猫への指示はどう伝わる？' }).click()
  await expect(page).toHaveURL(/\/lessons\/input-output\/$/)
})

test('変数レッスンは再読み込みしても、進んだステップと選んだ答えから再開できる', async ({
  page,
}) => {
  await page.goto('/ja/lessons/variables/')
  await button(page, '1行目を動かす').click()
  await button(page, 'つぎへ').click()
  await button(page, 'もち').click()
  await button(page, 'きなこ').click()

  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('予想してみよう')
  await expect(button(page, 'きなこ')).toHaveAttribute('aria-pressed', 'true')
  await expect(button(page, '2行目を動かして確かめる')).toBeEnabled()

  await page.getByRole('button', { name: '設定' }).click()
  await button(page, '最初からやり直す').click()
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('名前のない猫')
})

test('AIに渡す文章は、いまのステップと結果を含み、ヒントでは答えを伏せ、書き換えてコピーできる', async ({
  page,
  context,
  browserName,
}) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-write'])
  await page.goto('/ja/lessons/variables/')
  await button(page, '1行目を動かす').click()
  await button(page, 'つぎへ').click()
  await button(page, 'もち').click()

  await button(page, 'AIと学ぶ').click()
  const sheet = page.getByRole('dialog', { name: 'AIと学ぶ' })
  await expect(sheet.getByRole('radio', { name: 'ヒントを少しだけ' })).toBeChecked()
  const text = sheet.getByRole('textbox', { name: 'AIにわたす文章' })
  await expect(text).toHaveValue(including('画面の言語: 日本語'))
  await expect(text).toHaveValue(including('「予想してみよう」'))
  await expect(text).toHaveValue(including('もち → ちがうみたい'))
  await expect(text).not.toHaveValue(including('(正解)'))

  await text.press('ControlOrMeta+End')
  await text.pressSequentially('\nよろしく')
  await expect(sheet.getByText('文章を書き換えました')).toBeVisible()
  await sheet.getByRole('button', { name: 'コピーする' }).click()
  await expect(sheet.getByText('コピーしました')).toBeVisible()
  const edited = await text.inputValue()
  expect(edited).toContain('もち → ちがうみたい')
  expect(edited.endsWith('\nよろしく')).toBe(true)
  await text.fill('')
  await text.press('ControlOrMeta+V')
  await expect(text).toHaveValue(edited)

  await sheet.getByRole('radio', { name: '似た問題を1問出して' }).check()
  await expect(text).toHaveValue(including('(正解)'))
  await expect(text).not.toHaveValue(including('よろしく'))
})

test('練習で書いた行は、本人が選んだときだけAIへの文章に入り、目標に届くとクリアになる', async ({
  page,
}) => {
  await page.goto('/ja/lessons/variables/#practice')
  const line = page.getByRole('textbox', { name: '2行目（書き換える）' })
  await line.fill('catName = "そら";')
  await button(page, '2行目を動かす').click()

  await button(page, 'AIに聞く').click()
  const sheet = page.getByRole('dialog', { name: 'AIと学ぶ' })
  const text = sheet.getByRole('textbox', { name: 'AIにわたす文章' })
  await expect(text).toHaveValue(including('コードの言語: JavaScript'))
  await expect(text).toHaveValue(
    including('動いた。名札は変わったけれど、目標の名前ではなかった。'),
  )
  await expect(text).not.toHaveValue(/そら/)
  await sheet.getByRole('checkbox', { name: '自分で書いた行も文章に入れる' }).check()
  await expect(text).toHaveValue(including('私が書いた行: `catName = "そら";`'))
  await sheet.getByRole('button', { name: 'とじる', exact: true }).click()

  await line.fill('catNmae = "zqx";')
  await button(page, '2行目を動かす').click()
  await button(page, 'AIに聞く').click()
  await expect(text).toHaveValue(including('この行は読み取れなかったので、何も動いていないよ。'))
  await expect(text).not.toHaveValue(/catNmae|zqx/)
  await sheet.getByRole('button', { name: 'とじる', exact: true }).click()

  await line.fill('catName = "たま";')
  await button(page, '2行目を動かす').click()
  await expect(page.getByText('「1行書いてみる」をコースに記録したよ。')).toBeVisible()
  await page.getByRole('link', { name: 'つぎは何行ものコードを本当に動かしてみよう' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('名前を2回呼んだら？')
})
