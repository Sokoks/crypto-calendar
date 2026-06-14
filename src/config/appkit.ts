import { createAppKit } from '@reown/appkit/react'
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { SolanaAdapter } from '@reown/appkit-adapter-solana/react'
import { QueryClient } from '@tanstack/react-query'
import { reconnect } from '@wagmi/core'
import { DEFAULT_CHAIN, EVM_NETWORKS, networks } from '@/config/chains'

const DEMO_PROJECT_ID = 'b56e18d47c72ab683b10814fe9495694'

export const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || DEMO_PROJECT_ID
export const isDemoProjectId = !import.meta.env.VITE_WALLETCONNECT_PROJECT_ID

export { networks, DEFAULT_CHAIN as defaultNetwork }

export const wagmiAdapter = new WagmiAdapter({
  networks: EVM_NETWORKS,
  projectId,
  ssr: false,
})

export const solanaAdapter = new SolanaAdapter({
  registerWalletStandard: true,
})

export const queryClient = new QueryClient()
export const wagmiConfig = wagmiAdapter.wagmiConfig

let appKitReady = false

function buildMetadata() {
  const origin = window.location.origin
  return {
    name: 'Ghost Notes',
    description: 'Crypto P&L calendar and trading notes',
    url: origin,
    icons: ['https://avatars.githubusercontent.com/u/179229932'],
  }
}

export function initAppKit() {
  if (appKitReady || typeof window === 'undefined') return

  createAppKit({
    adapters: [wagmiAdapter, solanaAdapter],
    networks,
    projectId,
    metadata: buildMetadata(),
    defaultNetwork: DEFAULT_CHAIN,
    defaultAccountTypes: {
      eip155: 'eoa',
      solana: 'eoa',
    },
    themeMode: 'dark',
    themeVariables: {
      '--w3m-accent': '#00F5A0',
      '--w3m-border-radius-master': '12px',
    },
    features: {
      analytics: false,
      headless: false,
    },
    enableEIP6963: true,
    enableCoinbase: true,
    enableInjected: true,
    enableWalletConnect: true,
    experimental_preferUniversalLinks: true,
  })

  void reconnect(wagmiConfig)
  appKitReady = true
}
