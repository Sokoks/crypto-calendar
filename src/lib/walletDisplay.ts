import type { WalletPortfolioGroup } from '@/lib/walletBalances'

export function shortWalletAddress(address: string) {
  if (address.startsWith('0x') && address.length > 10) {
    return `${address.slice(0, 6)}…${address.slice(-4)}`
  }
  if (address.length > 10) {
    return `${address.slice(0, 4)}…${address.slice(-4)}`
  }
  return address
}

function formatAmount(value: string | number) {
  const num = Number(value)
  if (!Number.isFinite(num)) return String(value)
  if (num === 0) return '0'
  if (num < 0.0001) return '<0.0001'
  if (num < 1) return num.toFixed(4)
  return num.toLocaleString(undefined, { maximumFractionDigits: 4 })
}

export function walletsCountLabel(count: number, lang: string) {
  if (count === 1) {
    return lang === 'ru' ? '1 кошелёк' : '1 wallet'
  }
  if (lang === 'ru') {
    const mod10 = count % 10
    const mod100 = count % 100
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
      return `${count} кошелька`
    }
    return `${count} кошельков`
  }
  return `${count} wallets`
}

export function getWalletBalanceLabel(groups: WalletPortfolioGroup[], hidden: boolean) {
  if (hidden) return '••••••'

  const assets = groups.flatMap((g) => g.assets)
  const stableTotal = assets
    .filter((a) => a.kind === 'stable')
    .reduce((sum, a) => sum + Number(a.formatted), 0)

  if (stableTotal > 0) {
    return `~${formatAmount(stableTotal)} USD`
  }

  const natives = assets
    .filter((a) => a.kind === 'native')
    .sort((a, b) => Number(b.formatted) - Number(a.formatted))

  if (natives.length > 0) {
    const top = natives[0]
    return `${formatAmount(top.formatted)} ${top.symbol}`
  }

  return '$0'
}
