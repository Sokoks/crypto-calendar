import { useSettings } from '@/contexts/SettingsContext'
import { BrandIcon } from '@/components/integrations/brandIcons'
import { cn } from '@/lib/utils'

const EXCHANGE_COLORS: Record<string, string> = {
  Binance: '#F0B90B',
  Bybit: '#F7A600',
  OKX: '#FFFFFF',
  KuCoin: '#23AF91',
  'Gate.io': '#17E6A1',
  Bitget: '#00F0FF',
  Huobi: '#2B6AFF',
  MEXC: '#0043FF',
}

function shellStyle(style: string, color: string) {
  if (style === 'neon') {
    return {
      background: `${color}18`,
      border: `1px solid ${color}55`,
      boxShadow: `0 0 18px ${color}55`,
      borderRadius: '12px',
    }
  }
  if (style === 'brutal') {
    return {
      background: '#050608',
      border: `2px solid ${color}`,
      borderRadius: '2px',
    }
  }
  if (style === 'minimal') {
    return {
      background: 'transparent',
      border: '1px solid var(--border)',
      borderRadius: '8px',
    }
  }
  if (style === 'mono') {
    return {
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid var(--border)',
      borderRadius: '8px',
    }
  }
  if (style === 'rounded') {
    return {
      background: `${color}14`,
      border: `1px solid ${color}40`,
      borderRadius: '50%',
    }
  }
  if (style === 'colorful') {
    return {
      background: `linear-gradient(145deg, ${color}30, ${color}10)`,
      border: `1px solid ${color}44`,
      borderRadius: '12px',
      boxShadow: `0 4px 16px ${color}22`,
    }
  }
  return undefined
}

interface IntegrationLogoProps {
  kind: 'exchange' | 'wallet'
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function IntegrationLogo({ kind, name, size = 'md', className }: IntegrationLogoProps) {
  const { settings } = useSettings()
  const style = settings.exchangeIconStyle
  const base = settings.iconSize
  const dim = size === 'lg' ? Math.round(base * 1.55) : size === 'sm' ? Math.round(base * 0.72) : Math.round(base * 1.15)
  const color = EXCHANGE_COLORS[name] || '#8892A4'

  const usesBackgroundVariant = kind === 'exchange' && ['default', 'flat', 'neon', 'colorful'].includes(style)
  const shell = usesBackgroundVariant ? undefined : shellStyle(style, color)

  const walletShell =
    kind === 'wallet'
      ? style === 'brutal'
        ? { background: '#050608', border: '2px solid var(--border-light)', borderRadius: '2px' }
        : style === 'neon'
          ? { background: 'rgba(var(--accent-rgb),0.08)', border: '1px solid rgba(var(--accent-rgb),0.28)', boxShadow: '0 0 14px rgba(var(--accent-rgb),0.2)', borderRadius: '12px' }
          : style === 'minimal' || style === 'mono'
            ? { background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: '10px' }
            : style === 'rounded'
              ? { borderRadius: '50%', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)' }
              : undefined
      : undefined

  const frameStyle = kind === 'wallet' ? walletShell : shell
  const iconSize = frameStyle ? Math.round(dim * 0.72) : dim

  return (
    <div
      className={cn(
        'integration-picker-logo',
        kind === 'wallet' && 'integration-picker-logo--wallet',
        `integration-logo--${style}`,
        className,
      )}
      style={{
        width: dim,
        height: dim,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
        ...frameStyle,
      }}
    >
      <BrandIcon kind={kind} name={name} size={iconSize} style={style} className="integration-brand-icon" />
    </div>
  )
}

export function getExchangeColor(name: string) {
  return EXCHANGE_COLORS[name] || '#8892A4'
}
