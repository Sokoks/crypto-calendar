import { NavLink } from 'react-router-dom'
import { Calendar, BarChart3, Link2, Trophy, Settings, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { useSettings } from '@/contexts/SettingsContext'
import { GhostLogo } from '@/components/brand/GhostLogo'
import { getNavStroke } from '@/lib/iconTheme'
import { t } from '@/lib/i18n'

const navItems = [
  { to: '/calendar', icon: Calendar, key: 'calendar' as const },
  { to: '/dashboard', icon: BarChart3, key: 'dashboard' as const },
  { to: '/integrations', icon: Link2, key: 'integrations' as const },
  { to: '/leaderboard', icon: Trophy, key: 'leaderboard' as const },
  { to: '/settings', icon: Settings, key: 'settings' as const },
]

export function Sidebar() {
  const { user, logout } = useAuth()
  const { settings } = useSettings()
  const lang = settings.language

  return (
    <aside className={cn('sidebar-rail fixed left-0 top-0 bottom-0 z-40 flex flex-col', `sidebar-rail--${settings.navIconStyle}`)}>
      <div className="sidebar-rail-bg" />

      <div className="relative flex flex-col h-full w-full">
        {/* Logo */}
        <div className="sidebar-rail-logo shrink-0">
          <div className="sidebar-logo-icon sidebar-logo-icon--ghost" title={t('appName', lang)}>
            <GhostLogo size={28} />
          </div>
        </div>

        {/* Nav — fills full height */}
        <nav className="sidebar-rail-nav flex-1 min-h-0 flex flex-col">
          {navItems.map(({ to, icon: Icon, key }) => (
            <NavLink
              key={to}
              to={to}
              title={t(key, lang)}
              aria-label={t(key, lang)}
              className="sidebar-rail-item flex-1 min-h-0"
            >
              {({ isActive }) => (
                <div className={cn('sidebar-rail-btn', isActive && 'sidebar-rail-btn--active')}>
                  {isActive && <span className="sidebar-rail-indicator" />}
                  <Icon size={settings.navIconSize} strokeWidth={getNavStroke(settings.navIconWeight, isActive)} />
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom: avatar + logout */}
        <div className="sidebar-rail-footer shrink-0">
          <div className="sidebar-rail-avatar" title={user?.nickname}>
            {user?.avatar || '🚀'}
          </div>
          <button
            type="button"
            onClick={logout}
            title={t('logout', lang)}
            aria-label={t('logout', lang)}
            className="sidebar-rail-btn sidebar-rail-btn--logout"
          >
            <LogOut size={20} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </aside>
  )
}
