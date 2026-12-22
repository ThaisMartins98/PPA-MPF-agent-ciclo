import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import brandSymbol from '../assets/gport/brand-symbol.svg'
import iconChevronDown from '../assets/gport/icon-chevron-down.svg'
import iconClose from '../assets/gport/icon-close.svg'
import iconDoc from '../assets/gport/icon-doc.svg'
import iconHealth from '../assets/gport/icon-health.svg'
import iconHome from '../assets/gport/icon-home.svg'
import iconPin from '../assets/gport/icon-pin.svg'
import iconSortimento from '../assets/gport/icon-sortimento.svg'
import type { JourneyMode } from '../context/JourneyModeContext'

const GPORT_REVISAO =
  'https://gport.grupoboticario.com.br/gestao-de-sortimento/revisao?tab=history'

type Props = {
  open: boolean
  mode: JourneyMode
  onClose: () => void
}

export function GportSideNav({ open, mode, onClose }: Props) {
  const [sortimentoOpen, setSortimentoOpen] = useState(false)
  const [saudeOpen, setSaudeOpen] = useState(true)
  const [desativacoesOpen, setDesativacoesOpen] = useState(true)

  useEffect(() => {
    if (open) {
      setSaudeOpen(true)
      setDesativacoesOpen(true)
    }
  }, [open, mode])

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="gport-side-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <aside className="gport-side" role="dialog" aria-modal="true" aria-labelledby="gport-side-title">
        <header className="gport-side-head">
          <button type="button" className="gport-side-close" onClick={onClose} aria-label="Fechar menu">
            <img src={iconClose} alt="" width={24} height={24} />
          </button>
          <Link to="/" className="gport-side-logo" onClick={onClose} id="gport-side-title">
            <img src={brandSymbol} alt="" width={32} height={32} />
            <strong>GPORT</strong>
          </Link>
        </header>

        <nav className="gport-side-body" aria-label="Módulos GPORT">
          <Link to="/" className="gport-side-item" onClick={onClose}>
            <img src={iconHome} alt="" width={24} height={24} />
            <span>Home</span>
          </Link>

          <span className="gport-side-item is-muted">
            <img src={iconDoc} alt="" width={24} height={24} />
            <span>Segmentação PDV</span>
          </span>

          <div className="gport-side-group">
            <button
              type="button"
              className="gport-side-item"
              aria-expanded={sortimentoOpen}
              onClick={() => setSortimentoOpen((value) => !value)}
            >
              <img src={iconSortimento} alt="" width={24} height={24} />
              <span>Sortimento</span>
              <img
                src={iconChevronDown}
                alt=""
                width={16}
                height={16}
                className={`gport-side-chevron${sortimentoOpen ? ' is-open' : ''}`}
              />
            </button>
            {sortimentoOpen ? (
              <div className="gport-side-sub">
                <a href={GPORT_REVISAO} target="_blank" rel="noreferrer" onClick={onClose}>
                  Revisão · Histórico
                </a>
              </div>
            ) : null}
          </div>

          <div className="gport-side-group">
            <button
              type="button"
              className="gport-side-item"
              aria-expanded={saudeOpen}
              onClick={() => setSaudeOpen((value) => !value)}
            >
              <img src={iconHealth} alt="" width={24} height={24} />
              <span>Portfólio futuro</span>
              <img
                src={iconChevronDown}
                alt=""
                width={16}
                height={16}
                className={`gport-side-chevron${saudeOpen ? ' is-open' : ''}`}
              />
            </button>
            {saudeOpen ? (
              <div className="gport-side-sub">
                <NavLink to="/" end onClick={onClose}>
                  Diagnóstico ativo
                </NavLink>
                <NavLink to="/mpf/projecao" onClick={onClose}>
                  Projeção futura
                </NavLink>
                <NavLink to="/revisao" onClick={onClose}>
                  Revisão
                </NavLink>
                <NavLink to="/validacao" onClick={onClose}>
                  Validação
                </NavLink>
              </div>
            ) : null}
          </div>

          <div className="gport-side-group">
            <button
              type="button"
              className="gport-side-item"
              aria-expanded={desativacoesOpen}
              onClick={() => setDesativacoesOpen((value) => !value)}
            >
              <img src={iconDoc} alt="" width={24} height={24} />
              <span>Desativações</span>
              <img
                src={iconChevronDown}
                alt=""
                width={16}
                height={16}
                className={`gport-side-chevron${desativacoesOpen ? ' is-open' : ''}`}
              />
            </button>
            {desativacoesOpen ? (
              <div className="gport-side-sub">
                <NavLink to="/briefing" onClick={onClose}>
                  Briefing
                </NavLink>
              </div>
            ) : null}
          </div>

          <NavLink to="/admin" className="gport-side-item" onClick={onClose}>
            <img src={iconPin} alt="" width={24} height={24} />
            <span>Painel administrativo</span>
          </NavLink>
        </nav>
      </aside>
    </div>
  )
}
