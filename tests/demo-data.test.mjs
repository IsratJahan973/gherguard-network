import assert from 'node:assert/strict'
import test from 'node:test'
import {
  assessRelationship, canReviewRelationship, defaultIncident, demoIncidents, dhakaInputValue,
  evidenceRecords, farms, getScreening, incidentPond, incidentResponse, parseDhakaInput, ponds,
  readings, readingsFor, relationshipDirection, relationships, relationshipsFor, screeningIds,
  seededDecisions,
} from '../src/demoData.ts'

function assertUniqueIds(records) {
  assert.equal(new Set(records.map((record) => record.id)).size, records.length)
}

test('all intended fixture records share unique, valid IDs', () => {
  for (const records of [ponds, readings, relationships, demoIncidents]) assertUniqueIds(records)

  for (const pond of ponds) assert.ok(Object.hasOwn(farms, pond.farmId))
  for (const reading of readings) assert.ok(ponds.some(({ id }) => id === reading.pondId))
  for (const incident of demoIncidents) {
    assert.ok(incidentPond(incident))
    assert.ok(screeningIds.includes(incident.sampleId))
  }
  for (const link of relationships) {
    const record = evidenceRecords[link.evidenceId]
    assert.ok(record)
    assert.ok(Date.parse(record.recordedAt) >= Date.parse(link.eventAt))
    assert.notEqual(link.farms[0], link.farms[1])
    for (const farmId of link.farms) {
      assert.ok(Object.hasOwn(farms, farmId))
      assert.ok(relationshipsFor(farmId).includes(link))
    }
  }
})

test('direction follows the record, including shared and unknown direction', () => {
  const shared = relationships.find(({ id }) => id === 'W-01')
  const directed = relationships.find(({ id }) => id === 'W-02')
  const unknown = relationships.find(({ id }) => id === 'EQ-01')
  assert.equal(relationshipDirection(shared), 'Shared relationship')
  assert.equal(relationshipDirection(directed), 'Canal Bend to Tidal Reach')
  assert.equal(relationshipDirection(unknown), 'Direction unknown')
  assert.match(evidenceRecords[directed.evidenceId].description, /outlet farm and Tidal Reach as the receiving intake/)
  assert.ok(canReviewRelationship(defaultIncident, directed))
  assert.ok(!canReviewRelationship(demoIncidents[1], directed))
  assert.ok(shared.barrier.includes('Intake screen'))
})

test('recent and older scenarios use the same record and visibly different fixture relevance', () => {
  const { relationship } = incidentResponse(defaultIncident)
  const recent = assessRelationship(defaultIncident, relationship, 'recent')
  const older = assessRelationship(defaultIncident, relationship, 'older')
  assert.equal(recent.priority, 'High review')
  assert.equal(older.priority, 'Routine review')
  assert.notEqual(recent.relevance, older.relevance)
  assert.equal(older.elapsedHours - recent.elapsedHours, 7 * 24)
  assert.ok(Date.parse(older.assessmentAt) > Date.parse(recent.assessmentAt))
})

test('screening supports four classes, independent rejection, and low-confidence referral', () => {
  const scenarios = screeningIds.map(getScreening)
  const accepted = scenarios.filter((sample) => 'result' in sample)
  assert.deepEqual([...new Set(accepted.map(({ result }) => result))].sort(),
    ['BG+WSSV', 'Black Gill', 'Healthy', 'WSSV'])
  const lowConfidence = accepted.find(({ confidence }) => confidence === 'Low')
  assert.ok(lowConfidence.referralReason)
  const rejected = getScreening('SCR-06')
  assert.ok(rejected.rejectionReason)
  assert.ok(!('result' in rejected))
  assert.equal(incidentResponse({ ...defaultIncident, sampleId: 'SCR-06' }), undefined)
})

test('incident, target, alert, case, and passport evidence remain linked', () => {
  const response = incidentResponse(defaultIncident)
  assert.equal(response.incident.id, 'INC-01')
  assert.equal(response.alertId, 'ALT-01')
  assert.equal(response.reviewId, 'REV-01')
  assert.equal(response.targetFarmId, 'north-gate')
  assert.ok(relationshipsFor(response.targetFarmId).some((link) => link.evidenceId === response.relationship.evidenceId))

  const cases = demoIncidents.map(incidentResponse)
  assert.equal(new Set(cases.map((item) => item.reviewId)).size, cases.length)
  assert.deepEqual(cases.map(({ reviewId }) => seededDecisions[reviewId]?.status ?? 'pending'),
    ['pending', 'reviewed', 'follow-up'])
})

test('context uses only readings available at the observation time', () => {
  const [current, earlier] = readingsFor('PND-01', defaultIncident.observedAt)
  assert.equal(current.id, 'RD-01')
  assert.equal(earlier.id, 'RD-06')
  assert.ok(current.dissolvedOxygen < earlier.dissolvedOxygen)
  assert.equal(readingsFor('PND-01', '2026-12-03T03:00:00.000Z')[0].id, current.id)
  assert.deepEqual(readingsFor('PND-01', '2026-12-01T03:00:00Z'), [])
})

test('Dhaka date fields round-trip through UTC without relying on the browser timezone', () => {
  assert.equal(dhakaInputValue(defaultIncident.observedAt), '2026-12-03T11:00')
  assert.equal(parseDhakaInput('2026-12-03T11:00'), '2026-12-03T05:00:00.000Z')
  assert.equal(parseDhakaInput('invalid'), undefined)
})
