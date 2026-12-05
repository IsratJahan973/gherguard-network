import { Droplets, Thermometer, Waves } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { DemoLabel, Disclosure, EmptyState, FarmPicker, PageHeading, RecordedAt, useFarmQuery } from '../components/ui'
import { evidenceRecords, farms, incidentPond, incidentResponse, ponds, readingsFor, relationshipsFor } from '../demoData'
import { useIncidentRoute } from '../incidentState'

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
  const records = relationshipsFor(pond.farmId).filter((link) =>
    !incident || Date.parse(evidenceRecords[link.evidenceId].recordedAt) <= Date.parse(incident.observedAt)
  )
  const response = incident && incidentResponse(incident)

  return (
    <>
      <PageHeading title="Pond Water Check" actions={response && (
        <Link className="button button-primary" to={path('/', { farm: response.targetFarmId, edge: response.relationship.id })}>
          Explore Connected Farms
        </Link>
      )}>
        {incident ? 'Water readings available at the time of the observation.' : 'See the latest pond readings and how they changed since the previous check.'}
      </PageHeading>

      <section className="surface record-panel" aria-labelledby="pond-selection">
        <div className="panel-heading">
          <div>
            <h2 id="pond-selection">{pond.name}</h2>
            <p className="muted small">{farms[pond.farmId].name}{latest && <> · Latest reading <RecordedAt value={latest.recordedAt} /></>}</p>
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
            {previous && <p className="muted small reading-reference">Changes compare with the reading from <RecordedAt value={previous.recordedAt} />.</p>}
            <div className="reading-metrics" role="group" aria-label={`Latest demo readings for ${pond.name}`}>
              {metrics.map(({ key, label, unit, help, icon: Icon }) => (
                <div key={key} className="measurement" data-metric={key}>
                  <div>
                    <span className="measurement-label"><Icon size={19} aria-hidden="true" />{label}</span>
                    <p className="measurement-help">{help}</p>
                  </div>
                  <div className="measurement-values">
                    <p><strong>{latest[key].toFixed(1)}</strong> <span>{unit}</span></p>
                    {previous && <p className="measurement-change">{formatChange.format(latest[key] - previous[key])} {unit} change</p>}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : <EmptyState title="No readings at this time"><p>Choose a later observation to compare the available demo readings.</p></EmptyState>}
      </section>

      {history.length > 0 && (
        <section className="surface record-panel" aria-labelledby="reading-heading">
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
