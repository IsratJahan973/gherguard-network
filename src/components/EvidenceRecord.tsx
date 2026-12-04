import { evidenceRecords } from '../demoData'
import type { EvidenceId } from '../demoData'
import { RecordedAt } from './ui'

export function EvidenceRecord({ id }: { id: EvidenceId }) {
  const record = evidenceRecords[id]

  return (
    <div className="source-record">
      <strong>{id} · {record.title}</strong>
      <p>{record.description}</p>
      <small>Synthetic record · <RecordedAt value={record.recordedAt} /></small>
    </div>
  )
}
