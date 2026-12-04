import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { demoIncidents, incidentResponse, ponds, screeningIds, seededDecisions } from './demoData'
import type { AssessmentAge, Incident, IncidentDetails, ReviewDecision } from './demoData'

type Session = {
  reports: Incident[]
  decisions: Record<string, ReviewDecision>
}

const sessionKey = 'gherguard-round1-incident-session'

function isIncident(value: unknown): value is Incident {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<Incident>
  return typeof item.id === 'string' && /^INC-(?:\d+|D\d+)$/.test(item.id)
    && ponds.some(({ id }) => id === item.pondId) && screeningIds.some((id) => id === item.sampleId)
    && typeof item.description === 'string'
    && typeof item.observedAt === 'string' && Number.isFinite(Date.parse(item.observedAt))
    && (item.photoName === undefined || typeof item.photoName === 'string')
}

function isDecision(value: unknown): value is ReviewDecision {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<ReviewDecision>
  return typeof item.note === 'string'
    && (item.status === 'pending' || item.status === 'reviewed' || item.status === 'follow-up')
}

function loadSession(): Session {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(sessionKey) ?? 'null')
    if (saved && Array.isArray(saved.reports) && saved.decisions && typeof saved.decisions === 'object') {
      const decisions: Session['decisions'] = {}
      for (const [id, decision] of Object.entries(saved.decisions)) {
        if (/^REV-(?:\d+|D\d+)$/.test(id) && isDecision(decision)) decisions[id] = decision
      }
      return { reports: saved.reports.filter(isIncident), decisions }
    }
  } catch {
    // The demonstration also works in tabs where session storage is unavailable.
  }
  return { reports: [], decisions: {} }
}

type IncidentState = {
  incidents: Incident[]
  saveReport: (details: IncidentDetails, current?: Incident) => string
  decisionFor: (reviewId: string) => ReviewDecision
  saveDecision: (reviewId: string, decision: ReviewDecision) => void
}

const IncidentContext = createContext<IncidentState | null>(null)
const pendingDecision: ReviewDecision = { status: 'pending', note: '' }

export function IncidentProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(loadSession)
  const incidents = [
    ...demoIncidents.map((seed) => session.reports.find(({ id }) => id === seed.id) ?? seed),
    ...session.reports.filter((report) => !demoIncidents.some(({ id }) => id === report.id)),
  ]

  useEffect(() => {
    try {
      window.sessionStorage.setItem(sessionKey, JSON.stringify(session))
    } catch {
      // Keep current in-memory state even when the browser blocks storage.
    }
  }, [session])

  function saveReport(details: IncidentDetails, current?: Incident) {
    const nextId = session.reports.filter(({ id }) => id.startsWith('INC-D')).length + 1
    const id = current?.id ?? `INC-D${String(nextId).padStart(2, '0')}`
    const updated = { ...details, id }

    setSession((previous) => {
      const previousReview = current && incidentResponse(current)
      const reviewId = previousReview?.reviewId ?? incidentResponse(updated)?.reviewId
      return {
        reports: [...previous.reports.filter((report) => report.id !== id), updated],
        decisions: current && reviewId
          ? { ...previous.decisions, [reviewId]: pendingDecision }
          : previous.decisions,
      }
    })
    return id
  }

  function decisionFor(reviewId: string) {
    return session.decisions[reviewId] ?? seededDecisions[reviewId] ?? pendingDecision
  }

  function saveDecision(reviewId: string, decision: ReviewDecision) {
    setSession((previous) => ({
      ...previous,
      decisions: { ...previous.decisions, [reviewId]: decision },
    }))
  }

  return (
    <IncidentContext.Provider value={{ incidents, saveReport, decisionFor, saveDecision }}>
      {children}
    </IncidentContext.Provider>
  )
}

export function useIncidents() {
  const context = useContext(IncidentContext)
  if (!context) throw new Error('IncidentProvider is required for incident views.')
  return context
}

export function incidentPath(path: string, options: Record<string, string | undefined> = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(options)) {
    if (value) params.set(key, value)
  }
  return params.size ? `${path}?${params}` : path
}

export function useIncidentRoute() {
  const [params] = useSearchParams()
  const { incidents } = useIncidents()
  const requestedId = params.get('incident')
  const incident = incidents.find(({ id }) => id === requestedId)
  const age: AssessmentAge = params.get('age') === 'older' ? 'older' : 'recent'

  function path(route: string, options?: Record<string, string | undefined>) {
    return incidentPath(route, {
      incident: incident?.id,
      age: age === 'older' ? age : undefined,
      ...options,
    })
  }

  return { incident, age, path, missingIncident: Boolean(requestedId && !incident) }
}
