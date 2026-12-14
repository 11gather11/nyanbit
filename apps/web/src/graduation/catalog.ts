import type { Locale } from '../lesson/types'
import type { GraduationGuide } from './guide'
import { graduationEn } from './text.en'
import { graduationJa } from './text.ja'

export const graduations: readonly GraduationGuide[] = [graduationJa, graduationEn]

export function findGraduation(locale: Locale): GraduationGuide | undefined {
  return graduations.find((guide) => guide.locale === locale)
}
