import { Outlet, Navigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { BottomNav } from './BottomNav'
import { useAuth } from '@/contexts/AuthContext'
import { useIsMobile } from '@/hooks/useMediaQuery'
import { LoadingSpinner } from '@/components/ui/GlassCard'

export function DesktopLayout() {
  const { user, loading } = useAuth()
  const isMobile = useIsMobile()

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center app-bg">
        <LoadingSpinner size={36} />
      </div>
    )
  }

  if (!user) return <Navigate to="/auth" replace />

  if (isMobile) {
    return (
      <div className="min-h-dvh relative">
        <div className="app-bg" />
        <div className="relative z-10">
          <Outlet />
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-dvh relative">
      <div className="app-bg" />
      <Sidebar />
      <main className="relative z-10 min-h-dvh overflow-hidden" style={{ marginLeft: 'var(--sidebar-w)' }}>
        <Outlet />
      </main>
    </div>
  )
}

export function AuthLayout() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="app-bg" />
        <LoadingSpinner size={36} />
      </div>
    )
  }

  if (user) return <Navigate to="/calendar" replace />

  return (
    <div className="auth-page min-h-dvh relative flex items-center justify-center p-5">
      <div className="app-bg" />
      <div className="auth-page-orb auth-page-orb--left" />
      <div className="auth-page-orb auth-page-orb--right" />
      <div className="relative z-10 w-full max-w-[440px]">
        <Outlet />
      </div>
    </div>
  )
}
