import type { AppData, AppSettings, DayData, User } from '@/types'
import { DEFAULT_SETTINGS } from '@/types'

const STORAGE_KEYS = {
  data: 'pnl_app_data',
  currentUser: 'pnl_current_user',
  settings: 'pnl_settings',
  sessions: 'pnl_sessions',
} as const

function getItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function setItem(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function getAppData(): AppData {
  return getItem<AppData>(STORAGE_KEYS.data, {
    users: [],
    trades: {},
    exchanges: {},
    wallets: {},
    leaderboard: generateMockLeaderboard(),
  })
}

export function saveAppData(data: AppData) {
  setItem(STORAGE_KEYS.data, data)
}

export function getCurrentUserId(): string | null {
  return localStorage.getItem(STORAGE_KEYS.currentUser)
}

export function setCurrentUserId(id: string | null) {
  if (id) localStorage.setItem(STORAGE_KEYS.currentUser, id)
  else localStorage.removeItem(STORAGE_KEYS.currentUser)
}

export function getSettings(userId?: string): AppSettings {
  const all = getItem<Record<string, AppSettings>>(STORAGE_KEYS.settings, {})
  if (userId && all[userId]) return { ...DEFAULT_SETTINGS, ...all[userId] }
  return { ...DEFAULT_SETTINGS }
}

export function saveSettings(userId: string, settings: AppSettings) {
  const all = getItem<Record<string, AppSettings>>(STORAGE_KEYS.settings, {})
  all[userId] = settings
  setItem(STORAGE_KEYS.settings, all)
}

export function getUserTrades(userId: string): DayData[] {
  const data = getAppData()
  return data.trades[userId] || []
}

export function saveUserTrades(userId: string, trades: DayData[]) {
  const data = getAppData()
  data.trades[userId] = trades
  saveAppData(data)
  updateLeaderboard(userId)
}

function updateLeaderboard(userId: string) {
  const data = getAppData()
  const user = data.users.find((u) => u.id === userId)
  if (!user) return

  const trades = data.trades[userId] || []
  const allEntries = trades.flatMap((d) => d.entries)
  const pnl = allEntries.reduce((s, e) => s + e.amount, 0)
  const volume = allEntries.reduce((s, e) => s + Math.abs(e.amount), 0)
  const winDays = trades.filter((d) => d.entries.reduce((s, e) => s + e.amount, 0) > 0).length
  const tradingDays = trades.filter((d) => d.entries.length > 0).length
  const winRate = tradingDays > 0 ? (winDays / tradingDays) * 100 : 0

  const entry: typeof data.leaderboard[0] = {
    userId,
    nickname: user.nickname,
    avatar: user.avatar,
    pnl,
    volume,
    winRate,
    tradingDays,
  }

  const idx = data.leaderboard.findIndex((l) => l.userId === userId)
  if (idx >= 0) data.leaderboard[idx] = entry
  else data.leaderboard.push(entry)

  saveAppData(data)
}

function generateMockLeaderboard() {
  const names = ['CryptoKing', 'MoonTrader', 'DiamondHands', 'WhaleAlert', 'BullRun', 'BearSlayer', 'DeFiMaster', 'SatoshiFan']
  const avatars = ['👑', '💎', '🐋', '🚀', '🐂', '🐻', '⚡', '🔥']
  return names.map((nickname, i) => ({
    userId: `mock-${i}`,
    nickname,
    avatar: avatars[i],
    pnl: Math.round((Math.random() - 0.3) * 50000),
    volume: Math.round(Math.random() * 200000),
    winRate: Math.round(40 + Math.random() * 40),
    tradingDays: Math.round(10 + Math.random() * 80),
  }))
}

export function exportToJSON(userId: string): string {
  const data = getAppData()
  const user = data.users.find((u) => u.id === userId)
  const trades = data.trades[userId] || []
  const settings = getSettings(userId)
  return JSON.stringify({ user: user ? { nickname: user.nickname, avatar: user.avatar } : null, trades, settings }, null, 2)
}

export function exportToCSV(userId: string): string {
  const trades = getUserTrades(userId)
  const headers = 'Date,Amount,Asset,Exchange,Note,CreatedAt'
  const rows = trades.flatMap((d) =>
    d.entries.map((e) =>
      [d.date, e.amount, e.asset, e.exchange, `"${e.note.replace(/"/g, '""')}"`, e.createdAt].join(',')
    )
  )
  return [headers, ...rows].join('\n')
}

export function importFromCSV(userId: string, csv: string): number {
  const lines = csv.trim().split('\n').slice(1)
  const trades = getUserTrades(userId)
  let imported = 0

  for (const line of lines) {
    const parts = line.match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g)
    if (!parts || parts.length < 5) continue

    const date = parts[0].replace(/"/g, '')
    const amount = parseFloat(parts[1])
    const asset = parts[2].replace(/"/g, '')
    const exchange = parts[3].replace(/"/g, '')
    const note = parts[4].replace(/^"|"$/g, '').replace(/""/g, '"')

    if (isNaN(amount)) continue

    let day = trades.find((d) => d.date === date)
    if (!day) {
      day = { date, entries: [] }
      trades.push(day)
    }
    day.entries.push({
      id: crypto.randomUUID(),
      amount,
      asset,
      exchange,
      note,
      createdAt: new Date().toISOString(),
    })
    imported++
  }

  saveUserTrades(userId, trades)
  return imported
}

export function importFromJSON(userId: string, json: string): boolean {
  try {
    const parsed = JSON.parse(json)
    if (parsed.trades && Array.isArray(parsed.trades)) {
      saveUserTrades(userId, parsed.trades)
      return true
    }
    return false
  } catch {
    return false
  }
}

export function isNicknameTaken(nickname: string, excludeUserId?: string): boolean {
  const data = getAppData()
  return data.users.some(
    (u) => u.nickname.toLowerCase() === nickname.toLowerCase() && u.id !== excludeUserId
  )
}

export function findUserByNickname(nickname: string): User | undefined {
  const data = getAppData()
  return data.users.find((u) => u.nickname.toLowerCase() === nickname.toLowerCase())
}
