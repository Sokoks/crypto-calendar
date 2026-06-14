import { Search, RefreshCw, Bell, Link2, Calendar, BarChart3, Trophy, Settings, X } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useData } from '@/contexts/DataContext'
import { useSettings } from '@/contexts/SettingsContext'
import { t } from '@/lib/i18n'
import { LoadingSpinner } from '@/components/ui/GlassCard'
import { WalletBalanceChip } from '@/components/wallet/WalletBalanceChip'
import { cn } from '@/lib/utils'

const PAGE_ICONS: Record<string, typeof Calendar> = {
  '/calendar': Calendar,
  '/dashboard': BarChart3,
  '/integrations': Link2,
  '/leaderboard': Trophy,
  '/settings': Settings,
}

interface HeaderProps {
  title: string
  subtitle?: string
  onSearch?: (query: string) => void
}

export function Header({ title, subtitle, onSearch }: HeaderProps) {
  const { syncAll, syncing, exchanges, wallets } = useData()
  const { settings } = useSettings()
  const lang = settings.language
  const location = useLocation()
  const [search, setSearch] = useState('')

  const PageIcon = PAGE_ICONS[location.pathname] ?? Calendar
  const connectedCount =
    exchanges.filter((e) => e.connected).length + wallets.filter((w) => w.connected).length

  return (
    <header className="app-header">
      <div className="app-header-brand">
        <div className="app-header-mark">
          <PageIcon size={18} strokeWidth={2.25} />
        </div>
        <div className="app-header-copy">
          <span className="app-header-kicker">{subtitle ?? t('appName', lang)}</span>
          <h1 className="app-header-title">{title}</h1>
        </div>
      </div>

      <div className="app-header-search-wrap">
        <label className="app-header-search">
          <Search size={15} className="app-header-search-icon" aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              onSearch?.(e.target.value)
            }}
            placeholder={t('search', lang)}
            className="app-header-search-input"
            autoComplete="off"
            spellCheck={false}
          />
          {search ? (
            <button
              type="button"
              className="app-header-search-clear"
              onClick={() => {
                setSearch('')
                onSearch?.('')
              }}
              aria-label={t('cancel', lang)}
            >
              <X size={14} strokeWidth={2.25} />
            </button>
          ) : (
            <kbd className="app-header-kbd" aria-hidden>/</kbd>
          )}
        </label>
      </div>

      <div className="app-header-actions">
        <WalletBalanceChip />

        {connectedCount > 0 && (
          <span className="app-header-chip" title={t('integrations', lang)}>
            <Link2 size={12} strokeWidth={2} />
            <span>{connectedCount}</span>
          </span>
        )}

        <button
          type="button"
          onClick={() => syncAll()}
          disabled={syncing}
          className={cn('app-header-btn app-header-btn--sync', syncing && 'is-loading')}
        >
          {syncing ? <LoadingSpinner size={14} /> : <RefreshCw size={14} strokeWidth={2} />}
          <span>{syncing ? t('syncing', lang) : t('sync', lang)}</span>
        </button>

        <button type="button" className="app-header-btn app-header-btn--icon" aria-label="Notifications">
          <Bell size={16} strokeWidth={2} />
          <span className="app-header-notify-dot" />
        </button>
      </div>
    </header>
  )
}

export function MobileHeader({
  title,
  subtitle,
  onSettingsClick,
}: {
  title: string
  subtitle?: string
  onSettingsClick?: () => void
}) {
  const { settings } = useSettings()
  const lang = settings.language
  const location = useLocation()
  const PageIcon = PAGE_ICONS[location.pathname] ?? Calendar

  return (
    <header className="app-header app-header--mobile">
      <div className="app-header-brand">
        <div className="app-header-mark app-header-mark--sm">
          <PageIcon size={16} strokeWidth={2.25} />
        </div>
        <div className="app-header-copy">
          {subtitle && <span className="app-header-kicker">{subtitle}</span>}
          <h1 className="app-header-title">{title}</h1>
        </div>
      </div>
      <div className="app-header-mobile-actions">
        <WalletBalanceChip compact />
        {onSettingsClick && (
          <button type="button" onClick={onSettingsClick} className="app-header-btn app-header-btn--sm">
            {t('settings', lang)}
          </button>
        )}
      </div>
    </header>
  )
}
