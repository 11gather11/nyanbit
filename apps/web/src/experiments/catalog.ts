import type { Locale } from '../lesson/types'
import type { ConditionsGuide } from './conditions'
import { conditionsEn, conditionsJa } from './conditions.text'
import type { CounterexampleGuide } from './counterexample'
import { counterexampleEn, counterexampleJa } from './counterexample.text'
import type { InputOutputGuide } from './inputOutput'
import { inputOutputEn, inputOutputJa } from './inputOutput.text'
import type { SaveGuide } from './save'
import { saveEn, saveJa } from './save.text'
import type { StateGuide } from './stateLab'
import { stateEn, stateJa } from './stateLab.text'
import type { ExperimentSlug } from './types'

export type ExperimentGuide =
  | InputOutputGuide
  | StateGuide
  | SaveGuide
  | ConditionsGuide
  | CounterexampleGuide

export const experiments: readonly ExperimentGuide[] = [
  inputOutputJa,
  inputOutputEn,
  stateJa,
  stateEn,
  saveJa,
  saveEn,
  conditionsJa,
  conditionsEn,
  counterexampleJa,
  counterexampleEn,
]

export function findExperiment(locale: Locale, slug: ExperimentSlug): ExperimentGuide | undefined {
  return experiments.find((guide) => guide.locale === locale && guide.slug === slug)
}
