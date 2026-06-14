import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { AppSettings } from '@/types'
import { DEFAULT_SETTINGS } from '@/types'
import { getSettings, saveSettings, getUserTrades, getAppData } from '@/lib/storage'
import { applyThemeSettings } from '@/lib/theme'
import { isSupabaseEnabled, loadFromSupabase, syncToSupabase } from '@/lib/supabase'
import { useAuth } from './AuthContext'

interface SettingsContextType {
  settings: AppSettings
  updateSettings: (updates: Partial<AppSettings>) => void
  applyTheme: () => void
}

const SettingsContext = createContext<SettingsContextType | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)

  useEffect(() => {
    if (user) {
      setSettings(getSettings(user.id))
    }
  }, [user])

  useEffect(() => {
    if (!user || !isSupabaseEnabled) return
    void loadFromSupabase(user.id).then((cloud) => {
      if (cloud?.settings) {
        setSettings({ ...DEFAULT_SETTINGS, ...cloud.settings })
        saveSettings(user.id, { ...DEFAULT_SETTINGS, ...cloud.settings })
      }
    })
  }, [user])

  const applyTheme = useCallback(() => {
    applyThemeSettings(settings)
  }, [settings])

  useEffect(() => {
    applyTheme()
  }, [applyTheme])

  const updateSettings = useCallback(
    (updates: Partial<AppSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...updates }
        if (user) {
          saveSettings(user.id, next)
          if (isSupabaseEnabled) {
            const data = getAppData()
            void syncToSupabase(user.id, {
              trades: getUserTrades(user.id),
              exchanges: data.exchanges[user.id] || [],
              wallets: data.wallets[user.id] || [],
              settings: next,
            })
          }
        }
        return next
      })
    },
    [user]
  )

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, applyTheme }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
