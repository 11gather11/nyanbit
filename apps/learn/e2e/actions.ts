import { expect, type Page } from '@playwright/test'

export const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })
export async function press(page: Page, ...names: (string | RegExp)[]) {
  for (const name of names) {
    const control = button(page, name)
    await expect(control).toBeVisible()
    await expect(control).toBeEnabled()
    await control.press('Enter')
    await expect(page.getByRole('main')).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
  }
}
