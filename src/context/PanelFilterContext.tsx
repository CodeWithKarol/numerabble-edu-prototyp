import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { DashboardFilters } from '../types'

interface PanelFilterContextValue {
  filters: DashboardFilters
  setFilter: <K extends keyof DashboardFilters>(key: K, value: DashboardFilters[K]) => void
  resetFilters: () => void
}

const initialFilters: DashboardFilters = {
  schoolId: 'all',
  classId: 'all',
  sessionId: 'all',
  period: 'all',
  phase: 'all',
}

const PanelFilterContext = createContext<PanelFilterContextValue | null>(null)

export function PanelFilterProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<DashboardFilters>(initialFilters)

  const value = useMemo<PanelFilterContextValue>(
    () => ({
      filters,
      setFilter: (key, nextValue) => {
        setFilters((current) => {
          const next = { ...current, [key]: nextValue }
          if (key === 'schoolId') next.classId = 'all'
          if (key === 'classId') next.sessionId = 'all'
          return next
        })
      },
      resetFilters: () => setFilters(initialFilters),
    }),
    [filters],
  )

  return <PanelFilterContext.Provider value={value}>{children}</PanelFilterContext.Provider>
}

export function usePanelFilters() {
  const context = useContext(PanelFilterContext)
  if (!context) throw new Error('usePanelFilters must be used within PanelFilterProvider')
  return context
}