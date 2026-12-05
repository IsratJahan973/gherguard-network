import type { ReactNode } from 'react'
import { ChevronDown, FlaskConical, Inbox } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { defaultFarmId, farmIds, farms, formatRecordedAt, ponds, relationshipTypes } from '../demoData'
import type { FarmId, PondId, RelationshipType, ReviewStatus } from '../demoData'

const headingArt = {
  pond: '/pond-atlas.svg',
  shrimp: '/shrimp-study.svg',
  water: '/water-study.svg',
} as const

export function PageHeading({ title, eyebrow, children, actions, art }: {
  title: string
  eyebrow?: string
  children?: ReactNode
  actions?: ReactNode
  art?: keyof typeof headingArt
}) {
  return (
    <header className="page-heading" data-art={art}>
      {art && <img className="heading-art" src={headingArt[art]} alt="" />}
      <div className="page-heading-copy">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {actions && <div className="page-heading-actions">{actions}</div>}
    </header>
  )
}

export function DemoLabel({ children = 'Demo data' }: { children?: ReactNode }) {
  return (
    <span className="demo-label">
      <FlaskConical aria-hidden="true" size={15} />
      {children}
    </span>
  )
}

export function StatusPill({ tone = 'neutral', children }: {
  tone?: ReviewStatus | 'urgent' | 'neutral'
  children: ReactNode
}) {
  return <span className={`status-pill ${tone}`}>{children}</span>
}

export function Disclosure({ label, children, initiallyOpen, className = '' }: {
  label: ReactNode
  children: ReactNode
  initiallyOpen?: boolean
  className?: string
}) {
  return (
    <details className={`disclosure ${className}`} open={initiallyOpen || undefined}>
      <summary><span>{label}</span><ChevronDown size={17} aria-hidden="true" /></summary>
      <div className="disclosure-content">{children}</div>
    </details>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty-state">
      <span className="icon-tile"><Inbox size={25} aria-hidden="true" /></span>
      <h2>{title}</h2>
      {children}
    </div>
  )
}

export function useFarmQuery(fallback: FarmId = defaultFarmId) {
  const [params, setParams] = useSearchParams()
  const requestedFarm = params.get('farm')
  const farmId = farmIds.find((candidate) => candidate === requestedFarm) ?? fallback

  function selectFarm(nextFarm: FarmId) {
    const next = new URLSearchParams(params)
    next.set('farm', nextFarm)
    setParams(next, { preventScrollReset: true })
  }

  return { farmId, selectFarm }
}

export function FarmPicker({ farmId, onChange, required }: {
  farmId: FarmId
  onChange: (farmId: FarmId) => void
  required?: boolean
}) {
  return (
    <label className="field farm-picker">
      <span>Farm</span>
      <select
        value={farmId}
        required={required}
        onChange={(event) => {
          const nextFarm = farmIds.find((id) => id === event.target.value)
          if (nextFarm) onChange(nextFarm)
        }}
      >
        {farmIds.map((id) => <option key={id} value={id}>{farms[id].name}</option>)}
      </select>
    </label>
  )
}

export function FarmPondPicker({ pondId, onChange, required }: {
  pondId: PondId
  onChange: (pondId: PondId) => void
  required?: boolean
}) {
  const farmId = ponds.find(({ id }) => id === pondId)!.farmId

  return (
    <div className="form-row">
      <FarmPicker farmId={farmId} required={required} onChange={(nextFarm) => onChange(ponds.find(({ farmId }) => farmId === nextFarm)!.id)} />
      <label className="field">
        <span>Pond</span>
        <select value={pondId} required={required} onChange={(event) => {
          const pond = ponds.find(({ id }) => id === event.target.value)
          if (pond) onChange(pond.id)
        }}>
          {ponds.filter((pond) => pond.farmId === farmId).map((pond) => <option key={pond.id} value={pond.id}>{pond.name}</option>)}
        </select>
      </label>
    </div>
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

const recordDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Asia/Dhaka' })

export function RecordedAt({ value, dateOnly }: { value: string; dateOnly?: boolean }) {
  return (
    <time dateTime={value}>
      {dateOnly ? recordDate.format(new Date(value)) : `${formatRecordedAt(value)} Dhaka`}
    </time>
  )
}
