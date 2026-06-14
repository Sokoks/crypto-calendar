import { WALLETS } from '@/types'

const CONNECTOR_ALIASES: Record<string, string> = {
  metamask: 'MetaMask',
  'meta mask': 'MetaMask',
  phantom: 'Phantom',
  'trust wallet': 'Trust Wallet',
  trust: 'Trust Wallet',
  walletconnect: 'WalletConnect',
  'coinbase wallet': 'Coinbase Wallet',
  coinbase: 'Coinbase Wallet',
  rainbow: 'Rainbow',
  ledger: 'Ledger',
  trezor: 'Trezor',
}

export function mapConnectorToWalletName(connectorName?: string | null): string {
  if (!connectorName) return 'WalletConnect'

  const normalized = connectorName.trim().toLowerCase()
  const mapped = CONNECTOR_ALIASES[normalized]
  if (mapped) return mapped

  const exact = WALLETS.find((w) => w.toLowerCase() === normalized)
  if (exact) return exact

  const partial = WALLETS.find((w) => normalized.includes(w.toLowerCase()))
  if (partial) return partial

  return connectorName
}
