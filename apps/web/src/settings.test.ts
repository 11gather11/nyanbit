import { describe, expect, it } from 'vite-plus/test'

import { parseSettings } from './settings'

describe('reading settings', () => {
  it('keeps what older pages stored and leaves music off', () => {
    expect(parseSettings('{"calm":true,"sound":true,"theme":"night"}')).toEqual({
      calm: true,
      sound: true,
      theme: 'night',
      music: false,
      musicVolume: 0.5,
      sfxVolume: 1,
    })
  })

  it('accepts volumes from 0 to 1 only', () => {
    const read = (musicVolume: unknown, sfxVolume: unknown) =>
      parseSettings(JSON.stringify({ music: true, musicVolume, sfxVolume }))
    expect(read(0, 0.3)).toMatchObject({ music: true, musicVolume: 0, sfxVolume: 0.3 })
    expect(read(2, '1')).toMatchObject({ musicVolume: 0.5, sfxVolume: 1 })
    expect(read(-1, null)).toMatchObject({ musicVolume: 0.5, sfxVolume: 1 })
  })
})
