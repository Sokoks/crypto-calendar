import { NavLink, useNavigate } from 'react-router-dom'
import { Calendar, BarChart3, Plus, Trophy, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSettings } from '@/contexts/SettingsContext'
import { getNavStroke } from '@/lib/iconTheme'
import { t } from '@/lib/i18n'

const tabs = [
  { to: '/calendar', icon: Calendar, key: 'calendar' as const },
  { to: '/dashboard', icon: BarChart3, key: 'statistics' as const },
  { to: 'add', icon: Plus, key: 'add' as const, fab: true },
  { to: '/leaderboard', icon: Trophy, key: 'leaderboard' as const },
  { to: '/settings', icon: User, key: 'profile' as const },
]

export function BottomNav() {
  const { settings } = useSettings()
  const navigate = useNavigate()

  return (
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border)]"
      style={{ background: 'rgba(5,6,8,0.94)', backdropFilter: 'blur(40px)', paddingBottom: 'env(safe-area-inset-bottom,0px)' }}>
      <div className="flex items-end justify-around h-[58px] px-1">
        {tabs.map(({ to, icon: Icon, key, fab }) =>
          fab ? (
            <button key={to} onClick={() => navigate('/calendar?add=true')}
              className="flex items-center justify-center w-[50px] h-[50px] -mt-5 rounded-full bg-gradient-to-b from-[#00FFB3] to-[#00C896] shadow-[0_6px_24px_rgba(0,245,160,0.4),inset_0_1px_0_rgba(255,255,255,0.2)] active:scale-95 transition-transform">
              <Plus size={22} className="text-[#041510]" strokeWidth={2.5} />
            </button>
          ) : (
            <NavLink key={to} to={to} className="flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5 min-h-[52px]">
              {({ isActive }) => (
                <>
                  <div className={cn('bottom-nav-icon flex items-center justify-center w-9 h-7 rounded-[8px] transition-all',
                    isActive && 'bottom-nav-icon--active')}>
                    <Icon size={settings.navIconSize - 3} strokeWidth={getNavStroke(settings.navIconWeight, isActive)} />
                  </div>
                  <span className={cn('bottom-nav-label text-[9px] font-bold leading-none', isActive && 'bottom-nav-label--active')}>
                    {t(key, settings.language)}
                  </span>
                </>
              )}
            </NavLink>
          )
        )}
      </div>
    </nav>
  )
}
