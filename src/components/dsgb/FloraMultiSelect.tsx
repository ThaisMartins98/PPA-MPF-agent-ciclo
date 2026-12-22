import { useEffect, useRef, useState } from 'react'
import { FloraCheckbox } from './FloraCheckbox'

type Option = { value: string; label: string }

type Props = {
  id: string
  label: string
  options: Option[]
  value: string[]
  onChange: (next: string[]) => void
  placeholder?: string
  hint?: string
}

/** FloraMultiSelect — seleção de várias opções (lista com caixas + etiquetas removíveis). */
export function FloraMultiSelect({
  id,
  label,
  options,
  value,
  onChange,
  placeholder = 'Selecione',
  hint,
}: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  function toggle(v: string) {
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])
  }

  const summary =
    value.length === 0
      ? placeholder
      : value.length === 1
        ? value[0]!
        : `${value.length} selecionadas`

  return (
    <div
      ref={rootRef}
      className="flora-select-field flora-multiselect"
      data-flora="multiselect"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          // Fecha só a lista, sem fechar o diálogo que a contém.
          e.nativeEvent.stopImmediatePropagation()
          setOpen(false)
        }
      }}
    >
      <span className="flora-select-label" id={`${id}-label`}>
        {label}
      </span>
      <button
        type="button"
        id={id}
        className="flora-select flora-multiselect-trigger"
        aria-haspopup="true"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}`}
        data-empty={value.length === 0}
        onClick={() => setOpen((o) => !o)}
      >
        <span>{summary}</span>
        <span aria-hidden className="flora-multiselect-caret">
          {open ? '▴' : '▾'}
        </span>
      </button>

      {open ? (
        <div className="flora-multiselect-panel" role="group" aria-labelledby={`${id}-label`}>
          {options.length === 0 ? (
            <p className="flora-select-hint">Nenhuma opção disponível.</p>
          ) : (
            options.map((o) => (
              <FloraCheckbox
                key={o.value}
                label={o.label}
                checked={value.includes(o.value)}
                onChange={() => toggle(o.value)}
              />
            ))
          )}
        </div>
      ) : null}

      {value.length > 0 ? (
        <ul className="flora-multiselect-tags" aria-label={`${label} selecionadas`}>
          {value.map((v) => (
            <li key={v}>
              <button
                type="button"
                className="flora-multiselect-tag"
                onClick={() => toggle(v)}
                aria-label={`Remover ${v}`}
              >
                {v} <span aria-hidden>×</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {hint ? <span className="flora-select-hint">{hint}</span> : null}
    </div>
  )
}
