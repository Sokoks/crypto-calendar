import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Copy, ExternalLink, RefreshCw, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/GlassCard'
import { IntegrationLogo } from '@/components/integrations/IntegrationLogo'
import { useWalletConnectUri } from '@/hooks/useWalletConnectUri'
import { openWalletWithUri } from '@/lib/walletDeepLinks'
import { t } from '@/lib/i18n'

interface WalletConnectAssistProps {
  walletName: string
  lang: string
  onCancel?: () => void
}

export function WalletConnectAssist({ walletName, lang, onCancel }: WalletConnectAssistProps) {
  const { uri, error, loading, ready, start, reset } = useWalletConnectUri()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    reset()
    setCopied(false)
  }, [walletName, reset])

  useEffect(() => {
    if (!ready) return
    void start()
  }, [walletName, ready, start])

  const handleCopy = async () => {
    if (!uri) return
    await navigator.clipboard.writeText(uri)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const handleOpenWallet = () => {
    if (!uri) return
    openWalletWithUri(walletName, uri)
  }

  return (
    <div className="wc-assist">
      <div className="wc-assist-head">
        <IntegrationLogo kind="wallet" name={walletName} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="wc-assist-lead">{t('walletConnectAssistLead', lang)}</p>
          {onCancel && (
            <button type="button" className="wc-assist-cancel" onClick={onCancel}>
              <X size={12} />
              {t('cancel', lang)}
            </button>
          )}
        </div>
      </div>

      <ol className="wc-assist-steps">
        <li>{t('walletConnectStep1', lang)}</li>
        <li>{t('walletConnectStep2', lang).replace('{wallet}', walletName)}</li>
        <li>{t('walletConnectStep3', lang)}</li>
      </ol>

      <p className="wc-assist-warn">{t('walletConnectCameraWarn', lang)}</p>
      <p className="wc-assist-note">{t('walletMultiChainHint', lang)}</p>

      <div className="wc-assist-qr-wrap">
        {!ready ? (
          <div className="wc-assist-qr-loading">
            <LoadingSpinner size={28} />
            <span>{t('loading', lang)}</span>
          </div>
        ) : loading && !uri ? (
          <div className="wc-assist-qr-loading">
            <LoadingSpinner size={28} />
            <span>{t('loading', lang)}</span>
          </div>
        ) : uri ? (
          <div className="plug-qr-frame wc-assist-qr">
            <QRCodeSVG value={uri} size={220} level="L" includeMargin />
          </div>
        ) : (
          <div className="wc-assist-qr-loading">
            <p className="text-sm text-[var(--text-2)] text-center">
              {error ?? t('walletConnectFailed', lang)}
            </p>
            <Button variant="secondary" size="sm" onClick={() => void start()}>
              <RefreshCw size={14} />
              {t('retry', lang)}
            </Button>
          </div>
        )}
      </div>

      <div className="wc-assist-actions">
        <Button className="w-full" onClick={handleOpenWallet} disabled={!uri}>
          <ExternalLink size={14} />
          {t('openInWallet', lang).replace('{wallet}', walletName)}
        </Button>
        <Button variant="secondary" className="w-full" onClick={() => void handleCopy()} disabled={!uri}>
          <Copy size={14} />
          {copied ? t('copied', lang) : t('copyWalletLink', lang)}
        </Button>
      </div>

      <p className="wc-assist-hint">{t('walletConnectPasteHint', lang).replace('{wallet}', walletName)}</p>
    </div>
  )
}
