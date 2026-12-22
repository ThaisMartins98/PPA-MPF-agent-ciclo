import { useEffect, useId, useRef, type ReactNode } from 'react'
import { FloraButton } from './FloraButton'

type Props = {
  title: string
  eyebrow?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  size?: 'md' | 'lg' | 'xl'
  closeLabel?: string
  /** Ao mudar, o corpo volta ao topo (ex.: trocar de SKU dentro do modal). */
  scrollKey?: string
}

/** FloraModal — diálogo (padrão GPORT: título, corpo e rodapé com ações). */
export function FloraModal({
  title,
  eyebrow,
  onClose,
  children,
  footer,
  size = 'md',
  closeLabel = 'Fechar',
  scrollKey,
}: Props) {
  const titleId = useId()
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 })
  }, [scrollKey])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className="flora-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        data-flora="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`flora-modal flora-modal--${size}`}
      >
        <header className="flora-modal-header">
          <div className="flora-modal-heading">
            {eyebrow ? <span className="flora-modal-eyebrow">{eyebrow}</span> : null}
            <h2 id={titleId} className="flora-modal-title">
              {title}
            </h2>
          </div>
          <button type="button" className="flora-modal-close" onClick={onClose} aria-label={closeLabel}>
            ×
          </button>
        </header>
        <div className="flora-modal-body" ref={bodyRef}>
          {children}
        </div>
        <footer className="flora-modal-footer">
          {footer ?? (
            <FloraButton variant="primary" onClick={onClose}>
              {closeLabel}
            </FloraButton>
          )}
        </footer>
      </div>
    </div>
  )
}
