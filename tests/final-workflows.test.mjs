import assert from 'node:assert/strict'
import test from 'node:test'
import { relationshipTypeIds } from '../src/demoData.ts'
import { photoSizeLimit, photoValidationError } from '../src/photoValidation.ts'
import { connectionInvestigation, describeReadingChange } from '../src/recommendations.ts'

test('photo validation accepts supported raster files and the exact size limit', () => {
  for (const [name, type] of [['pond.jpg', 'image/jpeg'], ['pond.png', 'image/png'], ['pond.webp', 'image/webp'], ['pond.JPG', '']]) {
    assert.equal(photoValidationError({ name, type, size: photoSizeLimit }), undefined)
  }
})

test('photo validation rejects empty, oversized, and unsupported files', () => {
  assert.match(photoValidationError({ name: 'pond.png', type: 'image/png', size: 0 }), /empty/)
  assert.match(photoValidationError({ name: 'pond.png', type: 'image/png', size: photoSizeLimit + 1 }), /larger than 10 MB/)
  assert.match(photoValidationError({ name: 'photo.svg', type: 'image/svg+xml', size: 20 }), /supported format/)
  assert.match(photoValidationError({ name: 'photo.png', type: 'text/plain', size: 20 }), /supported format/)
})

test('water reading interpretation reflects direction and handles a missing comparison', () => {
  assert.match(describeReadingChange(4.8, 5.6), /Lower/)
  assert.match(describeReadingChange(14.2, 14.1), /Higher/)
  assert.match(describeReadingChange(28.5, 28.5), /match/)
  assert.match(describeReadingChange(28.5), /Only one reading/)
})

test('each relationship type has a distinct record-checking recommendation', () => {
  assert.deepEqual(Object.keys(connectionInvestigation), relationshipTypeIds)
  assert.equal(new Set(Object.values(connectionInvestigation)).size, relationshipTypeIds.length)
  assert.match(connectionInvestigation.waterway, /intake and outlet logs/)
  assert.match(connectionInvestigation['post-larvae'], /batch IDs/)
  assert.match(connectionInvestigation.equipment, /cleaning was recorded/)
  assert.match(connectionInvestigation.operational, /order of farm visits/)
})
