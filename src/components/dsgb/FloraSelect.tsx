import type { SelectHTMLAttributes } from 'react'

type Option = { value: string; label: string }

type Props = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> & {
  label: string
  id: string
  options: Option[]
  hint?: string
}

/** FloraSelect — campo de seleção no padrão DSGB. */
export function FloraSelect({ label, id, options, hint, className = '', ...rest }: Props) {
  const hintId = hint ? `${id}-hint` : undefined
  return (
    <div className={`flora-select-field ${className}`.trim()}>
      <label htmlFor={id} className="flora-select-label">
        {label}
      </label>
      <select
        id={id}
        data-flora="select"
        className="flora-select"
        aria-describedby={hintId}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value || '__empty'} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint ? (
        <span className="flora-select-hint" id={hintId}>
          {hint}
        </span>
      ) : null}
    </div>
  )
}