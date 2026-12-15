import type { Page } from '@playwright/test'

export function focusNextControl(page: Page) {
  const webkit = page.context().browser()?.browserType().name() === 'webkit'
  return page.keyboard.press(webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
}
