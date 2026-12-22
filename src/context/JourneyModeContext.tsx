import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export type JourneyMode = 'ppa' | 'mpf'

type JourneyModeContextValue = {
  mode: JourneyMode
  setMode: (mode: JourneyMode) => void
  switchTo: (mode: JourneyMode) => void
}

const JourneyModeContext = createContext<JourneyModeContextValue | null>(null)

export function JourneyModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<JourneyMode>('ppa')
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const switchTo = useCallback(
    (next: JourneyMode) => {
      setMode(next)
      const onFuturo = pathname.startsWith('/mpf')
      if (next === 'ppa' && onFuturo) navigate('/riscos')
      if (next === 'mpf' && !onFuturo) navigate('/mpf/consenso')
    },
    [navigate, pathname],
  )

  const value = useMemo(() => ({ mode, setMode, switchTo }), [mode, switchTo])

  return (
    <JourneyModeContext.Provider value={value}>{children}</JourneyModeContext.Provider>
  )
}

export function useJourneyMode() {
  const ctx = useContext(JourneyModeContext)
  if (!ctx) throw new Error('useJourneyMode must be used within JourneyModeProvider')
  return ctx
}
