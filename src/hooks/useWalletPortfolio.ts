import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchWalletBalances, groupWalletBalances, type WalletAssetBalance } from '@/lib/walletBalances'
import { fetchSolanaBalances } from '@/lib/solanaBalances'
import type { WalletChainNamespace } from '@/types'

function isEvmAddress(address: string) {
  return address.startsWith('0x')
}

export function useWalletPortfolio(
  address?: string,
  chainIds?: number[],
  namespace: WalletChainNamespace = 'eip155'
) {
  const [balances, setBalances] = useState<WalletAssetBalance[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const resolvedNamespace = useMemo<WalletChainNamespace>(() => {
    if (namespace) return namespace
    if (address && !isEvmAddress(address)) return 'solana'
    return 'eip155'
  }, [address, namespace])

  const groups = useMemo(() => groupWalletBalances(balances), [balances])

  const refresh = useCallback(async () => {
    if (!address) {
      setBalances([])
      return
    }

    setLoading(true)
    setError(null)

    try {
      const next =
        resolvedNamespace === 'solana'
          ? await fetchSolanaBalances(address)
          : await fetchWalletBalances(address as `0x${string}`, chainIds)
      setBalances(next)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load balances')
    } finally {
      setLoading(false)
    }
  }, [address, chainIds?.join(','), resolvedNamespace])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { balances, groups, loading, error, refresh, namespace: resolvedNamespace }
}
