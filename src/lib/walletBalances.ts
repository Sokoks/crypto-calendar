import { getBalance, readContract } from '@wagmi/core'
import { formatUnits } from 'viem'
import { wagmiConfig } from '@/config/appkit'
import { getChainById, SUPPORTED_EVM_CHAINS } from '@/config/chains'
import { getStablecoinsForChain } from '@/config/stablecoins'

const erc20BalanceAbi = [
  {
    type: 'function',
    name: 'balanceOf',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const

export type WalletAssetKind = 'native' | 'stable'
export type WalletAssetNamespace = 'eip155' | 'solana'

export interface WalletAssetBalance {
  namespace: WalletAssetNamespace
  chainId: number | string
  chainName: string
  symbol: string
  name: string
  kind: WalletAssetKind
  decimals: number
  raw: string
  formatted: string
  contractAddress?: `0x${string}`
  mintAddress?: string
}

export interface WalletPortfolioGroup {
  namespace: WalletAssetNamespace
  chainId: number | string
  chainName: string
  assets: WalletAssetBalance[]
}

async function fetchNativeBalance(
  address: `0x${string}`,
  chain: NonNullable<ReturnType<typeof getChainById>>
): Promise<WalletAssetBalance | null> {
  const balance = await getBalance(wagmiConfig, {
    address,
    chainId: chain.id,
  })

  if (balance.value === 0n) return null

  return {
    namespace: 'eip155',
    chainId: chain.id,
    chainName: chain.name,
    symbol: chain.nativeCurrency.symbol,
    name: chain.nativeCurrency.name,
    kind: 'native',
    decimals: chain.nativeCurrency.decimals,
    raw: balance.value.toString(),
    formatted: formatUnits(balance.value, chain.nativeCurrency.decimals),
  }
}

async function fetchStableBalance(
  address: `0x${string}`,
  chain: NonNullable<ReturnType<typeof getChainById>>,
  token: ReturnType<typeof getStablecoinsForChain>[number]
): Promise<WalletAssetBalance | null> {
  const raw = await readContract(wagmiConfig, {
    address: token.address,
    abi: erc20BalanceAbi,
    functionName: 'balanceOf',
    args: [address],
    chainId: chain.id,
  })

  if (raw === 0n) return null

  return {
    namespace: 'eip155',
    chainId: chain.id,
    chainName: chain.name,
    symbol: token.symbol,
    name: token.name,
    kind: 'stable',
    decimals: token.decimals,
    raw: raw.toString(),
    formatted: formatUnits(raw, token.decimals),
    contractAddress: token.address,
  }
}

export async function fetchWalletBalances(
  address: `0x${string}`,
  chainIds?: number[]
): Promise<WalletAssetBalance[]> {
  const targets = chainIds?.length
    ? chainIds.map(getChainById).filter((c): c is NonNullable<typeof c> => Boolean(c))
    : [...SUPPORTED_EVM_CHAINS]

  const tasks: Promise<WalletAssetBalance | null>[] = []

  for (const chain of targets) {
    tasks.push(fetchNativeBalance(address, chain))

    for (const token of getStablecoinsForChain(chain.id)) {
      tasks.push(fetchStableBalance(address, chain, token))
    }
  }

  const results = await Promise.allSettled(tasks)
  const balances: WalletAssetBalance[] = []

  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) {
      balances.push(result.value)
    }
  }

  return balances.sort((a, b) => {
    if (a.chainId !== b.chainId) return a.chainName.localeCompare(b.chainName)
    if (a.kind !== b.kind) return a.kind === 'native' ? -1 : 1
    return Number(b.formatted) - Number(a.formatted)
  })
}

export function mergeWalletBalances(balancesList: WalletAssetBalance[][]): WalletAssetBalance[] {
  const map = new Map<string, WalletAssetBalance>()

  for (const balances of balancesList) {
    for (const asset of balances) {
      const key = [
        asset.namespace,
        asset.chainId,
        asset.kind,
        asset.symbol,
        asset.contractAddress ?? asset.mintAddress ?? 'native',
      ].join(':')

      const existing = map.get(key)
      if (!existing) {
        map.set(key, { ...asset })
        continue
      }

      const rawSum = BigInt(existing.raw) + BigInt(asset.raw)
      map.set(key, {
        ...existing,
        raw: rawSum.toString(),
        formatted: String(Number(existing.formatted) + Number(asset.formatted)),
      })
    }
  }

  return [...map.values()].sort((a, b) => {
    if (a.chainId !== b.chainId) return a.chainName.localeCompare(b.chainName)
    if (a.kind !== b.kind) return a.kind === 'native' ? -1 : 1
    return Number(b.formatted) - Number(a.formatted)
  })
}

export function groupWalletBalances(balances: WalletAssetBalance[]): WalletPortfolioGroup[] {
  const map = new Map<string, WalletPortfolioGroup>()

  for (const asset of balances) {
    const key = `${asset.namespace}:${asset.chainId}`
    const group = map.get(key) ?? {
      namespace: asset.namespace,
      chainId: asset.chainId,
      chainName: asset.chainName,
      assets: [],
    }
    group.assets.push(asset)
    map.set(key, group)
  }

  return [...map.values()].sort((a, b) => a.chainName.localeCompare(b.chainName))
}

// Backward-compatible alias
export type WalletChainBalance = WalletAssetBalance
