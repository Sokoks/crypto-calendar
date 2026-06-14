import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { User } from '@/types'
import {
  getCurrentUser,
  loginUser,
  registerUser,
  logoutUser,
  checkNicknameAvailable,
} from '@/lib/auth'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (nickname: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (nickname: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  checkNickname: (nickname: string) => Promise<boolean>
  refreshUser: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const u = getCurrentUser()
    setUser(u)
    setLoading(false)
  }, [])

  const refreshUser = useCallback(() => {
    setUser(getCurrentUser())
  }, [])

  const login = async (nickname: string, password: string) => {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    const result = await loginUser(nickname, password)
    if (result.success && result.user) setUser(result.user)
    setLoading(false)
    return { success: result.success, error: result.error }
  }

  const register = async (nickname: string, password: string) => {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    const result = await registerUser(nickname, password)
    if (result.success && result.user) setUser(result.user)
    setLoading(false)
    return { success: result.success, error: result.error }
  }

  const logout = () => {
    logoutUser()
    setUser(null)
  }

  const checkNickname = (nickname: string) => checkNicknameAvailable(nickname)

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, checkNickname, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
