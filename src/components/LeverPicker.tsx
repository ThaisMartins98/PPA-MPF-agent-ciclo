import { useId, useState } from 'react'
import {
  actionFamilyOf,
  actionPlaybook,
  type RecommendedAction,
} from '../data/mock'

const families = [
  'Acelerar',
  'Recuperar',
  'Configurar assortment',
  'Sair com controle',
] as const

type Props = {
  value: RecommendedAction
  suggested?: RecommendedAction[]
  onChange: (action: RecommendedAction) => void
}

export function LeverPicker({ value, suggested = [], onChange }: Props) {
  const [open, setOpen] = useState(false)
  const selectId = useId()

  if (!open) {
    return (
      <button type="button" className="btn btn-ghost" onClick={() => setOpen(true)}>
        Trocar alavanca
      </button>
    )
  }

  return (
    <label className="lever-picker" htmlFor={selectId}>
      <select
        id={selectId}
        className="lever-select"
        value={value}
        autoFocus
        onChange={(e) => {
          onChange(e.target.value as RecommendedAction)
          setOpen(false)
        }}
      >
        {suggested.length > 0 && (
          <optgroup label="Sugeridas para este SKU">
            {[value, ...suggested.filter((a) => a !== value)].map((action) => (
              <option key={`sug-${action}`} value={action}>
                {action}
              </option>
            ))}
          </optgroup>
        )}
        {families.map((family) => (
          <optgroup key={family} label={family}>
            {actionPlaybook
              .filter((row) => actionFamilyOf[row.action] === family)
              .map((row) => (
                <option key={row.action} value={row.action}>
                  {row.action}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </label>
  )
}
