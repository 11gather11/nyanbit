import type { Locale } from '../lesson/types'
import { say, type Frame } from './story'

export function narration(frame: Frame, locale: Locale) {
  const t = say(locale)
  const prefix =
    frame.speaker === 'ai'
      ? t('AIの返事の例', 'Example AI reply')
      : frame.speaker === 'practice'
        ? t('AIの練習です。外には送りません', 'AI practice. Nothing is sent')
        : frame.speaker === 'yui'
          ? t('ユイさん', 'Yui')
          : undefined
  const note = frame.picture.kind === 'note' ? frame.picture.question : undefined
  const parts = [prefix, frame.title, note, frame.line, ...frame.actions.map((a) => a.text)]
  return parts
    .filter((s) => s !== undefined)
    .map((s) =>
      s
        .replaceAll('\n', t('', ' '))
        .replaceAll(/[「」“”]/g, '')
        .replace(/[。.]+$/, ''),
    )
    .join(t('。', ' . '))
    .replaceAll(/[。.]([。.!?！？])/g, '$1')
    .replaceAll(/([!！?？])。/g, '$1')
}
