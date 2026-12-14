import type { Locale } from '../lesson/types'
import type { ConditionsGuide } from './conditions'
import { conditionsEn, conditionsJa } from './conditions.text'
import type { CounterexampleGuide } from './counterexample'
import { counterexampleEn, counterexampleJa } from './counterexample.text'
import type { InputOutputGuide } from './inputOutput'
import { inputOutputEn, inputOutputJa } from './inputOutput.text'
import type { LoopCountGuide } from './loopCount'
import { loopCountEn, loopCountJa } from './loopCount.text'
import type { LoopNotifyGuide } from './loopNotify'
import { loopNotifyEn, loopNotifyJa } from './loopNotify.text'
import type { LoopScopeGuide } from './loopScope'
import { loopScopeEn, loopScopeJa } from './loopScope.text'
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
  | LoopCountGuide
  | LoopScopeGuide
  | LoopNotifyGuide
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
  loopCountJa,
  loopCountEn,
  loopScopeJa,
  loopScopeEn,
  loopNotifyJa,
  loopNotifyEn,
  counterexampleJa,
  counterexampleEn,
]

export function findExperiment(locale: Locale, slug: ExperimentSlug): ExperimentGuide | undefined {
  return experiments.find((guide) => guide.locale === locale && guide.slug === slug)
}
