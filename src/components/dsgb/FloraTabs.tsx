import { NavLink } from 'react-router-dom'

export type FloraTabItem = {
  id: string
  label: string
  /** Quando informado, a aba é um link de rota (navegação). */
  to?: string
  end?: boolean
  hint?: string
  count?: number
}

type Props = {
  items: FloraTabItem[]
  /** Aba ativa (modo painel). Ignorado nas abas de rota. */
  value?: string
  onChange?: (id: string) => void
  label: string
  className?: string
  /** `underline` (padrão GPORT) ou `pills` (botões em formato de badge). */
  variant?: 'underline' | 'pills'
}

/** FloraTabs — abas sublinhadas (padrão GPORT: “Validações pendentes · Rascunhos · Histórico”) ou em pílulas. */
export function FloraTabs({
  items,
  value,
  onChange,
  label,
  className = '',
  variant = 'underline',
}: Props) {
  const isNav = items.some((i) => i.to)
  const cls = `flora-tabs flora-tabs--${variant} ${className}`.trim()

  if (isNav) {
    return (
      <nav data-flora="tabs" className={cls} aria-label={label}>
        {items.map((item) => (
          <NavLink
            key={item.id}
            to={item.to ?? '#'}
            end={item.end}
            title={item.hint}
            className={({ isActive }) => `flora-tab${isActive ? ' is-active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    )
  }

  return (
    <div
      data-flora="tabs"
      role="tablist"
      aria-label={label}
      className={cls}
    >
      {items.map((item) => {
        const active = item.id === value
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            title={item.hint}
            className={`flora-tab${active ? ' is-active' : ''}`}
            onClick={() => onChange?.(item.id)}
          >
            {item.label}
            {item.count != null ? <span className="flora-tab-count">{item.count}</span> : null}
          </button>
        )
      })}
    </div>
  )
}
