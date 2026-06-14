export const SOLANA_MAINNET_ID = '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp'
export const SOLANA_RPC_URL = 'https://api.mainnet-beta.solana.com'

export interface SolanaStablecoin {
  symbol: string
  name: string
  mint: string
  decimals: number
}

export const SOLANA_STABLECOINS: SolanaStablecoin[] = [
  {
    symbol: 'USDC',
    name: 'USD Coin',
    mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    decimals: 6,
  },
  {
    symbol: 'USDT',
    name: 'Tether USD',
    mint: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    decimals: 6,
  },
  {
    symbol: 'PYUSD',
    name: 'PayPal USD',
    mint: '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo',
    decimals: 6,
  },
]
