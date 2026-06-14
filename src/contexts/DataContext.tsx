import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { DayData, TradeEntry, ExchangeConnection, WalletConnection, WalletChainNamespace } from '@/types'
import { EXCHANGES } from '@/types'
import {
  getUserTrades,
  saveUserTrades,
  getAppData,
  saveAppData,
  getSettings,
} from '@/lib/storage'
import { getDayPnL, generateMockAddress } from '@/lib/utils'
import { isSupabaseEnabled, loadFromSupabase, syncToSupabase } from '@/lib/supabase'
import { useAuth } from './AuthContext'

function addressesMatch(a: string, b: string, namespace: WalletChainNamespace) {
  if (namespace === 'solana') return a === b
  return a.toLowerCase() === b.toLowerCase()
}

function normalizeWallet(wallet: WalletConnection): WalletConnection {
  return {
    ...wallet,
    namespace: wallet.namespace ?? (wallet.address.startsWith('0x') ? 'eip155' : 'solana'),
    chains: wallet.chains ?? [],
  }
}

interface DataContextType {
  trades: DayData[]
  exchanges: ExchangeConnection[]
  wallets: WalletConnection[]
  loading: boolean
  addEntry: (date: string, entry: Omit<TradeEntry, 'id' | 'createdAt'>) => void
  deleteEntry: (date: string, entryId: string) => void
  getDayEntries: (date: string) => TradeEntry[]
  getDayTotal: (date: string) => number
  connectExchange: (exchange: string, apiKey: string, secretKey: string) => Promise<boolean>
  disconnectExchange: (id: string) => void
  connectWallet: (
    name: string,
    address?: string,
    chains?: number[],
    namespace?: WalletChainNamespace
  ) => Promise<WalletConnection>
  disconnectWallet: (id: string) => void
  syncAll: () => Promise<void>
  syncing: boolean
}

const DataContext = createContext<DataContextType | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [trades, setTrades] = useState<DayData[]>([])
  const [exchanges, setExchanges] = useState<ExchangeConnection[]>([])
  const [wallets, setWallets] = useState<WalletConnection[]>([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)

  const loadData = useCallback(async () => {
    if (!user) {
      setTrades([])
      setExchanges([])
      setWallets([])
      setLoading(false)
      return
    }

    if (isSupabaseEnabled) {
      const cloud = await loadFromSupabase(user.id)
      if (cloud) {
        setTrades(cloud.trades)
        setExchanges(cloud.exchanges)
        setWallets(cloud.wallets.map(normalizeWallet))
        saveUserTrades(user.id, cloud.trades)
        const data = getAppData()
        data.exchanges[user.id] = cloud.exchanges
        data.wallets[user.id] = cloud.wallets
        saveAppData(data)
        setLoading(false)
        return
      }
    }

    setTrades(getUserTrades(user.id))
    const data = getAppData()
    setExchanges(data.exchanges[user.id] || [])
    setWallets((data.wallets[user.id] || []).map(normalizeWallet))
    setLoading(false)
  }, [user])

  const pushToCloud = useCallback(
    (nextTrades: DayData[], nextExchanges: ExchangeConnection[], nextWallets: WalletConnection[]) => {
      if (!user || !isSupabaseEnabled) return
      void syncToSupabase(user.id, {
        trades: nextTrades,
        exchanges: nextExchanges,
        wallets: nextWallets,
        settings: getSettings(user.id),
      })
    },
    [user]
  )

  useEffect(() => {
    setLoading(true)
    loadData()
  }, [loadData])

  const persistTrades = (updated: DayData[]) => {
    if (!user) return
    setTrades(updated)
    saveUserTrades(user.id, updated)
    pushToCloud(updated, exchanges, wallets)
  }

  const persistExchanges = (updated: ExchangeConnection[]) => {
    if (!user) return
    setExchanges(updated)
    const data = getAppData()
    data.exchanges[user.id] = updated
    saveAppData(data)
    pushToCloud(trades, updated, wallets)
  }

  const persistWallets = (updated: WalletConnection[]) => {
    if (!user) return
    setWallets(updated)
    const data = getAppData()
    data.wallets[user.id] = updated
    saveAppData(data)
    pushToCloud(trades, exchanges, updated)
  }

  const addEntry = (date: string, entry: Omit<TradeEntry, 'id' | 'createdAt'>) => {
    const newEntry: TradeEntry = { ...entry, id: uuidv4(), createdAt: new Date().toISOString() }
    const updated = [...trades]
    const dayIdx = updated.findIndex((d) => d.date === date)
    if (dayIdx >= 0) {
      updated[dayIdx] = { ...updated[dayIdx], entries: [...updated[dayIdx].entries, newEntry] }
    } else {
      updated.push({ date, entries: [newEntry] })
    }
    persistTrades(updated)
  }

  const deleteEntry = (date: string, entryId: string) => {
    const updated = trades
      .map((d) =>
        d.date === date ? { ...d, entries: d.entries.filter((e) => e.id !== entryId) } : d
      )
      .filter((d) => d.entries.length > 0)
    persistTrades(updated)
  }

  const getDayEntries = (date: string) => {
    return trades.find((d) => d.date === date)?.entries || []
  }

  const getDayTotal = (date: string) => {
    return getDayPnL(getDayEntries(date))
  }

  const connectExchange = async (exchange: string, apiKey: string, secretKey: string) => {
    await new Promise((r) => setTimeout(r, 1500))
    if (!apiKey || !secretKey) return false
    const conn: ExchangeConnection = {
      id: uuidv4(),
      exchange,
      apiKey: apiKey.slice(0, 4) + '****',
      secretKey: '****',
      connected: true,
      lastSync: new Date().toISOString(),
    }
    persistExchanges([...exchanges.filter((e) => e.exchange !== exchange), conn])
    return true
  }

  const disconnectExchange = (id: string) => {
    persistExchanges(exchanges.map((e) => (e.id === id ? { ...e, connected: false } : e)))
  }

  const connectWallet = async (
    name: string,
    address?: string,
    chains?: number[],
    namespace: WalletChainNamespace = 'eip155'
  ) => {
    const resolvedAddress = address ?? generateMockAddress()
    const resolvedChains = namespace === 'eip155' && chains?.length ? chains : []
    const existing = wallets.find(
      (w) =>
        w.connected &&
        w.name === name &&
        w.namespace === namespace &&
        addressesMatch(w.address, resolvedAddress, namespace) &&
        JSON.stringify(w.chains) === JSON.stringify(resolvedChains)
    )
    if (existing) return existing

    if (!address) await new Promise((r) => setTimeout(r, 1200))

    const prior = wallets.find(
      (w) =>
        w.namespace === namespace &&
        addressesMatch(w.address, resolvedAddress, namespace)
    )
    const wallet: WalletConnection = {
      id: prior?.id ?? uuidv4(),
      name,
      address: resolvedAddress,
      type: name,
      connected: true,
      lastSync: new Date().toISOString(),
      namespace,
      chains: resolvedChains,
    }
    const others = wallets.filter(
      (w) =>
        !(
          w.namespace === namespace &&
          addressesMatch(w.address, resolvedAddress, namespace)
        )
    )
    persistWallets([...others, wallet])
    return wallet
  }

  const disconnectWallet = (id: string) => {
    persistWallets(wallets.filter((w) => w.id !== id))
  }

  const syncAll = async () => {
    setSyncing(true)
    await new Promise((r) => setTimeout(r, 1500))
    const now = new Date().toISOString()
    persistExchanges(
      exchanges.map((e) => (e.connected ? { ...e, lastSync: now } : e))
    )
    persistWallets(
      wallets.map((w) => (w.connected ? { ...w, lastSync: now } : w))
    )
    setSyncing(false)
  }

  return (
    <DataContext.Provider
      value={{
        trades,
        exchanges,
        wallets,
        loading,
        addEntry,
        deleteEntry,
        getDayEntries,
        getDayTotal,
        connectExchange,
        disconnectExchange,
        connectWallet,
        disconnectWallet,
        syncAll,
        syncing,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}

export { EXCHANGES }
