export const SOLANA_WALLET_NAMES = new Set(['Phantom'])

/** Wallets that connect via WalletConnect QR / deep link */
export const QR_WALLET_NAMES = new Set([
  'Trust Wallet',
  'WalletConnect',
  'Rainbow',
  'Coinbase Wallet',
  'Ledger',
  'Trezor',
  'MetaMask',
])

export const INJECTED_WALLET_NAMES = new Set(['MetaMask'])

export function usesQrWalletFlow(walletName: string) {
  return QR_WALLET_NAMES.has(walletName)
}

export function usesSolanaWalletFlow(walletName: string) {
  return SOLANA_WALLET_NAMES.has(walletName)
}

export function usesInjectedWalletFlow(walletName: string) {
  return INJECTED_WALLET_NAMES.has(walletName)
}
