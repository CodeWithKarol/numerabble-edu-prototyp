import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Teacher } from '../types'

type Role = 'guest' | 'student' | 'teacher' | null

interface AuthContextValue {
  role: Role
  teacher: Teacher
  isDemo: boolean
  loginAs: (role: Exclude<Role, null>) => void
  logout: () => void
  updateTeacher: (changes: Partial<Teacher>) => void
}

const DEMO_TEACHER: Teacher = {
  id: 'teacher-demo-01',
  name: 'Anna Kowalska',
  email: 'anna.kowalska@demo.numerabble.edu.pl',
  schoolId: 'SP-01',
  role: 'teacher',
  demo: true,
}

const ROLE_KEY = 'numerabble.edu.role.v1'
const TEACHER_KEY = 'numerabble.edu.teacher-profile.v1'

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>(() => {
    const stored = localStorage.getItem(ROLE_KEY)
    return stored === 'teacher' || stored === 'student' || stored === 'guest' ? stored : null
  })
  const [teacher, setTeacher] = useState<Teacher>(() => {
    try {
      const stored = localStorage.getItem(TEACHER_KEY)
      return stored ? { ...DEMO_TEACHER, ...(JSON.parse(stored) as Partial<Teacher>) } : DEMO_TEACHER
    } catch {
      return DEMO_TEACHER
    }
  })

  useEffect(() => {
    if (role) localStorage.setItem(ROLE_KEY, role)
    else localStorage.removeItem(ROLE_KEY)
  }, [role])

  useEffect(() => {
    localStorage.setItem(TEACHER_KEY, JSON.stringify(teacher))
  }, [teacher])

  const loginAs = useCallback((nextRole: Exclude<Role, null>) => {
    setRole(nextRole)
  }, [])

  const logout = useCallback(() => {
    setRole(null)
  }, [])

  const updateTeacher = useCallback((changes: Partial<Teacher>) => {
    setTeacher((current) => ({ ...current, ...changes, demo: true }))
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      role,
      teacher,
      isDemo: true,
      loginAs,
      logout,
      updateTeacher,
    }),
    [role, teacher, loginAs, logout, updateTeacher],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}