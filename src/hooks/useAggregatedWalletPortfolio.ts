import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  fetchWalletBalances,
  groupWalletBalances,
  mergeWalletBalances,
  type WalletAssetBalance,
} from '@/lib/walletBalances'
import { fetchSolanaBalances } from '@/lib/solanaBalances'
import type { WalletConnection } from '@/types'

function walletsKey(wallets: WalletConnection[]) {
  return wallets
    .map((w) => `${w.id}:${w.address}:${w.namespace}:${w.chains.join('.')}`)
    .sort()
    .join('|')
}

export function useAggregatedWalletPortfolio(wallets: WalletConnection[]) {
  const [balances, setBalances] = useState<WalletAssetBalance[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const connected = useMemo(() => wallets.filter((w) => w.connected), [wallets])
  const groups = useMemo(() => groupWalletBalances(balances), [balances])

  const refresh = useCallback(async () => {
    if (connected.length === 0) {
      setBalances([])
      return
    }

    setLoading(true)
    setError(null)

    try {
      const results = await Promise.allSettled(
        connected.map((wallet) =>
          wallet.namespace === 'solana'
            ? fetchSolanaBalances(wallet.address)
            : fetchWalletBalances(wallet.address as `0x${string}`, wallet.chains)
        )
      )

      const lists = results
        .filter((result): result is PromiseFulfilledResult<WalletAssetBalance[]> => result.status === 'fulfilled')
        .map((result) => result.value)

      setBalances(mergeWalletBalances(lists))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load balances')
    } finally {
      setLoading(false)
    }
  }, [walletsKey(connected)])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return {
    balances,
    groups,
    loading,
    error,
    refresh,
    walletCount: connected.length,
  }
}
