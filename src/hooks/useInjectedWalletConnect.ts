import { useCallback } from 'react'
import { useConnect, useConnectors } from 'wagmi'
import { useAppKit } from '@reown/appkit/react'

function normalize(value?: string | null) {
  return value?.trim().toLowerCase() ?? ''
}

function findConnectorForWallet(connectors: ReturnType<typeof useConnectors>, walletName: string) {
  const target = normalize(walletName)

  const byName = connectors.find((connector) => {
    const name = normalize(connector.name)
    const id = normalize(connector.id)
    if (target === 'metamask') {
      return (
        name.includes('metamask') ||
        id.includes('metamask') ||
        id === 'io.metamask' ||
        id === 'io.metamask.mobile'
      )
    }
    if (target === 'coinbase wallet') {
      return name.includes('coinbase') || id.includes('coinbase')
    }
    if (target === 'rainbow') {
      return name.includes('rainbow') || id.includes('rainbow')
    }
    return name.includes(target) || id.includes(target.replace(/\s+/g, ''))
  })

  if (byName) return byName

  if (target === 'metamask') {
    return connectors.find((connector) => connector.type === 'injected')
  }

  return undefined
}

export function useInjectedWalletConnect() {
  const connectors = useConnectors()
  const { connectAsync } = useConnect()
  const { open } = useAppKit()

  const connectInjected = useCallback(
    async (walletName: string) => {
      const connector = findConnectorForWallet(connectors, walletName)
      if (!connector) return false

      try {
        await connectAsync({ connector })
        return true
      } catch {
        return false
      }
    },
    [connectors, connectAsync]
  )

  const connectWithAppKit = useCallback(
    (namespace: 'eip155' | 'solana' = 'eip155') => {
      void open({ view: 'Connect', namespace })
    },
    [open]
  )

  return { connectInjected, connectWithAppKit, hasInjected: Boolean(findConnectorForWallet(connectors, 'MetaMask')) }
}
