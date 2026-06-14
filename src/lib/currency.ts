const RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  RUB: 92.5,
  UAH: 41.2,
  BTC: 0.000015,
  ETH: 0.00028,
  USDT: 1,
  TRY: 32.1,
  CNY: 7.24,
  JPY: 156.3,
  KRW: 1385,
  AED: 3.67,
  INR: 83.5,
  PLN: 3.95,
  BRL: 5.05,
  CAD: 1.36,
  AUD: 1.53,
  CHF: 0.88,
  SGD: 1.34,
  HKD: 7.82,
  THB: 35.8,
  VND: 25400,
}

const SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  RUB: '₽',
  UAH: '₴',
  BTC: '₿',
  ETH: 'Ξ',
  USDT: '₮',
  TRY: '₺',
  CNY: '¥',
  JPY: '¥',
  KRW: '₩',
  AED: 'د.إ',
  INR: '₹',
  PLN: 'zł',
  BRL: 'R$',
  CAD: 'C$',
  AUD: 'A$',
  CHF: 'Fr',
  SGD: 'S$',
  HKD: 'HK$',
  THB: '฿',
  VND: '₫',
}

export function convertAmount(amountUsd: number, currency: string): number {
  const rate = RATES[currency] ?? 1
  return amountUsd * rate
}

export function formatSignedParts(amountUsd: number, currency: string, compact = false): {
  sign: '+' | '-' | ''
  amount: string
} {
  const converted = convertAmount(amountUsd, currency)
  const symbol = SYMBOLS[currency] ?? '$'
  const abs = Math.abs(converted)
  const sign = converted > 0 ? '+' : converted < 0 ? '-' : ''

  if (['BTC', 'ETH'].includes(currency)) {
    return { sign, amount: `${symbol}${abs.toFixed(4)}` }
  }

  if (compact) {
    if (abs >= 1_000_000) return { sign, amount: `${symbol}${(abs / 1_000_000).toFixed(1)}M` }
    if (abs >= 10_000) return { sign, amount: `${symbol}${(abs / 1_000).toFixed(0)}K` }
    if (abs >= 1_000) return { sign, amount: `${symbol}${(abs / 1_000).toFixed(1)}K` }
    return { sign, amount: `${symbol}${Math.round(abs)}` }
  }

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(abs)

  return { sign, amount: `${symbol}${formatted}` }
}

export function formatCurrency(amountUsd: number, currency: string): string {
  const { sign, amount } = formatSignedParts(amountUsd, currency, false)
  return `${sign}${amount}`
}

/** Compact format for calendar cells */
export function formatCompactCurrency(amountUsd: number, currency: string): string {
  const { sign, amount } = formatSignedParts(amountUsd, currency, true)
  return `${sign}${amount}`
}

export function getCurrencySymbol(currency: string): string {
  return SYMBOLS[currency] ?? currency
}

export const CURRENCIES = Object.keys(RATES)

export async function fetchLiveRates(): Promise<Record<string, number>> {
  try {
    const res = await fetch('/api/rates')
    if (res.ok) return await res.json()
  } catch {
    /* use static rates */
  }
  return RATES
}
