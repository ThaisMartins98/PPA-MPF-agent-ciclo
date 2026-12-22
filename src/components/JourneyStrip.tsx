import { Link, useLocation } from 'react-router-dom'
import { ppaJourney, type PpaStepId } from '../data/ppaJourney'
import { mpfJourney, type MpfStepId } from '../data/mpfJourney'

type Props = {
  journey?: 'ppa' | 'mpf'
  activeId?: PpaStepId | MpfStepId
}

export function JourneyStrip({ journey = 'ppa', activeId }: Props) {
  const { pathname } = useLocation()

  if (journey === 'mpf') {
    const resolved: MpfStepId | undefined =
      (activeId as MpfStepId | undefined) ??
      (pathname.startsWith('/mpf/projecao')
        ? 'projecao'
        : pathname.startsWith('/mpf/consenso')
          ? 'consenso'
          : pathname.startsWith('/mpf/contexto')
            ? 'contexto'
            : undefined)

    return (
      <nav className="journey-strip mpf-journey" aria-label="Jornada MPF — tomada de decisão">
        <div className="journey-strip-head">
          <p className="journey-strip-label muted tiny">
            MPF · fluxo simplificado · foco C→D (Comitê 02/12)
          </p>
          <p className="journey-strip-tag">Modelagem de Portfólio Futuro</p>
        </div>
        <ol className="journey-strip-steps">
          {mpfJourney.map((step) => {
            const active = resolved === step.id
            const secondary = step.priority === 'secondary'
            return (
              <li
                key={step.id}
                className={`${active ? 'is-active' : ''} ${secondary ? 'is-secondary' : ''}`.trim()}
              >
                <Link to={step.to} className="journey-step-link">
                  <span className="journey-step-num">
                    {secondary ? 'A/B' : step.step}
                  </span>
                  <span className="journey-step-body">
                    <strong>
                      {step.title}
                      {secondary ? ' · futuro' : ''}
                    </strong>
                    <em>{step.question}</em>
                  </span>
                </Link>
              </li>
            )
          })}
        </ol>
      </nav>
    )
  }

  const resolved: PpaStepId | undefined =
    (activeId as PpaStepId | undefined) ??
    (pathname.startsWith('/governanca')
      ? 'governanca'
      : pathname.startsWith('/riscos') ||
          pathname.startsWith('/fila-sku') ||
          pathname.startsWith('/sku')
        ? 'decisao'
        : pathname === '/' || pathname.startsWith('/diagnostico')
          ? 'diagnostico'
          : undefined)

  return (
    <nav className="journey-strip ppa-journey" aria-label="Jornada PPA — tomada de decisão">
      <div className="journey-strip-head">
        <p className="journey-strip-label muted tiny">
          PPA · 3 etapas · riscos + explicabilidade unificados
        </p>
        <p className="journey-strip-tag">Performance do Portfólio Ativo</p>
      </div>
      <ol className="journey-strip-steps">
        {ppaJourney.map((step) => {
          const active = resolved === step.id
          return (
            <li key={step.id} className={active ? 'is-active' : undefined}>
              <Link to={step.to} className="journey-step-link">
                <span className="journey-step-num">{step.step}</span>
                <span className="journey-step-body">
                  <strong>{step.title}</strong>
                  <em>{step.question}</em>
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
