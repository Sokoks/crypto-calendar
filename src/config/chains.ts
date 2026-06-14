import {
  mainnet,
  arbitrum,
  base,
  polygon,
  optimism,
  bsc,
  avalanche,
  linea,
  zkSync,
  scroll,
  mantle,
  fantom,
  gnosis,
  celo,
  blast,
  cronos,
  moonbeam,
  sei,
  solana,
  type Chain,
} from '@reown/appkit/networks'
import type { AppKitNetwork } from '@reown/appkit/networks'

export { solana }

export const SUPPORTED_EVM_CHAINS = [
  mainnet,
  arbitrum,
  base,
  polygon,
  optimism,
  bsc,
  avalanche,
  linea,
  zkSync,
  scroll,
  mantle,
  fantom,
  gnosis,
  celo,
  blast,
  cronos,
  moonbeam,
  sei,
] as const satisfies readonly Chain[]

export const EVM_NETWORKS = [...SUPPORTED_EVM_CHAINS] as [AppKitNetwork, ...AppKitNetwork[]]
export const networks = [...SUPPORTED_EVM_CHAINS, solana] as [AppKitNetwork, ...AppKitNetwork[]]

export const DEFAULT_CHAIN = mainnet

export function parseCaipChainIds(caipIds?: string[]): number[] {
  if (!caipIds?.length) return SUPPORTED_EVM_CHAINS.map((c) => c.id)
  return caipIds
    .filter((id) => id.startsWith('eip155:'))
    .map((id) => Number(id.split(':')[1]))
    .filter((id) => Number.isFinite(id))
}

export function getChainById(chainId: number) {
  return SUPPORTED_EVM_CHAINS.find((c) => c.id === chainId)
}

export function getChainLabel(chainId: number | string, namespace?: 'eip155' | 'solana') {
  if (namespace === 'solana' || chainId === solana.id) return solana.name
  if (typeof chainId === 'number') {
    return getChainById(chainId)?.name ?? `Chain ${chainId}`
  }
  return String(chainId)
}
