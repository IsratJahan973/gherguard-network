import { ArrowDownRight, ArrowRight, ArrowUpRight, Droplets, Thermometer, Waves } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { Recommendations } from '../components/Recommendations'
import { DemoLabel, Disclosure, EmptyState, FarmPicker, PageHeading, RecordedAt, useFarmQuery } from '../components/ui'
import { evidenceRecords, farms, incidentPond, incidentResponse, ponds, readingsFor, relationshipsFor } from '../demoData'
import type { PondReading } from '../demoData'
import { useIncidentRoute } from '../incidentState'
import { describeReadingChange } from '../recommendations'

const metrics = [
  { key: 'temperature', label: 'Temperature', unit: '°C', help: 'How warm the water is.', icon: Thermometer },
  { key: 'salinity', label: 'Salinity', unit: 'ppt', help: 'Salt in the water, in parts per thousand.', icon: Waves },
  { key: 'dissolvedOxygen', label: 'Dissolved oxygen', unit: 'mg/L', help: 'Oxygen available in the water.', icon: Droplets },
] as const

const formatChange = new Intl.NumberFormat('en-GB', {
  signDisplay: 'exceptZero',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

function ReadingTrend({ readings, metric }: { readings: readonly PondReading[]; metric: (typeof metrics)[number]['key'] }) {
  const values = readings.map((reading) => reading[metric])
  const min = Math.min(...values)
  const range = Math.max(...values) - min
  const times = readings.map(({ recordedAt }) => Date.parse(recordedAt))
  const first = times[0]!
  const duration = times.at(-1)! - first
  const points = values.map((value, index) => ({
    x: 5 + 140 * (duration ? (times[index]! - first) / duration : index / (values.length - 1)),
    y: range ? 37 - 30 * (value - min) / range : 22,
  }))

  return (
    <svg className="reading-trend" viewBox="0 0 150 44" aria-hidden="true">
      <path d="M5 22H145" className="reading-trend-guide" />
      <polyline points={points.map(({ x, y }) => `${x},${y}`).join(' ')} />
      {points.map(({ x, y }, index) => <circle key={readings[index]!.id} cx={x} cy={y} r="3.5" />)}
    </svg>
  )
}

export function PondMonitoring() {
  const { incident, path } = useIncidentRoute()
  const { farmId, selectFarm } = useFarmQuery()
  const [params, setParams] = useSearchParams()
  const farmPonds = ponds.filter((pond) => pond.farmId === farmId)
  const pond = incident
    ? incidentPond(incident)
    : farmPonds.find(({ id }) => id === params.get('pond')) ?? farmPonds[0]!
  const history = readingsFor(pond.id, incident?.observedAt)
  const [latest, previous] = history
  const chronological = [...history].reverse()
  const records = relationshipsFor(pond.farmId).filter((link) =>
    !incident || Date.parse(evidenceRecords[link.evidenceId].recordedAt) <= Date.parse(incident.observedAt)
  )
  const response = incident && incidentResponse(incident)

  return (
    <>
      <PageHeading title="Pond Water Check" art="water" actions={response && (
        <Link className="button button-primary" to={path('/', { farm: response.targetFarmId, edge: response.relationship.id })}>
          Explore Farm Connections
        </Link>
      )}>
        {incident ? 'Compare the pond readings available when the farmer observed the concern.' : 'Compare recent pond water measurements and decide what to check again.'}
      </PageHeading>

      <section className="surface record-panel pond-dashboard" aria-labelledby="pond-selection">
        <div className="panel-heading pond-overview">
          <div className="identity">
            <span className="icon-tile"><Waves size={24} aria-hidden="true" /></span>
            <div>
              <h2 id="pond-selection">{pond.name}</h2>
              <p className="muted small">{farms[pond.farmId].name}{latest && <> · Latest reading <RecordedAt value={latest.recordedAt} /></>}</p>
            </div>
          </div>
          <DemoLabel>Synthetic readings</DemoLabel>
        </div>
        {!incident && (
          <div className="form-row pond-selectors">
            <FarmPicker farmId={farmId} onChange={selectFarm} />
            <label className="field">
              <span>Pond</span>
              <select value={pond.id} onChange={(event) => {
                const next = new URLSearchParams(params)
                next.set('pond', event.target.value)
                setParams(next)
              }}>
                {farmPonds.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
          </div>
        )}
        {latest ? (
          <>
            {previous && <p className="muted small reading-reference">Changes compare with the reading from <RecordedAt value={previous.recordedAt} />. Each chart uses its own scale.</p>}
            <div className="reading-metrics" role="group" aria-label={`Latest demo readings for ${pond.name}`}>
              {metrics.map(({ key, label, unit, help, icon: Icon }) => {
                const delta = previous ? latest[key] - previous[key] : undefined
                const Direction = delta === undefined || delta === 0 ? ArrowRight : delta > 0 ? ArrowUpRight : ArrowDownRight

                return (
                  <div key={key} className="measurement" data-metric={key}>
                    <div>
                      <span className="measurement-label"><span className="icon-tile"><Icon size={19} aria-hidden="true" /></span>{label}</span>
                      <p className="measurement-help">{help}</p>
                    </div>
                    <div className="measurement-values">
                      <p><strong>{latest[key].toFixed(1)}</strong> <span>{unit}</span></p>
                      {delta !== undefined && <p className="measurement-change"><Direction size={14} aria-hidden="true" />{formatChange.format(delta)} {unit} change</p>}
                      {previous && <p className="measurement-previous">Previous reading · {previous[key].toFixed(1)} {unit}</p>}
                      <p className="measurement-interpretation">{describeReadingChange(latest[key], previous?.[key])}</p>
                    </div>
                    {previous && <ReadingTrend readings={chronological} metric={key} />}
                  </div>
                )
              })}
            </div>
          </>
        ) : <EmptyState title="No readings at this time"><p>Choose a later observation to compare the available demo readings.</p></EmptyState>}

        <Recommendations>
          <p>{latest
            ? previous
              ? 'Use the changes above to decide which readings to repeat. Check when and how each sample was taken, and compare another reading taken in similar conditions.'
              : 'Take another reading in similar conditions before drawing conclusions about change.'
            : 'Record a new pond reading and note when and where it was taken. There are no saved demo measurements at this time.'}</p>
          <p>No expert-approved limits are configured. These readings need context to assess pond health. If unusual shrimp behaviour or deaths continue, record the observation and ask an aquatic animal health specialist to review it.</p>
          <Link className="text-link" to={path('/report', { pond: pond.id })}>{incident ? 'Open the incident report' : 'Record a pond concern'}</Link>
        </Recommendations>
      </section>

      {history.length > 0 && (
        <section className="surface record-panel reading-history" aria-labelledby="reading-heading">
          <div className="panel-heading">
            <h2 id="reading-heading">Reading history</h2>
            <Link className="text-link" to={path('/passports', { farm: pond.farmId })}>Farm Records</Link>
          </div>
          <table className="readings-table">
            <caption className="sr-only">Demo reading history for {pond.name}, newest first</caption>
            <thead>
              <tr>
                <th scope="col">Reading time</th>
                {metrics.map(({ key, label, unit }) => <th scope="col" key={key}>{label}<span>{unit}</span></th>)}
              </tr>
            </thead>
            <tbody>
              {history.map((reading, index) => (
                <tr key={reading.id}>
                  <th scope="row"><RecordedAt value={reading.recordedAt} /><small>{index === 0 ? 'Latest · ' : ''}{reading.id}</small></th>
                  {metrics.map(({ key }) => <td key={key}>{reading[key].toFixed(1)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {incident && (
        <section className="surface record-panel" aria-labelledby="pond-context">
          <h2 id="pond-context">Pond context</h2>
          <div className="disclosure-list">
            <Disclosure label="Dissolved oxygen comparison">
              {latest && previous ? (
                <>
                  <p>{latest.id} shows {latest.dissolvedOxygen.toFixed(1)} mg/L at <RecordedAt value={latest.recordedAt} />.</p>
                  <p>{previous.id} shows {previous.dissolvedOxygen.toFixed(1)} mg/L at <RecordedAt value={previous.recordedAt} />.</p>
                  <p className="fine-print">
                    {latest.dissolvedOxygen === previous.dissolvedOxygen
                      ? 'The two synthetic readings match.'
                      : `The latest synthetic reading changed by ${formatChange.format(latest.dissolvedOxygen - previous.dissolvedOxygen)} mg/L.`}
                  </p>
                </>
              ) : <p>Two readings are needed for this demo comparison.</p>}
            </Disclosure>
            <Disclosure label="Farm activity and biosecurity records">
              {records.length ? (
                <ul className="context-records">
                  {records.map((link) => (
                    <li key={link.id}>
                      <EvidenceRecord id={link.evidenceId} />
                      <p className="small"><strong>Recorded safeguard</strong> · {link.barrier}</p>
                    </li>
                  ))}
                </ul>
              ) : <p>No demo farm activity records were available when the concern was observed.</p>}
              <Link className="text-link" to={path('/passports', { farm: pond.farmId })}>Open Farm Records</Link>
            </Disclosure>
          </div>
        </section>
      )}
    </>
  )
}
