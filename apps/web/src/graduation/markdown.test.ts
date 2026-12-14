import { describe, expect, it } from 'vite-plus/test'

import { graduations } from './catalog'
import { codeText, gameCode } from './code'
import { graduationMarkdown } from './markdown'
import { defaultLogic } from './model'

describe.each(graduations)('the $locale project as Markdown', (guide) => {
  const text = graduationMarkdown(guide)

  it('carries the goal, the sample code and the way to take it home', () => {
    expect(text).toContain(`# ${guide.title}`)
    expect(text).toContain(`/${guide.locale}/lessons/cat-game/`)
    expect(text).toContain(guide.goal)
    expect(text).toContain(codeText(gameCode(defaultLogic, guide.code)).trimEnd())
    for (const step of guide.transfer.steps) expect(text).toContain(step)
  })

  it('never hands over an order of presses that wins', () => {
    expect(text).not.toContain(guide.builder.winPath(''))
  })
})
