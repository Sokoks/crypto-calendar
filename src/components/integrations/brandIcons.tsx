import type { ComponentType } from 'react'
import type { IconStyle } from '@/types'
import {
  ExchangeBinance,
  ExchangeBybit,
  ExchangeBitget,
  ExchangeGateIo,
  ExchangeKucoin,
  ExchangeOkx,
  WalletCoinbase,
  WalletLedger,
  WalletMetamask,
  WalletPhantom,
  WalletRainbow,
  WalletTrezor,
  WalletTrust,
  WalletWalletConnect,
} from '@web3icons/react'

type BrandIconProps = {
  size?: number | string
  variant?: 'branded' | 'mono' | 'background'
  className?: string
}

type BrandIconComponent = ComponentType<BrandIconProps>

function ExchangeHuobi({ size = 24, className }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden>
      <path
        fill="#2B6AFF"
        d="M12 2.5c-1.8 3.6-4.8 5.8-4.8 9.2a4.8 4.8 0 1 0 9.6 0c0-3.4-3-5.6-4.8-9.2Z"
      />
      <path
        fill="#6BA3FF"
        d="M12 7.2c-.9 2-2.2 3.2-2.2 4.8a2.2 2.2 0 1 0 4.4 0c0-1.6-1.3-2.8-2.2-4.8Z"
      />
    </svg>
  )
}

function ExchangeMexc({ size = 24, className }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden>
      <rect width="24" height="24" rx="7" fill="#0043FF" />
      <path
        fill="#fff"
        d="M6.2 17V7h2.3l2.5 5.1L13.5 7H15.8v10h-1.9v-6.1l-2.1 4.3h-1l-2.1-4.3V17H6.2Z"
      />
    </svg>
  )
}

export const EXCHANGE_BRAND_ICONS: Record<string, BrandIconComponent> = {
  Binance: ExchangeBinance,
  Bybit: ExchangeBybit,
  OKX: ExchangeOkx,
  KuCoin: ExchangeKucoin,
  'Gate.io': ExchangeGateIo,
  Bitget: ExchangeBitget,
  Huobi: ExchangeHuobi,
  MEXC: ExchangeMexc,
}

export const WALLET_BRAND_ICONS: Record<string, BrandIconComponent> = {
  MetaMask: WalletMetamask,
  Phantom: WalletPhantom,
  'Trust Wallet': WalletTrust,
  WalletConnect: WalletWalletConnect,
  'Coinbase Wallet': WalletCoinbase,
  Rainbow: WalletRainbow,
  Ledger: WalletLedger,
  Trezor: WalletTrezor,
}

export function brandIconVariant(style: IconStyle): 'branded' | 'mono' | 'background' {
  if (style === 'minimal' || style === 'mono') return 'mono'
  if (style === 'brutal' || style === 'rounded') return 'branded'
  return 'background'
}

export function BrandIcon({
  kind,
  name,
  size,
  style,
  className,
}: {
  kind: 'exchange' | 'wallet'
  name: string
  size: number
  style: IconStyle
  className?: string
}) {
  const Icon = kind === 'exchange' ? EXCHANGE_BRAND_ICONS[name] : WALLET_BRAND_ICONS[name]
  if (!Icon) return null

  const variant = kind === 'wallet' ? 'branded' : brandIconVariant(style)
  const iconSize = kind === 'wallet' ? Math.round(size * 0.88) : size

  if (Icon === ExchangeHuobi || Icon === ExchangeMexc) {
    return <Icon size={iconSize} className={className} />
  }

  return <Icon size={iconSize} variant={variant} className={className} />
}
