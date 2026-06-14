import { useAppKit, useAppKitAccount, useDisconnect as useAppKitDisconnect } from '@reown/appkit/react'
import { useAccount, useDisconnect } from 'wagmi'

export function useWeb3Wallet() {
  const { open } = useAppKit()
  const evmAccount = useAppKitAccount({ namespace: 'eip155' })
  const solanaAccount = useAppKitAccount({ namespace: 'solana' })
  const { address: wagmiAddress, isConnected: wagmiConnected, connector } = useAccount()
  const { disconnect: disconnectWagmi, isPending: isDisconnectingWagmi } = useDisconnect()
  const { disconnect: disconnectAppKit } = useAppKitDisconnect()

  const connectEvm = () => open({ namespace: 'eip155' })
  const connectSolana = () => open({ namespace: 'solana' })
  const connect = (namespace: 'eip155' | 'solana' = 'eip155') => open({ namespace })

  const disconnectEvm = () => {
    disconnectWagmi()
    void disconnectAppKit({ namespace: 'eip155' })
  }

  const disconnectSolana = () => void disconnectAppKit({ namespace: 'solana' })

  const disconnect = (namespace?: 'eip155' | 'solana') => {
    if (namespace === 'solana') {
      disconnectSolana()
      return
    }
    if (namespace === 'eip155') {
      disconnectEvm()
      return
    }
    disconnectEvm()
    disconnectSolana()
  }

  return {
    connect,
    connectEvm,
    connectSolana,
    connectWallet: connectEvm,
    disconnect,
    disconnectEvm,
    disconnectSolana,
    isDisconnecting: isDisconnectingWagmi,
    address: wagmiAddress ?? evmAccount.address,
    isConnected: wagmiConnected || evmAccount.isConnected,
    connectorName: connector?.name ?? null,
    evm: {
      address: wagmiAddress ?? evmAccount.address,
      isConnected: wagmiConnected || evmAccount.isConnected,
    },
    solana: {
      address: solanaAccount.address,
      isConnected: solanaAccount.isConnected,
    },
  }
}
