export const farms = {
  'canal-bend': { name: 'Canal Bend', code: 'GG-01', x: 49, y: 47 },
  'north-gate': { name: 'North Gate', code: 'GG-02', x: 19, y: 25 },
  'tidal-reach': { name: 'Tidal Reach', code: 'GG-03', x: 79, y: 23 },
  'south-bank': { name: 'South Bank', code: 'GG-04', x: 22, y: 76 },
  embankment: { name: 'Embankment', code: 'GG-05', x: 76, y: 74 },
} as const

export type FarmId = keyof typeof farms

export const farmIds = Object.keys(farms) as FarmId[]
export const defaultFarmId: FarmId = 'canal-bend'

export const relationshipTypes = {
  waterway: { label: 'Waterway', color: '#12778c', dash: undefined },
  'post-larvae': { label: 'Post-larvae batch', color: '#a45314', dash: '2 6' },
  equipment: { label: 'Shared equipment', color: '#7351a7', dash: '8 6' },
  operational: { label: 'Operational record', color: '#526c79', dash: '9 5 2 5' },
} as const

export type RelationshipType = keyof typeof relationshipTypes

export const relationshipTypeIds = Object.keys(relationshipTypes) as RelationshipType[]

type Relationship = {
  id: string
  type: RelationshipType
  farms: readonly [FarmId, FarmId]
  evidence: string
  recordedAt: string
}

export const relationships: readonly Relationship[] = [
  {
    id: 'W-01',
    type: 'waterway',
    farms: ['canal-bend', 'north-gate'],
    evidence: 'Both intake records list the same demonstration canal segment.',
    recordedAt: '2026-12-02T07:15:00Z',
  },
  {
    id: 'W-02',
    type: 'waterway',
    farms: ['canal-bend', 'tidal-reach'],
    evidence: 'Both outlet records refer to the same demonstration canal segment.',
    recordedAt: '2026-12-02T08:10:00Z',
  },
  {
    id: 'PL-01',
    type: 'post-larvae',
    farms: ['canal-bend', 'south-bank'],
    evidence: 'Both stocking records reference the demonstration post-larvae batch PL-018.',
    recordedAt: '2026-12-01T06:30:00Z',
  },
  {
    id: 'EQ-01',
    type: 'equipment',
    farms: ['canal-bend', 'embankment'],
    evidence: 'An equipment log records the same demonstration sampling kit at both farms.',
    recordedAt: '2026-12-03T05:20:00Z',
  },
  {
    id: 'OP-01',
    type: 'operational',
    farms: ['north-gate', 'south-bank'],
    evidence: 'The same demonstration maintenance visit appears in both farm records.',
    recordedAt: '2026-12-03T04:00:00Z',
  },
  {
    id: 'PL-02',
    type: 'post-larvae',
    farms: ['tidal-reach', 'embankment'],
    evidence: 'Both stocking records reference the demonstration post-larvae batch PL-024.',
    recordedAt: '2026-12-02T06:30:00Z',
  },
]

export function relationshipsFor(farmId: FarmId) {
  return relationships.filter((relationship) => relationship.farms.includes(farmId))
}

export function otherFarm(relationship: Relationship, farmId: FarmId) {
  const [first, second] = relationship.farms
  return first === farmId ? second : first
}

type PondReading = {
  farmId: FarmId
  recordedAt: string
  temperature: number
  salinity: number
  dissolvedOxygen: number
}

export const readings = [
  { farmId: 'canal-bend', recordedAt: '2026-12-03T03:00:00Z', temperature: 28.4, salinity: 14.2, dissolvedOxygen: 4.8 },
  { farmId: 'north-gate', recordedAt: '2026-12-03T03:20:00Z', temperature: 28.2, salinity: 13.8, dissolvedOxygen: 5.1 },
  { farmId: 'tidal-reach', recordedAt: '2026-12-03T03:40:00Z', temperature: 28.6, salinity: 15.1, dissolvedOxygen: 5.3 },
  { farmId: 'south-bank', recordedAt: '2026-12-03T04:00:00Z', temperature: 28.1, salinity: 13.4, dissolvedOxygen: 5.2 },
  { farmId: 'embankment', recordedAt: '2026-12-03T04:20:00Z', temperature: 28.9, salinity: 15.4, dissolvedOxygen: 5.0 },
  { farmId: 'canal-bend', recordedAt: '2026-12-02T03:00:00Z', temperature: 28.1, salinity: 14.1, dissolvedOxygen: 5.6 },
  { farmId: 'north-gate', recordedAt: '2026-12-02T03:20:00Z', temperature: 28.3, salinity: 13.9, dissolvedOxygen: 5.3 },
  { farmId: 'tidal-reach', recordedAt: '2026-12-02T03:40:00Z', temperature: 28.5, salinity: 15.0, dissolvedOxygen: 5.4 },
  { farmId: 'south-bank', recordedAt: '2026-12-02T04:00:00Z', temperature: 28.3, salinity: 13.4, dissolvedOxygen: 5.3 },
  { farmId: 'embankment', recordedAt: '2026-12-02T04:20:00Z', temperature: 28.6, salinity: 15.3, dissolvedOxygen: 5.2 },
] as const satisfies readonly PondReading[]

export const screenings = [
  {
    id: 'SCR-01',
    farmId: 'canal-bend',
    name: 'Observation for expert review',
    observation: 'The demonstration sample describes a visible change in appearance.',
    result: 'Expert review suggested',
    summary: 'The preset output calls for expert review of the recorded observation.',
    recordedAt: '2026-12-03T05:00:00Z',
  },
  {
    id: 'SCR-02',
    farmId: 'tidal-reach',
    name: 'Routine observation',
    observation: 'The demonstration sample describes a routine visual check.',
    result: 'Routine monitoring recorded',
    summary: 'The preset output records the sample as a routine observation.',
    recordedAt: '2026-12-03T05:10:00Z',
  },
] as const

export type ScreeningId = (typeof screenings)[number]['id']

export const verification = {
  id: 'REV-01',
  screeningId: 'SCR-01',
} as const

export const alerts = [
  {
    id: 'ALT-01',
    kind: 'relationship',
    farmId: 'canal-bend',
    title: 'Shared waterway record',
    summary: 'A synthetic intake record connects Canal Bend and North Gate through the same canal segment.',
    evidence: 'W-01',
    recordedAt: '2026-12-03T06:00:00Z',
  },
  {
    id: 'ALT-02',
    kind: 'pond',
    farmId: 'canal-bend',
    title: 'Dissolved oxygen changed',
    summary: 'The latest demonstration reading for Canal Bend is lower than the previous reading.',
    evidence: readings[0].recordedAt,
    recordedAt: '2026-12-03T06:15:00Z',
  },
] as const

const dateTime = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Dhaka',
})

export function formatRecordedAt(value: string) {
  return dateTime.format(new Date(value))
}
