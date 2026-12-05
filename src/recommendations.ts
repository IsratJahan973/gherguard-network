import type { RelationshipType } from './demoData'

export const connectionInvestigation = {
  waterway: 'Compare intake and outlet logs to confirm which water route was shared, when it was used, and which safeguards were recorded.',
  'post-larvae': 'Compare batch IDs and stocking dates in both farm records to verify that the farms received the same batch of young shrimp.',
  equipment: 'Check who used the shared equipment, the order of use, and whether cleaning was recorded between farms.',
  operational: 'Check the activity dates and the order of farm visits in the records. Ask the farms to confirm any missing details.',
} as const satisfies Record<RelationshipType, string>

export function describeReadingChange(latest: number, previous?: number) {
  if (previous === undefined) return 'Only one reading is available for comparison.'
  if (latest === previous) return 'The two readings match.'
  return latest > previous ? 'Higher than the previous reading.' : 'Lower than the previous reading.'
}
