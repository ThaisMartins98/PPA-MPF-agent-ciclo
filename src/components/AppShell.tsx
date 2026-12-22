import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { FilterBar } from './FilterBar'
import { FloraTabs } from './dsgb/FloraTabs'
import { AiInsightChat } from './AiInsightChat'
import { ModuleHelp } from './ModuleHelp'
import { useJourneyMode } from '../context/JourneyModeContext'
import iconMenu from '../assets/gport/icon-menu.svg'
import brandSymbol from '../assets/gport/brand-symbol.svg'
import iconBell from '../assets/gport/icon-bell.svg'
import iconPerson from '../assets/gport/icon-person.svg'
import iconChevronDown from '../assets/gport/icon-chevron-down.svg'
import iconHouse from '../assets/gport/icon-house.svg'
import iconChevronRight from '../assets/gport/icon-chevron-right.svg'
import { GportSideNav } from './GportSideNav'
import {
  GPORT_MODULE,
  decisionDepthNav,
  flowGuide,
  pathShowsDecisionDepth,
  pathShowsPortfolioFilters,
} from '../navigation/moduleNav'
export function AppShell() {
  const [aiOpen, setAiOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const { mode, setMode } = useJourneyMode()

  useEffect(() => {
    if (pathname.startsWith('/mpf')) setMode('mpf')
    else if (
      pathname === '/' ||
      pathname.startsWith('/diagnostico') ||
      pathname.startsWith('/target') ||
      pathname.startsWith('/revisao') ||
      pathname.startsWith('/validacao') ||
      pathname.startsWith('/briefing') ||
      pathname.startsWith('/riscos') ||
      pathname.startsWith('/simulacao') ||
      pathname.startsWith('/confirmadas') ||
      pathname.startsWith('/governanca') ||
      pathname.startsWith('/fila-sku') ||
      pathname.startsWith('/sku')
    ) {
      setMode('ppa')
    }
  }, [pathname, setMode])

  const guide = flowGuide(mode, pathname)
  const showFilters = pathShowsPortfolioFilters(pathname)
  const showDecisionDepth = pathShowsDecisionDepth(pathname)

  return (
    <div className="flow">
      <header className="flow-chrome">
        <div className="flow-top">
          <div className="flow-brand">
            <button
              type="button"
              className="flow-icon-btn"
              aria-expanded={menuOpen}
              aria-controls="gport-side-title"
              onClick={() => setMenuOpen(true)}
            >
              <img src={iconMenu} alt="" width={24} height={24} />
              <span className="sr-only">Abrir menu</span>
            </button>
            <Link to="/" className="flow-logo">
              <img src={brandSymbol} alt="" width={32} height={32} />
              <strong>GPORT</strong>
              <span className="flow-scope-pill">MVP</span>
            </Link>
          </div>

          <div className="flow-utils">
            <button type="button" className="flow-icon-btn" aria-label="Ajuda" onClick={() => setHelpOpen(true)}>
              <img src={iconBell} alt="" width={32} height={32} />
            </button>
            <span className="flow-user" title="Perfil simulado">
              <img src={iconPerson} alt="" width={24} height={24} />
              <span className="flow-user-name">Karina Silva</span>
              <img src={iconChevronDown} alt="" width={24} height={24} />
            </span>
          </div>
        </div>
        <nav className="flow-breadcrumb" aria-label="Trilha">
          <Link to="/" aria-label="Início">
            <img src={iconHouse} alt="" width={16} height={16} />
          </Link>
          <img src={iconChevronRight} alt="" width={16} height={16} />
          <Link to="/">Início</Link>
          <img src={iconChevronRight} alt="" width={16} height={16} />
          <Link to="/">{GPORT_MODULE.product}</Link>
          <img src={iconChevronRight} alt="" width={16} height={16} />
          <span className="is-current">{guide.title}</span>
        </nav>
        {showDecisionDepth ? (
          <div className="flow-nav">
            <FloraTabs
              className="flow-subtabs"
              variant="pills"
              label="Profundidade da Decisão"
              items={decisionDepthNav.map((item) => ({
                id: item.to,
                to: item.to,
                end: item.end,
                label: item.label,
                hint: item.hint,
              }))}
            />
          </div>
        ) : null}
      </header>

      <GportSideNav open={menuOpen} mode={mode} onClose={() => setMenuOpen(false)} />

      {pathname === '/' || pathname.startsWith('/diagnostico') ? (
        <section className="flow-guide" aria-labelledby="flow-title">
          <div>
            <h1 id="flow-title">{guide.question}</h1>
          </div>
        </section>
      ) : null}

      <main className={`flow-main ${guide.isJourney ? 'is-journey' : ''}`} id="main-content">
        {showFilters ? (
          <FilterBar showSearch={!(pathname === '/' || pathname.startsWith('/diagnostico'))} />
        ) : null}
        <Outlet />
      </main>

      <AiInsightChat open={aiOpen} onOpenChange={setAiOpen} />
      <ModuleHelp
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        mode={mode}
        stepTitle={guide.title}
        question={guide.question}
        task={guide.task}
      />
    </div>
  )
}
