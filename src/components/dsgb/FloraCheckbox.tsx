import type { InputHTMLAttributes, ReactNode } from 'react'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> & {
  /** Rótulo visível; sem ele, informe `aria-label`. */
  label?: ReactNode
}

/** FloraCheckbox — caixa de seleção quadrada azul (padrão GPORT em tabelas e filtros). */
export function FloraCheckbox({ label, className = '', ...rest }: Props) {
  return (
    <label data-flora="checkbox" className={`flora-checkbox ${className}`.trim()}>
      <input type="checkbox" {...rest} />
      <span className="flora-checkbox-box" aria-hidden />
      {label ? <span className="flora-checkbox-label">{label}</span> : null}
    </label>
  )
}
