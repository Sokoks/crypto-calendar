import { Link } from 'react-router-dom'
import { Wallet } from 'lucide-react'
import { LoadingSpinner } from '@/components/ui/GlassCard'
import { useConnectedWallets } from '@/hooks/useConnectedWallets'
import { useAggregatedWalletPortfolio } from '@/hooks/useAggregatedWalletPortfolio'
import { useSettings } from '@/contexts/SettingsContext'
import { getWalletBalanceLabel, walletsCountLabel } from '@/lib/walletDisplay'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface WalletBalanceChipProps {
  compact?: boolean
}

export function WalletBalanceChip({ compact = false }: WalletBalanceChipProps) {
  const connectedWallets = useConnectedWallets()
  const { settings } = useSettings()
  const lang = settings.language
  const { groups, loading, walletCount } = useAggregatedWalletPortfolio(connectedWallets)

  if (walletCount === 0) return null

  const balanceLabel = getWalletBalanceLabel(groups, settings.hideWalletBalance)
  const walletsLabel =
    walletCount === 1
      ? connectedWallets[0]?.name ?? t('wallets', lang)
      : walletsCountLabel(walletCount, lang)

  return (
    <Link
      to="/integrations"
      className={cn('wallet-balance-chip', compact && 'wallet-balance-chip--compact')}
      title={t('walletBalanceTotalHint', lang)}
    >
      <span className="wallet-balance-chip-icon">
        <Wallet size={14} strokeWidth={2} />
        {!compact && walletCount > 1 && (
          <span className="wallet-balance-chip-count">{walletCount}</span>
        )}
      </span>
      <span className="wallet-balance-chip-copy">
        {!compact && <span className="wallet-balance-chip-name">{walletsLabel}</span>}
        <span className="wallet-balance-chip-meta">
          <span className="wallet-balance-chip-amount">
            {loading && !settings.hideWalletBalance ? (
              <LoadingSpinner size={10} />
            ) : (
              balanceLabel
            )}
          </span>
        </span>
      </span>
      {!compact && <Wallet size={12} className="wallet-balance-chip-chevron" aria-hidden />}
    </Link>
  )
}
