import { useMemo } from 'react'
import { useData } from '@/contexts/DataContext'
import type { WalletConnection } from '@/types'

export function useConnectedWallets(): WalletConnection[] {
  const { wallets } = useData()

  return useMemo(
    () =>
      wallets
        .filter((w) => w.connected)
        .sort((a, b) => {
          const aTime = a.lastSync ? new Date(a.lastSync).getTime() : 0
          const bTime = b.lastSync ? new Date(b.lastSync).getTime() : 0
          return bTime - aTime
        }),
    [wallets]
  )
}
