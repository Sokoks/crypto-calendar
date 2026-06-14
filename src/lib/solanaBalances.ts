import { Connection, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js'
import { getAssociatedTokenAddress, getAccount } from '@solana/spl-token'
import { SOLANA_MAINNET_ID, SOLANA_RPC_URL, SOLANA_STABLECOINS } from '@/config/solana'
import type { WalletAssetBalance } from '@/lib/walletBalances'

const SOLANA_CHAIN_NAME = 'Solana'

export async function fetchSolanaBalances(address: string): Promise<WalletAssetBalance[]> {
  const connection = new Connection(SOLANA_RPC_URL, 'confirmed')
  const owner = new PublicKey(address)
  const balances: WalletAssetBalance[] = []

  const lamports = await connection.getBalance(owner)
  if (lamports > 0) {
    balances.push({
      namespace: 'solana',
      chainId: SOLANA_MAINNET_ID,
      chainName: SOLANA_CHAIN_NAME,
      symbol: 'SOL',
      name: 'Solana',
      kind: 'native',
      decimals: 9,
      raw: lamports.toString(),
      formatted: String(lamports / LAMPORTS_PER_SOL),
    })
  }

  const stableTasks = SOLANA_STABLECOINS.map(async (token) => {
    try {
      const mint = new PublicKey(token.mint)
      const ata = await getAssociatedTokenAddress(mint, owner)
      const account = await getAccount(connection, ata)
      if (account.amount === 0n) return null

      const formatted = (Number(account.amount) / 10 ** token.decimals).toString()
      return {
        namespace: 'solana' as const,
        chainId: SOLANA_MAINNET_ID,
        chainName: SOLANA_CHAIN_NAME,
        symbol: token.symbol,
        name: token.name,
        kind: 'stable' as const,
        decimals: token.decimals,
        raw: account.amount.toString(),
        formatted,
        mintAddress: token.mint,
      }
    } catch {
      return null
    }
  })

  const stableResults = await Promise.allSettled(stableTasks)
  for (const result of stableResults) {
    if (result.status === 'fulfilled' && result.value) {
      balances.push(result.value)
    }
  }

  return balances.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'native' ? -1 : 1
    return Number(b.formatted) - Number(a.formatted)
  })
}
