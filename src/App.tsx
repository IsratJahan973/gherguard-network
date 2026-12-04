import { useEffect, useRef, useState } from 'react'
import { Bell, ClipboardCheck, Droplets, FileBadge, FilePlus2, FlaskConical, Menu, Network, ScanLine, X } from 'lucide-react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router'
import { PageHeading } from './components/ui'
import { ExposureGraph } from './pages/ExposureGraph'
import { FarmPassports } from './pages/FarmPassports'
import { PondMonitoring } from './pages/PondMonitoring'
import { HealthScreening } from './pages/Screening'
import { ExpertVerification } from './pages/ExpertVerification'
import { Report } from './pages/Report'
import { IncidentWorkflow } from './components/IncidentWorkflow'
import { IncidentProvider, useIncidentRoute } from './incidentState'
import { MonitoringAlerts } from './pages/MonitoringAlerts'

const navigation = [
  { to: '/', label: 'Exposure graph', icon: Network },
  { to: '/report', label: 'Report observation', icon: FilePlus2 },
  { to: '/passports', label: 'Farm passports', icon: FileBadge },
  { to: '/ponds', label: 'Pond monitoring', icon: Droplets },
  { to: '/screening', label: 'Health screening', icon: ScanLine },
  { to: '/alerts', label: 'Monitoring alerts', icon: Bell },
  { to: '/verification', label: 'Expert verification', icon: ClipboardCheck },
]

function AppShell() {
  const { incident, path } = useIncidentRoute()
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      window.scrollTo({ top: 0 })
      main.current?.focus({ preventScroll: true })
    }

    const page = navigation.find((item) => item.to === pathname)
    document.title = page ? `${page.label} · GherGuard Network` : 'GherGuard Network'
  }, [pathname])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <aside className="sidebar">
        <div className="sidebar-heading">
          <Link to={path('/')} className="brand" onClick={() => setMenuOpen(false)}>
            <img src="/mark.svg" alt="" width="42" height="42" />
            <span>GherGuard <span className="brand-secondary">Network</span></span>
          </Link>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X aria-hidden="true" size={21} /> : <Menu aria-hidden="true" size={21} />}
          </button>
        </div>

        <nav className={menuOpen ? 'primary-nav is-open' : 'primary-nav'} id="main-navigation" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={path(to)} end onClick={() => setMenuOpen(false)}>
              <Icon size={19} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p>UnderLine</p>
          <span>Aethermind 2026 · Round 1</span>
        </div>
      </aside>

      <div className="workspace">
        <div className="topbar">
          <span className="topbar-context">
            <span className="topbar-topic">Shrimp biosecurity <span className="topbar-divider" aria-hidden="true">/</span> </span>
            Bangladesh
          </span>
          <span className="demo-indicator"><FlaskConical size={16} aria-hidden="true" /> Round 1 demo</span>
        </div>

        <main className="main-content" id="main-content" tabIndex={-1} ref={main}>
          <IncidentWorkflow />
          <Routes>
            <Route path="/" element={<ExposureGraph />} />
            <Route path="/report" element={<Report key={incident?.id ?? 'new'} />} />
            <Route path="/passports" element={<FarmPassports />} />
            <Route path="/ponds" element={<PondMonitoring />} />
            <Route path="/screening" element={<HealthScreening />} />
            <Route path="/alerts" element={<MonitoringAlerts />} />
            <Route path="/verification" element={<ExpertVerification />} />
            <Route path="*" element={
              <>
                <PageHeading title="Page not found">Use the navigation to return to the demonstration.</PageHeading>
                <Link className="button button-primary" to="/">Open exposure graph</Link>
              </>
            } />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export function App() {
  return <IncidentProvider><AppShell /></IncidentProvider>
}
