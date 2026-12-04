import { Droplets, Thermometer, Waves } from 'lucide-react'
import { Link } from 'react-router'
import { DemoLabel, FarmPicker, farmPath, PageHeading, RecordedAt, useFarmQuery } from '../components/ui'
import { farms, readings } from '../demoData'

const metrics = [
  { key: 'temperature', label: 'Temperature', unit: '°C', icon: Thermometer, tone: 'amber' },
  { key: 'salinity', label: 'Salinity', unit: 'ppt', icon: Waves, tone: 'blue' },
  { key: 'dissolvedOxygen', label: 'Dissolved oxygen', unit: 'mg/L', icon: Droplets, tone: 'teal' },
] as const

export function PondMonitoring() {
  const { farmId, selectFarm } = useFarmQuery()
  const farm = farms[farmId]
  const history = readings
    .filter((reading) => reading.farmId === farmId)
    .sort((first, second) => second.recordedAt.localeCompare(first.recordedAt))
  const [latest] = history

  return (
    <>
      <PageHeading title="Pond monitoring">
        Compare synthetic water readings for the farms in the exposure graph.
      </PageHeading>

      <div className="page-toolbar">
        <FarmPicker farmId={farmId} onChange={selectFarm} />
        <DemoLabel>Synthetic pond readings</DemoLabel>
      </div>

      {latest && (
        <section className="metric-grid reading-metrics" aria-label={`Latest demonstration readings for ${farm.name}`}>
          {metrics.map(({ key, label, unit, icon: Icon, tone }) => (
            <div className="metric" key={key}>
              <span className={`metric-icon ${tone}`}><Icon size={21} aria-hidden="true" /></span>
              <span className="metric-copy">
                <strong>{latest[key].toFixed(1)} <span className="metric-unit">{unit}</span></strong>
                <span>{label}</span>
              </span>
            </div>
          ))}
        </section>
      )}

      <section className="surface record-panel" aria-labelledby="reading-heading">
        <div className="record-list-heading">
          <h2 id="reading-heading">{farm.name} reading history</h2>
          <Link to={farmPath('/passports', farmId)}>Farm passport</Link>
        </div>
        <div className="table-scroll" tabIndex={0} role="region" aria-labelledby="reading-heading">
          <table>
            <thead>
              <tr>
                <th scope="col">Recorded time</th>
                {metrics.map(({ key, label, unit }) => <th scope="col" key={key}>{label} ({unit})</th>)}
              </tr>
            </thead>
            <tbody>
              {history.map((reading) => (
                <tr key={reading.recordedAt}>
                  <th scope="row"><RecordedAt value={reading.recordedAt} /></th>
                  {metrics.map(({ key }) => <td key={key}>{reading[key].toFixed(1)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
