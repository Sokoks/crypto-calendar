import { useEffect, useMemo, useRef } from 'react'
import { useAppKitAccount, useWalletInfo } from '@reown/appkit/react'
import { useData } from '@/contexts/DataContext'
import { mapConnectorToWalletName } from '@/lib/walletNames'

export function SolanaWalletSync() {
  const { address, isConnected } = useAppKitAccount({ namespace: 'solana' })
  const { walletInfo } = useWalletInfo('solana')
  const { wallets, connectWallet } = useData()
  const prevAddress = useRef<string | undefined>(undefined)
  const syncing = useRef(false)

  const walletName = useMemo(
    () => mapConnectorToWalletName(walletInfo?.name),
    [walletInfo?.name]
  )

  useEffect(() => {
    if (syncing.current) return

    if (isConnected && address) {
      const existing = wallets.find(
        (w) =>
          w.connected &&
          w.namespace === 'solana' &&
          w.address === address
      )

      if (existing?.name === walletName) {
        prevAddress.current = address
        return
      }

      syncing.current = true
      void connectWallet(walletName, address, [], 'solana').finally(() => {
        syncing.current = false
      })
      prevAddress.current = address
      return
    }

    if (prevAddress.current) {
      prevAddress.current = undefined
    }
  }, [isConnected, address, walletName, wallets, connectWallet])

  return null
}
