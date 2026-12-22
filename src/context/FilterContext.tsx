import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { familyOf, filterSkus, skus, type Sku } from '../data/mock'

/** Filtros que aceitam mais de uma opção. */
export type ListFilterKey = 'parentBrand' | 'category' | 'brand' | 'strategicRole' | 'families'

export type PortfolioFilters = {
  parentBrand: string[]
  category: string[]
  brand: string[]
  strategicRole: string[]
  /** Famílias de produto. */
  families: string[]
  /** Texto da busca por SKU. */
  sku: string
}

export const emptyFilters: PortfolioFilters = {
  parentBrand: [],
  category: [],
  brand: [],
  strategicRole: [],
  families: [],
  sku: '',
}

const anyOf = (list: string[], value: string) => list.length === 0 || list.includes(value)

/** Cascata: marca-mãe e categoria restringem marcas; essas três restringem famílias. */
export function pruneDependentFilters(f: PortfolioFilters): PortfolioFilters {
  const byParentAndCategory = skus.filter(
    (s) => anyOf(f.parentBrand, s.parentBrand) && anyOf(f.category, s.category),
  )
  const brands = new Set(byParentAndCategory.map((s) => s.brand))
  const brand = f.brand.filter((b) => brands.has(b))
  const families = new Set(
    byParentAndCategory.filter((s) => anyOf(brand, s.brand)).map(familyOf),
  )
  return { ...f, brand, families: f.families.filter((x) => families.has(x)) }
}

type FilterContextValue = {
  filters: PortfolioFilters
  setFilter: <K extends keyof PortfolioFilters>(key: K, value: PortfolioFilters[K]) => void
  /** Liga/desliga uma opção de um filtro de lista. */
  toggleFilter: (key: ListFilterKey, value: string) => void
  setFilters: (next: PortfolioFilters) => void
  clearFilters: () => void
  filteredSkus: Sku[]
  hasActiveFilters: boolean
}

const FilterContext = createContext<FilterContextValue | null>(null)

const CASCADE_KEYS: (keyof PortfolioFilters)[] = ['parentBrand', 'category', 'brand']

export function FilterProvider({ children }: { children: ReactNode }) {
  const [filters, setFiltersState] = useState<PortfolioFilters>(emptyFilters)

  const setFilter = useCallback(
    <K extends keyof PortfolioFilters>(key: K, value: PortfolioFilters[K]) => {
      setFiltersState((prev) => {
        const next = { ...prev, [key]: value }
        return CASCADE_KEYS.includes(key) ? pruneDependentFilters(next) : next
      })
    },
    [],
  )

  const toggleFilter = useCallback((key: ListFilterKey, value: string) => {
    setFiltersState((prev) => {
      const current = prev[key]
      const list = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value]
      const next = { ...prev, [key]: list }
      return CASCADE_KEYS.includes(key) ? pruneDependentFilters(next) : next
    })
  }, [])

  const setFilters = useCallback((next: PortfolioFilters) => {
    setFiltersState(next)
  }, [])

  const clearFilters = useCallback(() => {
    setFiltersState(emptyFilters)
  }, [])

  const filteredSkus = useMemo(() => filterSkus(skus, filters), [filters])

  const hasActiveFilters = Boolean(
    filters.parentBrand.length ||
      filters.category.length ||
      filters.brand.length ||
      filters.strategicRole.length ||
      filters.families.length ||
      filters.sku.trim(),
  )

  const value = useMemo(
    () => ({
      filters,
      setFilter,
      toggleFilter,
      setFilters,
      clearFilters,
      filteredSkus,
      hasActiveFilters,
    }),
    [filters, setFilter, toggleFilter, setFilters, clearFilters, filteredSkus, hasActiveFilters],
  )

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>
}

export function usePortfolioFilters() {
  const ctx = useContext(FilterContext)
  if (!ctx) throw new Error('usePortfolioFilters must be used within FilterProvider')
  return ctx
}
