import type { ReactNode } from 'react'
import { ChevronDown, FlaskConical } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { defaultFarmId, farmIds, farms, formatRecordedAt, relationshipTypes } from '../demoData'
import type { FarmId, RelationshipType } from '../demoData'

export function PageHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="page-heading">
      <h1>{title}</h1>
      <p>{children}</p>
    </header>
  )
}

export function DemoLabel({ children = 'Synthetic records' }: { children?: ReactNode }) {
  return (
    <span className="demo-label">
      <FlaskConical aria-hidden="true" size={14} />
      {children}
    </span>
  )
}

export function useFarmQuery() {
  const [params, setParams] = useSearchParams()
  const requestedFarm = params.get('farm')
  const farmId = farmIds.find((candidate) => candidate === requestedFarm) ?? defaultFarmId

  function selectFarm(nextFarm: FarmId) {
    const next = new URLSearchParams(params)
    next.set('farm', nextFarm)
    setParams(next, { preventScrollReset: true })
  }

  return { farmId, selectFarm }
}

export function farmPath(path: string, farmId: FarmId) {
  return `${path}?farm=${farmId}`
}

export function FarmPicker({
  farmId,
  onChange,
}: {
  farmId: FarmId
  onChange: (farmId: FarmId) => void
}) {
  return (
    <label className="farm-picker">
      <span>Demo farm</span>
      <span className="select-wrap">
        <select
          value={farmId}
          onChange={(event) => {
            const nextFarm = farmIds.find((id) => id === event.target.value)
            if (nextFarm) onChange(nextFarm)
          }}
        >
          {farmIds.map((id) => (
            <option key={id} value={id}>{farms[id].name} · {farms[id].code}</option>
          ))}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </span>
    </label>
  )
}

export function RelationshipMark({ type }: { type: RelationshipType }) {
  const { color, dash } = relationshipTypes[type]

  return (
    <svg className="relationship-mark" viewBox="0 0 26 10" width="26" height="10" aria-hidden="true">
      <path d="M 1 5 H 25" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={dash} />
    </svg>
  )
}

export function RecordedAt({ value }: { value: string }) {
  return <time dateTime={value}>{formatRecordedAt(value)} Dhaka</time>
}
