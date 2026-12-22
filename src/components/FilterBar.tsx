import { useEffect, useState, type FormEvent } from 'react'
import { strategicPapers, skus, uniqueFamilies, uniqueValues } from '../data/mock'
import {
  pruneDependentFilters,
  usePortfolioFilters,
  type ListFilterKey,
  type PortfolioFilters,
} from '../context/FilterContext'
import { useConfirmedActions } from '../context/ConfirmedActionsContext'
import { FloraButton } from './dsgb/FloraButton'
import { FloraMultiSelect } from './dsgb/FloraMultiSelect'
import iconFilter from '../assets/gport/icon-filter.svg'
import iconClose from '../assets/gport/icon-close.svg'
import iconSearch from '../assets/gport/icon-search.svg'

/** Campos do painel — todos aceitam mais de uma opção. */
const FIELDS: { key: ListFilterKey; label: string }[] = [
  { key: 'parentBrand', label: 'Marca-mãe' },
  { key: 'category', label: 'Categoria' },
  { key: 'brand', label: 'Marca' },
  { key: 'families', label: 'Família' },
  { key: 'strategicRole', label: 'Papel estratégico' },
]

const anyOf = (list: string[], value: string) => list.length === 0 || list.includes(value)

export function FilterBar({ showSearch = true }: { showSearch?: boolean }) {
  const { filters, setFilter, setFilters, clearFilters, filteredSkus, hasActiveFilters } =
    usePortfolioFilters()
  const { confirmed } = useConfirmedActions()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<PortfolioFilters>(filters)

  /** Opções de cada campo respeitam o que já foi escolhido nos campos acima (cascata). */
  function optionsFor(key: ListFilterKey): string[] {
    const byParent = skus.filter((s) => anyOf(draft.parentBrand, s.parentBrand))
    const byCategory = byParent.filter((s) => anyOf(draft.category, s.category))
    switch (key) {
      case 'parentBrand':
        return uniqueValues(skus, 'parentBrand')
      case 'category':
        return uniqueValues(skus, 'category')
      case 'brand':
        return uniqueValues(byCategory, 'brand')
      case 'families':
        return uniqueFamilies(byCategory.filter((s) => anyOf(draft.brand, s.brand)))
      case 'strategicRole':
        return strategicPapers.map((p) => p.role)
    }
  }

  type Chip = { id: string; label: string; value: string; remove: () => void }
  const chips: Chip[] = [
    ...FIELDS.flatMap(({ key, label }): Chip[] =>
      filters[key].map((value) => ({
        id: `${key}:${value}`,
        label,
        value,
        remove: () =>
          setFilter(
            key,
            filters[key].filter((v) => v !== value),
          ),
      })),
    ),
    // Na tela sem busca, o texto digitado em outra tela continua removível como etiqueta.
    ...(filters.sku.trim()
      ? [{ id: 'sku', label: 'SKU', value: filters.sku.trim(), remove: () => setFilter('sku', '') }]
      : []),
  ]

  function openDrawer() {
    setDraft(filters)
    setOpen(true)
  }

  function closeDrawer() {
    setOpen(false)
  }

  function setDraftField(key: ListFilterKey, value: string[]) {
    setDraft((prev) => pruneDependentFilters({ ...prev, [key]: value }))
  }

  function clearDraft() {
    setDraft({
      parentBrand: [],
      category: [],
      brand: [],
      strategicRole: [],
      families: [],
      sku: filters.sku,
    })
  }

  function applyDraft() {
    setFilters({ ...draft, sku: filters.sku })
    setOpen(false)
  }

  function onSearchSubmit(e: FormEvent) {
    e.preventDefault()
  }

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="recorte-bar">
      <div className="recorte-strip">
        <div className="recorte-strip-main">
          {showSearch ? (
            <form className="recorte-search" onSubmit={onSearchSubmit} role="search">
              <label htmlFor="recorte-sku-search" className="sr-only">
                Buscar SKU
              </label>
              <input
                id="recorte-sku-search"
                type="search"
                className="recorte-search-input"
                placeholder="Buscar:"
                value={filters.sku}
                onChange={(e) => setFilter('sku', e.target.value)}
                autoComplete="off"
              />
              <button type="submit" className="recorte-search-btn" aria-label="Buscar">
                <span className="recorte-icon">
                  <img src={iconSearch} alt="" />
                </span>
              </button>
            </form>
          ) : null}
          <p className="recorte-summary" aria-live="polite">
            <strong>
              {filteredSkus.length} de {skus.length} SKUs
            </strong>
            <span aria-hidden> · </span>
            <span>Abra o filtro para restringir a amostra</span>
            {confirmed.length > 0
              ? ` · ${confirmed.length} ${confirmed.length === 1 ? 'ação confirmada' : 'ações confirmadas'}`
              : ''}
          </p>
        </div>

        <button
          type="button"
          className={`recorte-filter-btn${open || hasActiveFilters ? ' is-on' : ''}`}
          aria-expanded={open}
          aria-controls="recorte-drawer"
          onClick={openDrawer}
        >
          Filtrar
          <span className="recorte-icon">
            <img src={iconFilter} alt="" />
          </span>
        </button>
      </div>

      {chips.length > 0 ? (
        <div className="recorte-chips" aria-label="Recorte do portfólio">
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              className="recorte-chip"
              onClick={chip.remove}
              title={`Remover ${chip.label}`}
            >
              <span>
                {chip.label}: {chip.value}
              </span>
              <span aria-hidden>×</span>
            </button>
          ))}
          {hasActiveFilters ? (
            <button type="button" className="recorte-clear" onClick={() => clearFilters()}>
              Limpar recorte
            </button>
          ) : null}
        </div>
      ) : null}

      {open ? (
        <div
          className="recorte-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDrawer()
          }}
        >
          <aside
            id="recorte-drawer"
            className="recorte-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="recorte-drawer-title"
          >
            <header className="recorte-drawer-head">
              <h2 id="recorte-drawer-title">Filtrar</h2>
              <button type="button" className="recorte-drawer-close" onClick={closeDrawer} aria-label="Fechar">
                <span className="recorte-icon recorte-icon--lg">
                  <img src={iconClose} alt="" />
                </span>
              </button>
            </header>

            <div className="recorte-drawer-body">
              <p className="recorte-drawer-section">Recorte do portfólio</p>
              {FIELDS.map((field) => (
                <FloraMultiSelect
                  key={field.key}
                  id={`filter-${field.key}`}
                  label={field.label}
                  placeholder="Selecione uma ou mais"
                  options={optionsFor(field.key).map((v) => ({ value: v, label: v }))}
                  value={draft[field.key]}
                  onChange={(next) => setDraftField(field.key, next)}
                />
              ))}
            </div>

            <footer className="recorte-drawer-foot">
              <FloraButton type="button" variant="ghost" size="md" onClick={clearDraft}>
                Limpar filtros
              </FloraButton>
              <FloraButton type="button" variant="primary" size="md" onClick={applyDraft}>
                Aplicar filtros
              </FloraButton>
            </footer>
          </aside>
        </div>
      ) : null}
    </div>
  )
}
