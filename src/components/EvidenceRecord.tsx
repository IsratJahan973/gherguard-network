import { evidenceRecords } from '../demoData'
import type { EvidenceId } from '../demoData'
import { RecordedAt } from './ui'

export function EvidenceRecord({ id, showDescription = true }: { id: EvidenceId; showDescription?: boolean }) {
  const record = evidenceRecords[id]

  return (
    <div className="source-record">
      <strong>{id} · {record.title}</strong>
      {showDescription && <p>{record.description}</p>}
      <small>Demo evidence recorded <RecordedAt value={record.recordedAt} /></small>
    </div>
  )
}
