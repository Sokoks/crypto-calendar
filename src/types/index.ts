export interface TradeEntry {
  id: string
  amount: number
  asset: string
  exchange: string
  note: string
  createdAt: string
}

export interface DayData {
  date: string
  entries: TradeEntry[]
}

export interface User {
  id: string
  nickname: string
  passwordHash: string
  avatar: string
  isPublic: boolean
  createdAt: string
}

export interface ExchangeConnection {
  id: string
  exchange: string
  apiKey: string
  secretKey: string
  connected: boolean
  lastSync: string | null
}

export type WalletChainNamespace = 'eip155' | 'solana'

export interface WalletConnection {
  id: string
  name: string
  address: string
  type: string
  connected: boolean
  lastSync: string | null
  namespace: WalletChainNamespace
  chains: number[]
}

export interface LeaderboardEntry {
  userId: string
  nickname: string
  avatar: string
  pnl: number
  volume: number
  winRate: number
  tradingDays: number
}

export type PeriodFilter = 'day' | 'week' | 'month' | 'year' | 'all'
export type LeaderboardSort = 'pnl' | 'volume' | 'winRate'

export type BackgroundTheme = 'default' | 'darker' | 'oled' | 'slate' | 'midnight' | 'warm' | 'cyber'
export type PanelStyle = 'glass' | 'solid' | 'outline'
export type BorderRadiusPreset = 'sharp' | 'default' | 'round'
export type IconStyle = 'default' | 'minimal' | 'colorful' | 'mono' | 'rounded' | 'neon' | 'flat' | 'brutal'
export type NavIconWeight = 'thin' | 'regular' | 'bold'
export type NavIconStyle = 'line' | 'soft' | 'filled'
export type AccentStyle = 'glow' | 'flat' | 'outline'
export type PnlDisplayStyle = 'plain' | 'pill' | 'underline'

export interface AppSettings {
  language: string
  currency: string
  accentColor: string
  backgroundTheme: BackgroundTheme
  panelStyle: PanelStyle
  borderRadius: BorderRadiusPreset
  glassIntensity: number
  surfaceContrast: number
  backgroundGlow: number
  glowIntensity: number
  fontScale: number
  uiDensity: number
  animationsEnabled: boolean
  compactMode: boolean
  monoFont: 'jetbrains' | 'fira' | 'ibm'
  accentStyle: AccentStyle
  pnlDisplayStyle: PnlDisplayStyle
  dayIconStyle: IconStyle
  exchangeIconStyle: IconStyle
  assetIconStyle: IconStyle
  iconSize: number
  navIconSize: number
  navIconWeight: NavIconWeight
  navIconStyle: NavIconStyle
  notifications: {
    sync: boolean
    dailyReminder: boolean
    leaderboard: boolean
  }
  autoSync: boolean
  hideWalletBalance: boolean
  twoFactorEnabled: boolean
  twoFactorSecret: string
}

export interface Session {
  id: string
  device: string
  lastActive: string
  current: boolean
}

export interface AppData {
  users: User[]
  trades: Record<string, DayData[]>
  exchanges: Record<string, ExchangeConnection[]>
  wallets: Record<string, WalletConnection[]>
  leaderboard: LeaderboardEntry[]
}

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'ru',
  currency: 'USD',
  accentColor: '#00F5A0',
  backgroundTheme: 'default',
  panelStyle: 'glass',
  borderRadius: 'default',
  glassIntensity: 12,
  surfaceContrast: 70,
  backgroundGlow: 60,
  glowIntensity: 24,
  fontScale: 100,
  uiDensity: 100,
  animationsEnabled: true,
  compactMode: false,
  monoFont: 'jetbrains',
  accentStyle: 'glow',
  pnlDisplayStyle: 'plain',
  dayIconStyle: 'default',
  exchangeIconStyle: 'default',
  assetIconStyle: 'default',
  iconSize: 24,
  navIconSize: 22,
  navIconWeight: 'regular',
  navIconStyle: 'soft',
  notifications: {
    sync: true,
    dailyReminder: true,
    leaderboard: true,
  },
  autoSync: false,
  hideWalletBalance: false,
  twoFactorEnabled: false,
  twoFactorSecret: '',
}

export const ASSETS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'DOGE', 'ADA', 'AVAX', 'DOT', 'MATIC'] as const
export const EXCHANGES = ['Binance', 'Bybit', 'OKX', 'KuCoin', 'Gate.io', 'Bitget', 'Huobi', 'MEXC'] as const
export const WALLETS = ['MetaMask', 'Phantom', 'Trust Wallet', 'WalletConnect', 'Coinbase Wallet', 'Rainbow', 'Ledger', 'Trezor'] as const
export const AVATARS = ['🚀', '💎', '🐋', '🦊', '🐂', '🐻', '⚡', '🔥', '💰', '🎯', '🏆', '👑', '🌙', '☀️', '🎲', '🃏'] as const
