// Round 1 fixtures. All farms, events, scores, samples, and outcomes are fictional.
export const farms = {
  'canal-bend': { name: 'Canal Bend', code: 'GG-01' },
  'north-gate': { name: 'North Gate', code: 'GG-02' },
  'tidal-reach': { name: 'Tidal Reach', code: 'GG-03' },
  'south-bank': { name: 'South Bank', code: 'GG-04' },
  embankment: { name: 'Embankment', code: 'GG-05' },
} as const

export type FarmId = keyof typeof farms

export const farmIds = Object.keys(farms) as FarmId[]
export const defaultFarmId: FarmId = 'canal-bend'

type Pond = { id: string; farmId: FarmId; name: string }

export const ponds = [
  { id: 'PND-01', farmId: 'canal-bend', name: 'Canal Pond 1' },
  { id: 'PND-02', farmId: 'north-gate', name: 'Gate Pond 1' },
  { id: 'PND-03', farmId: 'tidal-reach', name: 'Tidal Pond 1' },
  { id: 'PND-04', farmId: 'south-bank', name: 'Bank Pond 1' },
  { id: 'PND-05', farmId: 'embankment', name: 'Embankment Pond 1' },
  { id: 'PND-06', farmId: 'canal-bend', name: 'Canal Pond 2' },
] as const satisfies readonly Pond[]

export type PondId = (typeof ponds)[number]['id']

export const relationshipTypes = {
  waterway: { label: 'Waterway', description: 'A recorded water source or route links the farms.', color: '#276d9a', dash: undefined },
  'post-larvae': { label: 'Shared shrimp batch', description: 'The farms recorded the same batch of young shrimp (post-larvae).', color: '#9b4f13', dash: '2 6' },
  equipment: { label: 'Shared equipment', description: 'The farms recorded the same tools or equipment.', color: '#7351a7', dash: '8 6' },
  operational: { label: 'Farm activity records', description: 'A farm activity, such as a maintenance visit, appears in both records.', color: '#526c79', dash: '9 5 2 5' },
} as const

export type RelationshipType = keyof typeof relationshipTypes
export const relationshipTypeIds = Object.keys(relationshipTypes) as RelationshipType[]

export const evidenceRecords = {
  'EV-01': {
    title: 'Shared intake log',
    description: 'Canal Bend and North Gate list the same synthetic intake segment. The log records a shared source.',
    recordedAt: '2026-12-02T07:15:00Z',
  },
  'EV-02': {
    title: 'Intake and outlet log',
    description: 'The synthetic route log explicitly records Canal Bend as the outlet farm and Tidal Reach as the receiving intake.',
    recordedAt: '2026-12-02T08:10:00Z',
  },
  'EV-03': {
    title: 'Stocking record PL-018',
    description: 'Canal Bend and South Bank both list the same synthetic post-larvae batch.',
    recordedAt: '2026-12-01T06:30:00Z',
  },
  'EV-04': {
    title: 'Sampling equipment log',
    description: 'Canal Bend and Embankment both list the same synthetic sampling kit. The entries omit the sequence of use.',
    recordedAt: '2026-12-03T05:20:00Z',
  },
  'EV-05': {
    title: 'Maintenance visit record',
    description: 'North Gate and South Bank both list the same synthetic maintenance visit. The site order is unspecified.',
    recordedAt: '2026-12-03T04:00:00Z',
  },
  'EV-06': {
    title: 'Stocking record PL-024',
    description: 'Tidal Reach and Embankment both list the same synthetic post-larvae batch.',
    recordedAt: '2026-12-02T06:30:00Z',
  },
} as const

export type EvidenceId = keyof typeof evidenceRecords

type Direction =
  | { kind: 'directed'; sourceFarmId: FarmId; targetFarmId: FarmId }
  | { kind: 'shared' | 'unknown' }

export type Relationship = {
  id: string
  type: RelationshipType
  farms: readonly [FarmId, FarmId]
  direction: Direction
  eventAt: string
  evidenceId: EvidenceId
  confidence: 'High' | 'Moderate' | 'Limited'
  confidenceReason: string
  barrier: string
  weight: number
  recentPriority: 'High review' | 'Monitor'
}

export const relationships: readonly Relationship[] = [
  {
    id: 'W-01', type: 'waterway', farms: ['canal-bend', 'north-gate'], direction: { kind: 'shared' },
    eventAt: '2026-12-02T06:45:00Z', evidenceId: 'EV-01', confidence: 'High',
    confidenceReason: 'Both synthetic intake entries name the same segment.',
    barrier: 'Intake screen recorded. Condition unverified.', weight: 3, recentPriority: 'High review',
  },
  {
    id: 'W-02', type: 'waterway', farms: ['canal-bend', 'tidal-reach'],
    direction: { kind: 'directed', sourceFarmId: 'canal-bend', targetFarmId: 'tidal-reach' },
    eventAt: '2026-12-02T07:35:00Z', evidenceId: 'EV-02', confidence: 'High',
    confidenceReason: 'The synthetic route log names both the outlet and receiving intake.',
    barrier: 'Settling basin recorded. Condition unverified.', weight: 3, recentPriority: 'High review',
  },
  {
    id: 'PL-01', type: 'post-larvae', farms: ['canal-bend', 'south-bank'], direction: { kind: 'shared' },
    eventAt: '2026-12-01T06:00:00Z', evidenceId: 'EV-03', confidence: 'High',
    confidenceReason: 'Both stocking entries cite the same batch ID.',
    barrier: 'Barrier status unknown.', weight: 2, recentPriority: 'Monitor',
  },
  {
    id: 'EQ-01', type: 'equipment', farms: ['canal-bend', 'embankment'], direction: { kind: 'unknown' },
    eventAt: '2026-12-03T04:50:00Z', evidenceId: 'EV-04', confidence: 'Moderate',
    confidenceReason: 'The kit ID matches. The log has no order-of-use entry.',
    barrier: 'Cleaning status unrecorded.', weight: 2, recentPriority: 'Monitor',
  },
  {
    id: 'OP-01', type: 'operational', farms: ['north-gate', 'south-bank'], direction: { kind: 'unknown' },
    eventAt: '2026-12-03T03:30:00Z', evidenceId: 'EV-05', confidence: 'Limited',
    confidenceReason: 'The maintenance entries reference a visit without the site order.',
    barrier: 'Barrier status unknown.', weight: 1, recentPriority: 'Monitor',
  },
  {
    id: 'PL-02', type: 'post-larvae', farms: ['tidal-reach', 'embankment'], direction: { kind: 'shared' },
    eventAt: '2026-12-02T06:05:00Z', evidenceId: 'EV-06', confidence: 'High',
    confidenceReason: 'Both stocking entries cite the same batch ID.',
    barrier: 'Batch intake check recorded.', weight: 2, recentPriority: 'Monitor',
  },
]

export function relationshipsFor(farmId: FarmId) {
  return relationships.filter((relationship) => relationship.farms.includes(farmId))
}

export function otherFarm(relationship: Relationship, farmId: FarmId) {
  const [first, second] = relationship.farms
  return first === farmId ? second : first
}

export function relationshipDirection(relationship: Relationship) {
  const { direction } = relationship
  if (direction.kind === 'directed') {
    return `${farms[direction.sourceFarmId].name} to ${farms[direction.targetFarmId].name}`
  }
  return direction.kind === 'shared' ? 'Shared relationship' : 'Direction unknown'
}

export type PondReading = {
  id: string
  pondId: string
  recordedAt: string
  temperature: number
  salinity: number
  dissolvedOxygen: number
}

export const readings: readonly PondReading[] = [
  { id: 'RD-01', pondId: 'PND-01', recordedAt: '2026-12-03T03:00:00Z', temperature: 28.4, salinity: 14.2, dissolvedOxygen: 4.8 },
  { id: 'RD-02', pondId: 'PND-02', recordedAt: '2026-12-03T03:20:00Z', temperature: 28.2, salinity: 13.8, dissolvedOxygen: 5.1 },
  { id: 'RD-03', pondId: 'PND-03', recordedAt: '2026-12-03T03:40:00Z', temperature: 28.6, salinity: 15.1, dissolvedOxygen: 5.3 },
  { id: 'RD-04', pondId: 'PND-04', recordedAt: '2026-12-03T04:00:00Z', temperature: 28.1, salinity: 13.4, dissolvedOxygen: 5.2 },
  { id: 'RD-05', pondId: 'PND-05', recordedAt: '2026-12-03T04:20:00Z', temperature: 28.9, salinity: 15.4, dissolvedOxygen: 5.0 },
  { id: 'RD-06', pondId: 'PND-01', recordedAt: '2026-12-02T03:00:00Z', temperature: 28.1, salinity: 14.1, dissolvedOxygen: 5.6 },
  { id: 'RD-07', pondId: 'PND-02', recordedAt: '2026-12-02T03:20:00Z', temperature: 28.3, salinity: 13.9, dissolvedOxygen: 5.3 },
  { id: 'RD-08', pondId: 'PND-03', recordedAt: '2026-12-02T03:40:00Z', temperature: 28.5, salinity: 15.0, dissolvedOxygen: 5.4 },
  { id: 'RD-09', pondId: 'PND-04', recordedAt: '2026-12-02T04:00:00Z', temperature: 28.3, salinity: 13.4, dissolvedOxygen: 5.3 },
  { id: 'RD-10', pondId: 'PND-05', recordedAt: '2026-12-02T04:20:00Z', temperature: 28.6, salinity: 15.3, dissolvedOxygen: 5.2 },
  { id: 'RD-11', pondId: 'PND-06', recordedAt: '2026-12-03T03:10:00Z', temperature: 28.5, salinity: 14.4, dissolvedOxygen: 5.4 },
  { id: 'RD-12', pondId: 'PND-06', recordedAt: '2026-12-02T03:10:00Z', temperature: 28.5, salinity: 14.3, dissolvedOxygen: 5.4 },
]

export const readingsFor = (pondId: string, observedAt?: string) => readings
  .filter((reading) => reading.pondId === pondId && (!observedAt || Date.parse(reading.recordedAt) <= Date.parse(observedAt)))
  .sort((first, second) => second.recordedAt.localeCompare(first.recordedAt))

type ScreeningClass = 'Healthy' | 'Black Gill' | 'WSSV' | 'BG+WSSV'
type AcceptedScreening = {
  name: string
  result: ScreeningClass
  confidence: 'High' | 'Moderate' | 'Low'
  referralReason?: string
}
type RejectedScreening = { name: string; rejectionReason: string }
type Screening = AcceptedScreening | RejectedScreening

export const screenings = {
  'SCR-01': {
    name: 'Unclear photo — expert review suggested', result: 'WSSV', confidence: 'Low',
    referralReason: 'This scenario simulates a photo that is hard to interpret. An expert should review the observation alongside the pond records.',
  },
  'SCR-02': { name: 'Healthy sample', result: 'Healthy', confidence: 'High' },
  'SCR-03': { name: 'Black Gill sample', result: 'Black Gill', confidence: 'Moderate' },
  'SCR-04': { name: 'WSSV sample', result: 'WSSV', confidence: 'High' },
  'SCR-05': { name: 'BG+WSSV sample', result: 'BG+WSSV', confidence: 'Moderate' },
  'SCR-06': {
    name: 'Photo too unclear to assess',
    rejectionReason: 'This scenario simulates a blurred photo with too little detail to assess.',
  },
} as const satisfies Record<string, Screening>

export type ScreeningId = keyof typeof screenings
export const screeningIds = Object.keys(screenings) as ScreeningId[]

export function getScreening(sampleId: ScreeningId): Screening {
  return screenings[sampleId]
}

export const screeningDisclaimer = 'Simulated visual screening. Laboratory diagnosis requires separate testing.'
export const screeningScenarioNote = 'The selected demo scenario determines the screening result. Local photos are for preview only.'
export const priorityDisclaimer = 'Review priority suggests which farms to follow up with first. Infection status and likelihood are unknown.'

export type IncidentDetails = {
  pondId: PondId
  sampleId: ScreeningId
  observedAt: string
  description: string
  photoName?: string
}

export type Incident = IncidentDetails & { id: string }

export const demoIncidents: readonly Incident[] = [
  {
    id: 'INC-01', pondId: 'PND-01', sampleId: 'SCR-01', observedAt: '2026-12-03T05:00:00Z',
    description: 'A farmer recorded an unexpected change in appearance during a routine pond check.',
  },
  {
    id: 'INC-02', pondId: 'PND-03', sampleId: 'SCR-02', observedAt: '2026-12-03T05:10:00Z',
    description: 'A farmer submitted a routine visual observation for the demonstration pond.',
  },
  {
    id: 'INC-03', pondId: 'PND-04', sampleId: 'SCR-03', observedAt: '2026-12-03T05:30:00Z',
    description: 'A farmer requested a review of a change documented during a routine check.',
  },
]

export const defaultIncident = demoIncidents[0]!

export function incidentPond(incident: Incident) {
  return ponds.find((pond) => pond.id === incident.pondId)!
}

export type AssessmentAge = 'recent' | 'older'

export const assessmentPresets = {
  recent: { label: 'Recent relationship', delayDays: 0, relevance: 'More relevant in this demo' },
  older: { label: 'Older relationship', delayDays: 7, relevance: 'Less relevant in this demo' },
} as const

const demoAssessmentStart = Date.parse('2026-12-03T06:00:00Z')
const millisecondsPerHour = 60 * 60 * 1000

export function assessRelationship(incident: Incident, relationship: Relationship, age: AssessmentAge) {
  const { delayDays, relevance } = assessmentPresets[age]
  const baseTime = Math.max(demoAssessmentStart, Date.parse(incident.observedAt))
  const assessmentTime = baseTime + delayDays * 24 * millisecondsPerHour
  // The presets illustrate review relevance. They contain no calibrated decay model.
  const priority = age === 'older' ? 'Routine review' : relationship.recentPriority

  return {
    assessmentAt: new Date(assessmentTime).toISOString(),
    elapsedHours: Math.floor((assessmentTime - Date.parse(relationship.eventAt)) / millisecondsPerHour),
    relevance,
    priority,
    action: priority === 'High review'
      ? 'Review the linked farm’s intake records and recent pond observations.'
      : 'Check the linked farm’s recent records at its next monitoring review.',
  }
}

export function canReviewRelationship(incident: Incident, relationship: Relationship) {
  const { farmId } = incidentPond(incident)
  return 'result' in getScreening(incident.sampleId) && relationship.farms.includes(farmId)
    && (relationship.direction.kind !== 'directed' || relationship.direction.sourceFarmId === farmId)
}

export type ReviewStatus = 'pending' | 'reviewed' | 'follow-up'

export const reviewStatusLabels = {
  pending: 'Pending',
  reviewed: 'Reviewed',
  'follow-up': 'Follow-up required',
} as const satisfies Record<ReviewStatus, string>

export const reviewNextSteps = {
  pending: 'Awaiting a simulated expert review.',
  reviewed: 'Continue scheduled monitoring.',
  'follow-up': 'Request a fresh observation and check the supporting records.',
} as const satisfies Record<ReviewStatus, string>

export const reviewChecklist = {
  observation: 'Read what the farmer observed',
  screening: 'Checked what the sample screening shows',
  water: 'Compared available pond readings',
  records: 'Checked the farm connection and supporting record',
} as const

export type ReviewCheck = keyof typeof reviewChecklist
export type ReviewDecision = { status: ReviewStatus; note: string; checked?: readonly ReviewCheck[] }
export type ReviewHistoryEntry = ReviewDecision & { recordedAt: string }

export const seededDecisions: Readonly<Record<string, ReviewDecision>> = {
  'REV-02': { status: 'reviewed', note: 'Simulated reviewer checked the linked records and recorded the routine observation.' },
  'REV-03': { status: 'follow-up', note: 'Simulated reviewer requested a more recent pond observation.' },
}

export function incidentResponse(incident: Incident) {
  const { farmId } = incidentPond(incident)
  const relationship = relationshipsFor(farmId).find((link) => canReviewRelationship(incident, link))
  if (!relationship) return undefined

  const id = incident.id.slice('INC-'.length)
  return {
    incident,
    relationship,
    targetFarmId: otherFarm(relationship, farmId),
    alertId: `ALT-${id}`,
    reviewId: `REV-${id}`,
  }
}

const dateTime = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Dhaka',
})

const dhakaOffset = 6 * millisecondsPerHour

export function formatRecordedAt(value: string) {
  return dateTime.format(new Date(value))
}

export function dhakaInputValue(value: string) {
  return new Date(Date.parse(value) + dhakaOffset).toISOString().slice(0, 16)
}

export function parseDhakaInput(value: string) {
  const timestamp = new Date(`${value}+06:00`)
  return Number.isFinite(timestamp.getTime()) ? timestamp.toISOString() : undefined
}
