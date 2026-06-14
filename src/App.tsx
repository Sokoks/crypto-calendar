import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { SettingsProvider } from '@/contexts/SettingsContext'
import { DataProvider } from '@/contexts/DataContext'
import { Web3Provider } from '@/providers/Web3Provider'
import { WalletSync } from '@/components/wallet/WalletSync'
import { SolanaWalletSync } from '@/components/wallet/SolanaWalletSync'
import { DesktopLayout, AuthLayout } from '@/components/layout/AppLayout'
import { SplashScreen } from '@/components/brand/SplashScreen'
import { AuthPage } from '@/pages/AuthPage'
import { CalendarPage } from '@/pages/CalendarPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { IntegrationsPage } from '@/pages/IntegrationsPage'
import { LeaderboardPage } from '@/pages/LeaderboardPage'
import { SettingsPage } from '@/pages/SettingsPage'

export default function App() {
  const [showSplash, setShowSplash] = useState(true)

  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <SettingsProvider>
            <Web3Provider>
              <DataProvider>
                <WalletSync />
                <SolanaWalletSync />
                <Routes>
                <Route element={<AuthLayout />}>
                  <Route path="/auth" element={<AuthPage />} />
                </Route>
                <Route element={<DesktopLayout />}>
                  <Route path="/calendar" element={<CalendarPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/integrations" element={<IntegrationsPage />} />
                  <Route path="/leaderboard" element={<LeaderboardPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/add" element={<Navigate to="/calendar?add=true" replace />} />
                  <Route path="/" element={<Navigate to="/calendar" replace />} />
                </Route>
              </Routes>
              </DataProvider>
            </Web3Provider>
          </SettingsProvider>
        </AuthProvider>
      </BrowserRouter>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
    </>
  )
}
