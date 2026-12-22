import type { InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  /** Rótulo visível; sem ele, informe `aria-label`. */
  label?: string
  id: string
  hint?: string
}

/** FloraInput — campo de texto/número no padrão DSGB. */
export function FloraInput({ label, id, hint, className = '', ...rest }: Props) {
  const hintId = hint ? `${id}-hint` : undefined
  return (
    <div className={`flora-select-field ${className}`.trim()}>
      {label ? (
        <label htmlFor={id} className="flora-select-label">
          {label}
        </label>
      ) : null}
      <input id={id} data-flora="input" className="flora-input" aria-describedby={hintId} {...rest} />
      {hint ? (
        <span className="flora-select-hint" id={hintId}>
          {hint}
        </span>
      ) : null}
    </div>
  )
}
