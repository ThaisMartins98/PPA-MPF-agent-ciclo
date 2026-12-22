import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getSku, type RecommendedAction, type Sku } from '../data/mock'

export type ConfirmedAction = {
  skuId: string
  action: RecommendedAction
  recommendedAction: RecommendedAction
  confirmedAt: string
  justification?: string
}

export type MpfAcceptStatus = 'pendente' | 'aceito' | 'bloqueado' | 'recusado'

type ConfirmedActionsContextValue = {
  confirmed: ConfirmedAction[]
  confirmAction: (sku: Sku, action: RecommendedAction, justification?: string) => void
  revokeAction: (skuId: string) => void
  clearConfirmed: () => void
  getConfirmed: (skuId: string) => ConfirmedAction | undefined
  isConfirmed: (skuId: string) => boolean
  mpfStatusBySku: Record<string, MpfAcceptStatus>
  setMpfStatus: (skuId: string, status: MpfAcceptStatus) => void
}

const ConfirmedActionsContext = createContext<ConfirmedActionsContextValue | null>(null)

export function ConfirmedActionsProvider({ children }: { children: ReactNode }) {
  const [confirmed, setConfirmed] = useState<ConfirmedAction[]>([])
  const [mpfStatusBySku, setMpfStatusBySku] = useState<Record<string, MpfAcceptStatus>>({})

  const confirmAction = useCallback(
    (sku: Sku, action: RecommendedAction, justification?: string) => {
      setConfirmed((prev) => {
        const next: ConfirmedAction = {
          skuId: sku.id,
          action,
          recommendedAction: sku.recommendedAction,
          confirmedAt: new Date().toISOString(),
          justification: justification?.trim() || undefined,
        }
        const without = prev.filter((c) => c.skuId !== sku.id)
        return [next, ...without]
      })
      setMpfStatusBySku((prev) => {
        if (action === 'Sinalizar desativação') {
          return { ...prev, [sku.id]: prev[sku.id] ?? 'pendente' }
        }
        const next = { ...prev }
        delete next[sku.id]
        return next
      })
    },
    [],
  )

  const revokeAction = useCallback((skuId: string) => {
    setConfirmed((prev) => prev.filter((c) => c.skuId !== skuId))
    setMpfStatusBySku((prev) => {
      const next = { ...prev }
      delete next[skuId]
      return next
    })
  }, [])

  const clearConfirmed = useCallback(() => {
    setConfirmed([])
    setMpfStatusBySku({})
  }, [])

  const setMpfStatus = useCallback((skuId: string, status: MpfAcceptStatus) => {
    setMpfStatusBySku((prev) => ({ ...prev, [skuId]: status }))
  }, [])

  const getConfirmed = useCallback(
    (skuId: string) => confirmed.find((c) => c.skuId === skuId),
    [confirmed],
  )

  const isConfirmed = useCallback(
    (skuId: string) => confirmed.some((c) => c.skuId === skuId),
    [confirmed],
  )

  const value = useMemo(
    () => ({
      confirmed,
      confirmAction,
      revokeAction,
      clearConfirmed,
      getConfirmed,
      isConfirmed,
      mpfStatusBySku,
      setMpfStatus,
    }),
    [
      confirmed,
      confirmAction,
      revokeAction,
      clearConfirmed,
      getConfirmed,
      isConfirmed,
      mpfStatusBySku,
      setMpfStatus,
    ],
  )

  return (
    <ConfirmedActionsContext.Provider value={value}>{children}</ConfirmedActionsContext.Provider>
  )
}

export function useConfirmedActions() {
  const ctx = useContext(ConfirmedActionsContext)
  if (!ctx) throw new Error('useConfirmedActions must be used within ConfirmedActionsProvider')
  return ctx
}

export function resolveConfirmedSku(entry: ConfirmedAction) {
  return getSku(entry.skuId)
}
