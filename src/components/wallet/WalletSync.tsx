import { useEffect, useMemo, useRef } from 'react'
import { useAccount } from 'wagmi'
import { useAppKitNetwork } from '@reown/appkit/react'
import { useData } from '@/contexts/DataContext'
import { mapConnectorToWalletName } from '@/lib/walletNames'
import { parseCaipChainIds } from '@/config/chains'

function chainsKey(chains: number[]) {
  return [...chains].sort((a, b) => a - b).join(',')
}

export function WalletSync() {
  const { address, isConnected, connector } = useAccount()
  const { approvedCaipNetworkIds } = useAppKitNetwork()
  const { wallets, connectWallet } = useData()
  const prevAddress = useRef<string | undefined>(undefined)
  const syncing = useRef(false)

  const chainIds = useMemo(
    () => parseCaipChainIds(approvedCaipNetworkIds),
    [approvedCaipNetworkIds]
  )

  useEffect(() => {
    if (syncing.current) return

    if (isConnected && address) {
      const walletName = mapConnectorToWalletName(connector?.name)
      const existing = wallets.find(
        (w) =>
          w.connected &&
          w.namespace === 'eip155' &&
          w.address.toLowerCase() === address.toLowerCase()
      )

      if (
        existing?.name === walletName &&
        chainsKey(existing.chains ?? []) === chainsKey(chainIds)
      ) {
        prevAddress.current = address
        return
      }

      syncing.current = true
      void connectWallet(walletName, address, chainIds, 'eip155').finally(() => {
        syncing.current = false
      })
      prevAddress.current = address
      return
    }

    if (prevAddress.current) {
      prevAddress.current = undefined
    }
  }, [isConnected, address, connector?.name, chainIds, wallets, connectWallet])

  return null
}
