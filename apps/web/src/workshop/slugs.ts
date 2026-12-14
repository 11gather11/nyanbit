// Also the activity ids: saved progress is keyed by these, so they never change. Nothing is
// imported here, so the activity list can read these without loading the lessons.
export const workshopSlugs = [
  'data-types',
  'loops',
  'functions',
  'arrays',
  'objects',
  'debugging',
] as const
export type WorkshopSlug = (typeof workshopSlugs)[number]
