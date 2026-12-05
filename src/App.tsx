import { useEffect, useRef, useState } from 'react'
import {
  Bell, ChevronRight, ClipboardCheck, Droplets, FileBadge, FilePlus2, MapPin, Menu, Network, ScanLine, Waves, X,
} from 'lucide-react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router'
import { DemoLabel, PageHeading } from './components/ui'
import { IncidentWorkflow } from './components/IncidentWorkflow'
import { GuidedDemo } from './components/GuidedDemo'
import { incidentResponse } from './demoData'
import { IncidentProvider, useIncidentRoute, useIncidents } from './incidentState'
import { ExposureGraph } from './pages/ExposureGraph'
import { FarmPassports } from './pages/FarmPassports'
import { PondMonitoring } from './pages/PondMonitoring'
import { HealthScreening } from './pages/Screening'
import { ExpertVerification } from './pages/ExpertVerification'
import { Report } from './pages/Report'
import { MonitoringAlerts } from './pages/MonitoringAlerts'

const navigation = [
  {
    name: 'Farm workspace',
    links: [
      { to: '/', label: 'Farm Connections', icon: Network },
      { to: '/report', label: 'Report a Pond Concern', icon: FilePlus2 },
      { to: '/screening', label: 'AI Shrimp Health Check', icon: ScanLine },
      { to: '/ponds', label: 'Pond Water Check', icon: Droplets },
      { to: '/passports', label: 'Farm Records', icon: FileBadge },
    ],
  },
  {
    name: 'Expert workspace',
    links: [
      { to: '/alerts', label: 'Alerts', icon: Bell },
      { to: '/verification', label: 'Expert Review', icon: ClipboardCheck },
    ],
  },
]

function AppShell() {
  const { incident, guided, path, reviewKey } = useIncidentRoute()
  const { incidents, decisionFor } = useIncidents()
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const activeLink = navigation.flatMap(({ links }) => links).find(({ to }) => to === pathname)
  const pending = (guided && incident ? [incident] : incidents).filter((item) => {
    const response = incidentResponse(item)
    return response && decisionFor(reviewKey(response.reviewId)).status === 'pending'
  }).length

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      window.scrollTo({ top: 0 })
      main.current?.focus({ preventScroll: true })
    }
    document.title = activeLink ? `${activeLink.label} · GherGuard Network` : 'GherGuard Network'
  }, [activeLink, pathname])

  function closeMenu() {
    if (!menuOpen) return
    setMenuOpen(false)
    menuButton.current?.focus()
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <aside className="sidebar" onKeyDown={(event) => {
        if (event.key === 'Escape') closeMenu()
      }}>
        <div className="sidebar-heading">
          <Link to={path('/')} className="brand" onClick={closeMenu}>
            <img src="/mark.svg" alt="" width="43" height="43" />
            <span>GherGuard <span className="brand-secondary">Network</span></span>
          </Link>
          <button
            className="menu-toggle"
            type="button"
            ref={menuButton}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X aria-hidden="true" size={21} /> : <Menu aria-hidden="true" size={21} />}
          </button>
        </div>

        <nav className={menuOpen ? 'primary-nav is-open' : 'primary-nav'} id="main-navigation" aria-label="Main navigation">
          {navigation.map(({ name, links }) => (
            <div className="nav-group" key={name}>
              <p>{name}</p>
              <ul>
                {links.map(({ to, label, icon: Icon }) => (
                  <li key={to}>
                    <NavLink to={path(to)} end onClick={closeMenu}>
                      <Icon size={19} aria-hidden="true" />
                      <span>{label}</span>
                      {to === '/verification' && pending > 0 && (
                        <>
                          <span className="nav-count" aria-hidden="true">{pending}</span>
                          <span className="sr-only">{pending} pending</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Waves size={21} aria-hidden="true" />
          <strong>Team UnderLine</strong>
          <span>Aethermind 2026 · Round 1</span>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="topbar-context">
            <span className="pilot-crumb"><MapPin size={15} aria-hidden="true" />Bangladesh pilot</span>
            {activeLink && <><ChevronRight size={14} aria-hidden="true" /><strong>{activeLink.label}</strong></>}
          </div>
          <DemoLabel />
        </header>

        <main className="main-content" data-page={pathname.slice(1) || 'network'} id="main-content" tabIndex={-1} ref={main}>
          {guided ? <GuidedDemo /> : <IncidentWorkflow />}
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
                <PageHeading title="Page not found" />
                <Link className="button button-primary" to="/">Open Farm Connections</Link>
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
