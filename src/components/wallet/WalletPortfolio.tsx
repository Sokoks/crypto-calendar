import { RefreshCw } from 'lucide-react'
import { LoadingSpinner } from '@/components/ui/GlassCard'
import { useWalletPortfolio } from '@/hooks/useWalletPortfolio'
import { getChainLabel } from '@/config/chains'
import { t } from '@/lib/i18n'

import type { WalletChainNamespace } from '@/types'

interface WalletPortfolioProps {
  address: string
  chainIds?: number[]
  namespace?: WalletChainNamespace
  lang: string
}

function formatAmount(value: string) {
  const num = Number(value)
  if (!Number.isFinite(num)) return value
  if (num === 0) return '0'
  if (num < 0.0001) return '<0.0001'
  if (num < 1) return num.toFixed(4)
  return num.toLocaleString(undefined, { maximumFractionDigits: 4 })
}

export function WalletPortfolio({ address, chainIds, namespace = 'eip155', lang }: WalletPortfolioProps) {
  const { groups, loading, error, refresh } = useWalletPortfolio(address, chainIds, namespace)

  const stableTotal = groups
    .flatMap((g) => g.assets)
    .filter((a) => a.kind === 'stable')
    .reduce((sum, a) => sum + Number(a.formatted), 0)

  return (
    <div className="wallet-portfolio">
      <div className="wallet-portfolio-head">
        <div>
          <p className="label-xs">{t('walletPortfolio', lang)}</p>
          {stableTotal > 0 && (
            <p className="wallet-portfolio-sub">
              {t('walletStablesTotal', lang)}: ~{formatAmount(String(stableTotal))} USD
            </p>
          )}
        </div>
        <button type="button" className="wallet-portfolio-refresh" onClick={() => void refresh()} disabled={loading}>
          {loading ? <LoadingSpinner size={12} /> : <RefreshCw size={12} />}
        </button>
      </div>

      {namespace === 'solana' ? (
        <p className="wallet-portfolio-meta">{t('walletNetworks', lang)}: Solana</p>
      ) : (
        chainIds &&
        chainIds.length > 0 && (
          <p className="wallet-portfolio-meta">
            {t('walletNetworks', lang)}: {chainIds.map((id) => getChainLabel(id, 'eip155')).join(', ')}
          </p>
        )
      )}

      {loading && groups.length === 0 ? (
        <div className="wallet-portfolio-empty">
          <LoadingSpinner size={18} />
          <span>{t('loadingBalances', lang)}</span>
        </div>
      ) : error ? (
        <p className="wallet-portfolio-error">{error}</p>
      ) : groups.length === 0 ? (
        <p className="wallet-portfolio-empty-text">{t('walletPortfolioEmpty', lang)}</p>
      ) : (
        <div className="wallet-portfolio-groups">
          {groups.map((group) => (
            <section key={`${group.namespace}-${group.chainId}`} className="wallet-portfolio-group">
              <h4 className="wallet-portfolio-group-title">{group.chainName}</h4>
              <ul className="wallet-portfolio-list">
                {group.assets.map((item) => (
                  <li
                    key={`${item.namespace}-${item.chainId}-${item.kind}-${item.symbol}-${item.contractAddress ?? item.mintAddress ?? 'native'}`}
                    className="wallet-portfolio-row"
                  >
                    <span className="wallet-portfolio-asset">
                      <span className="wallet-portfolio-symbol">{item.symbol}</span>
                      {item.kind === 'stable' && (
                        <span className="wallet-portfolio-badge">{t('stablecoin', lang)}</span>
                      )}
                    </span>
                    <span className="wallet-portfolio-amount">
                      {formatAmount(item.formatted)} {item.symbol}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
