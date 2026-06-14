import { useState } from 'react'
import { RefreshCw, Link2, QrCode } from 'lucide-react'
import { PageShell } from '@/components/layout/PageShell'
import { LoadingSpinner } from '@/components/ui/GlassCard'
import { StatusBadge } from '@/components/ui/PremiumUI'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Toggle } from '@/components/ui/Toggle'
import { Modal } from '@/components/ui/Modal'
import { IntegrationLogo } from '@/components/integrations/IntegrationLogo'
import { MobileWalletConnectModal } from '@/components/wallet/MobileWalletConnectModal'
import { WalletConnectAssist } from '@/components/wallet/WalletConnectAssist'
import { WalletPortfolio } from '@/components/wallet/WalletPortfolio'
import { AggregatedWalletPortfolio } from '@/components/wallet/AggregatedWalletPortfolio'
import { useData, EXCHANGES } from '@/contexts/DataContext'
import { useSettings } from '@/contexts/SettingsContext'
import { useWeb3Wallet } from '@/hooks/useWeb3Wallet'
import { useInjectedWalletConnect } from '@/hooks/useInjectedWalletConnect'
import {
  usesInjectedWalletFlow,
  usesQrWalletFlow,
  usesSolanaWalletFlow,
} from '@/config/walletProviders'
import { isDemoProjectId } from '@/config/appkit'
import { t } from '@/lib/i18n'
import { WALLETS } from '@/types'
import { shortWalletAddress, walletsCountLabel } from '@/lib/walletDisplay'
import { cn } from '@/lib/utils'

const MOBILE_DEVICE = /iPhone|iPad|iPod|Android/i.test(
  typeof navigator !== 'undefined' ? navigator.userAgent : ''
)

function PlugCell({
  name,
  kind,
  live,
  caption,
  onClick,
}: {
  name: string
  kind: 'exchange' | 'wallet'
  live: boolean
  caption: string
  onClick: () => void
}) {
  return (
    <button type="button" onClick={onClick} className={cn('plug-cell', live && 'plug-cell--live')}>
      {live && <span className="plug-cell-dot" aria-hidden />}
      <IntegrationLogo kind={kind} name={name} size="lg" />
      <span className="plug-cell-name">{name}</span>
      <span className={cn('plug-cell-cap', live && 'plug-cell-cap--live')}>{caption}</span>
    </button>
  )
}

function PlugSection({
  title,
  meta,
  action,
  children,
}: {
  title: string
  meta: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="plug-block">
      <header className="plug-block-head">
        <h2 className="plug-block-title">{title}</h2>
        {action ?? <span />}
        <span className="plug-block-meta">{meta}</span>
      </header>
      <div className="plug-matrix">{children}</div>
    </section>
  )
}

export function IntegrationsPage() {
  const { exchanges, wallets, connectExchange, disconnectExchange, disconnectWallet, syncAll, syncing } = useData()
  const { settings, updateSettings } = useSettings()
  const { connectSolana, disconnect, isDisconnecting, isConnected, address, solana } = useWeb3Wallet()
  const { connectInjected, connectWithAppKit } = useInjectedWalletConnect()
  const lang = settings.language

  const [apiKeys, setApiKeys] = useState<Record<string, { key: string; secret: string }>>({})
  const [connecting, setConnecting] = useState<string | null>(null)
  const [selectedExchange, setSelectedExchange] = useState<string | null>(null)
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null)
  const [walletQrFlow, setWalletQrFlow] = useState<string | null>(null)
  const [mobileWalletConnect, setMobileWalletConnect] = useState<string | null>(null)

  const connectedExchanges = exchanges.filter((e) => e.connected).length
  const connectedWallets = wallets.filter((w) => w.connected).length

  const handleConnectExchange = async (exchange: string) => {
    const keys = apiKeys[exchange]
    if (!keys?.key || !keys?.secret) return
    setConnecting(exchange)
    await connectExchange(exchange, keys.key, keys.secret)
    setConnecting(null)
    setSelectedExchange(null)
  }

  const handleOpenWalletConnect = (wallet = 'WalletConnect') => {
    setConnecting(wallet)
    setSelectedWallet(null)
    setMobileWalletConnect(wallet)
    window.setTimeout(() => setConnecting(null), 600)
  }

  const handleStartWallet = async (wallet: string, opts?: { closeModal?: boolean }) => {
    if (opts?.closeModal) setSelectedWallet(null)
    setConnecting(wallet)
    setWalletQrFlow(null)

    try {
      if (usesSolanaWalletFlow(wallet)) {
        connectSolana()
        return
      }

      if (usesQrWalletFlow(wallet) && (wallet !== 'MetaMask' || MOBILE_DEVICE)) {
        if (selectedWallet) {
          setWalletQrFlow(wallet)
        } else {
          setMobileWalletConnect(wallet)
        }
        return
      }

      if (usesInjectedWalletFlow(wallet)) {
        const injectedOk = await connectInjected(wallet)
        if (injectedOk) return
        connectWithAppKit('eip155')
        return
      }

      connectWithAppKit('eip155')
    } finally {
      window.setTimeout(() => setConnecting(null), 800)
    }
  }

  const handleDisconnectWallet = (
    walletId: string,
    walletAddress: string,
    namespace: 'eip155' | 'solana' = 'eip155'
  ) => {
    if (namespace === 'solana' && solana.isConnected && solana.address === walletAddress) {
      disconnect('solana')
    } else if (isConnected && address?.toLowerCase() === walletAddress.toLowerCase()) {
      disconnect('eip155')
    } else {
      disconnectWallet(walletId)
    }
    setSelectedWallet(null)
  }

  const isExchangeConnected = (name: string) => exchanges.some((e) => e.exchange === name && e.connected)
  const isWalletConnected = (name: string) => wallets.some((w) => w.name === name && w.connected)

  const selectedExchangeConn = selectedExchange
    ? exchanges.find((e) => e.exchange === selectedExchange)
    : undefined
  const selectedWalletConnections = selectedWallet
    ? wallets.filter((w) => w.name === selectedWallet && w.connected)
    : []

  return (
    <>
      <PageShell title={t('integrations', lang)}>
        <div className="plug animate-fade-up">
          <div className="plug-strip panel">
            <div className="plug-strip-item plug-strip-item--sep">
              <Button variant="secondary" size="sm" onClick={() => syncAll()} disabled={syncing}>
                {syncing ? <LoadingSpinner size={13} /> : <RefreshCw size={13} />}
                {t('syncNow', lang)}
              </Button>
            </div>
            <div className="plug-strip-item plug-strip-item--sep">
              <Toggle checked={settings.autoSync} onCheckedChange={(v) => updateSettings({ autoSync: v })} label={t('autoSync', lang)} />
            </div>
            <div className="plug-strip-item plug-strip-item--stats">
              <span className="plug-strip-stat">
                <span className="plug-strip-stat-label">{t('exchanges', lang)}</span>
                <span className="plug-strip-stat-val">{connectedExchanges}/{EXCHANGES.length}</span>
              </span>
              <span className="plug-strip-stat">
                <span className="plug-strip-stat-label">{t('wallets', lang)}</span>
                <span className="plug-strip-stat-val">{connectedWallets}/{WALLETS.length}</span>
              </span>
            </div>
          </div>

          <div className="plug-board panel">
            <PlugSection
              title={t('exchanges', lang)}
              meta={`${connectedExchanges} / ${EXCHANGES.length}`}
            >
              {EXCHANGES.map((exchange) => {
                const live = isExchangeConnected(exchange)
                return (
                  <PlugCell
                    key={exchange}
                    kind="exchange"
                    name={exchange}
                    live={live}
                    caption={live ? t('connected', lang) : t('connect', lang)}
                    onClick={() => setSelectedExchange(exchange)}
                  />
                )
              })}
            </PlugSection>

            <div className="plug-divider" role="separator" />

            <PlugSection
              title={t('wallets', lang)}
              meta={`${connectedWallets} ${t('connected', lang).toLowerCase()}`}
              action={
                <button type="button" className="plug-link" onClick={() => handleOpenWalletConnect('Trust Wallet')}>
                  <QrCode size={14} />
                  {t('connectViaQR', lang)}
                </button>
              }
            >
              {connectedWallets > 0 && (
                <div className="plug-wallet-total panel">
                  <AggregatedWalletPortfolio lang={lang} />
                </div>
              )}
              {isDemoProjectId && (
                <p className="plug-wc-notice">{t('walletConnectDemoId', lang)}</p>
              )}
              {WALLETS.map((wallet) => {
                const conns = wallets.filter((w) => w.name === wallet && w.connected)
                const live = conns.length > 0
                return (
                  <PlugCell
                    key={wallet}
                    kind="wallet"
                    name={wallet}
                    live={live}
                    caption={
                      live
                        ? conns.length > 1
                          ? walletsCountLabel(conns.length, lang)
                          : shortWalletAddress(conns[0].address)
                        : t('connect', lang)
                    }
                    onClick={() => setSelectedWallet(wallet)}
                  />
                )
              })}
            </PlugSection>
          </div>
        </div>
      </PageShell>

      <Modal
        open={!!selectedExchange}
        onOpenChange={(open) => !open && setSelectedExchange(null)}
        title={isExchangeConnected(selectedExchange || '') ? t('manageConnection', lang) : t('connectExchange', lang)}
      >
        {selectedExchange && (
          <>
            <div className="plug-modal-head">
              <IntegrationLogo kind="exchange" name={selectedExchange} size="lg" />
              <div className="min-w-0">
                <p className="plug-modal-name">{selectedExchange}</p>
                <StatusBadge
                  connected={isExchangeConnected(selectedExchange)}
                  connectedLabel={t('connected', lang)}
                  disconnectedLabel={t('disconnected', lang)}
                />
              </div>
            </div>

            {isExchangeConnected(selectedExchange) ? (
              <div className="space-y-4">
                <div className="panel p-4">
                  <p className="label-xs mb-1">{t('lastSync', lang)}</p>
                  <p className="font-mono text-sm text-[var(--text-2)]">
                    {selectedExchangeConn?.lastSync
                      ? new Date(selectedExchangeConn.lastSync).toLocaleString()
                      : '—'}
                  </p>
                </div>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => {
                    if (selectedExchangeConn) disconnectExchange(selectedExchangeConn.id)
                    setSelectedExchange(null)
                  }}
                >
                  {t('disconnect', lang)}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <Input
                  label={t('apiKey', lang)}
                  type="password"
                  value={apiKeys[selectedExchange]?.key || ''}
                  onChange={(e) =>
                    setApiKeys((p) => ({
                      ...p,
                      [selectedExchange]: { key: e.target.value, secret: p[selectedExchange]?.secret || '' },
                    }))
                  }
                />
                <Input
                  label={t('secretKey', lang)}
                  type="password"
                  value={apiKeys[selectedExchange]?.secret || ''}
                  onChange={(e) =>
                    setApiKeys((p) => ({
                      ...p,
                      [selectedExchange]: { secret: e.target.value, key: p[selectedExchange]?.key || '' },
                    }))
                  }
                />
                <Button
                  className="w-full"
                  onClick={() => handleConnectExchange(selectedExchange)}
                  disabled={connecting === selectedExchange}
                >
                  {connecting === selectedExchange ? <LoadingSpinner size={14} /> : <Link2 size={14} />}
                  {t('connect', lang)}
                </Button>
              </div>
            )}
          </>
        )}
      </Modal>

      <Modal
        open={!!selectedWallet}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedWallet(null)
            setWalletQrFlow(null)
          }
        }}
        title={
          walletQrFlow === selectedWallet
            ? t('connectViaQR', lang)
            : isWalletConnected(selectedWallet || '')
              ? t('manageConnection', lang)
              : t('connectWalletTitle', lang)
        }
      >
        {selectedWallet && (
          <>
            {walletQrFlow === selectedWallet ? (
              <WalletConnectAssist
                walletName={selectedWallet}
                lang={lang}
                onCancel={() => setWalletQrFlow(null)}
              />
            ) : (
              <>
            <div className="plug-modal-head">
              <IntegrationLogo kind="wallet" name={selectedWallet} size="lg" />
              <div className="min-w-0">
                <p className="plug-modal-name">{selectedWallet}</p>
                <StatusBadge
                  connected={isWalletConnected(selectedWallet)}
                  connectedLabel={t('connected', lang)}
                  disconnectedLabel={t('disconnected', lang)}
                />
              </div>
            </div>

            {isWalletConnected(selectedWallet) ? (
              <div className="space-y-4">
                {selectedWalletConnections.map((conn) => (
                  <div key={conn.id} className="plug-wallet-item panel p-4 space-y-4">
                    <div>
                      <p className="label-xs mb-1">{t('walletAddress', lang)}</p>
                      <p className="font-mono text-sm text-[var(--text-2)] break-all">{conn.address}</p>
                    </div>
                    <WalletPortfolio
                      address={conn.address}
                      chainIds={conn.chains ?? []}
                      namespace={conn.namespace ?? 'eip155'}
                      lang={lang}
                    />
                    {conn.lastSync && (
                      <div>
                        <p className="label-xs mb-1">{t('lastSync', lang)}</p>
                        <p className="font-mono text-sm text-[var(--text-2)]">
                          {new Date(conn.lastSync).toLocaleString()}
                        </p>
                      </div>
                    )}
                    <Button
                      variant="destructive"
                      className="w-full"
                      disabled={isDisconnecting}
                      onClick={() => handleDisconnectWallet(conn.id, conn.address, conn.namespace ?? 'eip155')}
                    >
                      {isDisconnecting ? <LoadingSpinner size={14} /> : null}
                      {t('disconnect', lang)}
                    </Button>
                  </div>
                ))}
                <Button
                  className="w-full"
                  variant="secondary"
                  onClick={() => handleStartWallet(selectedWallet)}
                  disabled={connecting === selectedWallet}
                >
                  {connecting === selectedWallet ? <LoadingSpinner size={14} /> : <Link2 size={14} />}
                  {t('addAnotherWallet', lang)}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-[var(--text-2)]">
                  {selectedWallet === 'WalletConnect'
                    ? t('scanQR', lang)
                    : selectedWallet === 'Phantom'
                      ? t('walletConnectSolanaHint', lang)
                      : t('walletConnectHint', lang).replace('{wallet}', selectedWallet)}
                </p>
                <p className="text-xs text-[var(--text-3)] leading-relaxed">{t('walletConnectTips', lang)}</p>
                <Button
                  className="w-full"
                  onClick={() => handleStartWallet(selectedWallet)}
                  disabled={connecting === selectedWallet}
                >
                  {connecting === selectedWallet ? (
                    <LoadingSpinner size={14} />
                  ) : usesQrWalletFlow(selectedWallet) ? (
                    <QrCode size={14} />
                  ) : (
                    <Link2 size={14} />
                  )}
                  {usesQrWalletFlow(selectedWallet) ? t('connectViaQR', lang) : t('connect', lang)}
                </Button>
              </div>
            )}
              </>
            )}
          </>
        )}
      </Modal>

      <MobileWalletConnectModal
        open={!!mobileWalletConnect}
        walletName={mobileWalletConnect ?? 'WalletConnect'}
        lang={lang}
        onOpenChange={(open) => !open && setMobileWalletConnect(null)}
      />
    </>
  )
}
