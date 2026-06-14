import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { AppSettings, DayData, ExchangeConnection, User, WalletConnection } from '@/types'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY)

let client: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseEnabled) return null
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_KEY)
  }
  return client
}

export interface UserCloudData {
  trades: DayData[]
  exchanges: ExchangeConnection[]
  wallets: WalletConnection[]
  settings: AppSettings | null
}

export async function checkSupabaseConnection(): Promise<boolean> {
  const supabase = getSupabaseClient()
  if (!supabase) return false

  const { error } = await supabase.from('profiles').select('id').limit(1)
  return !error
}

export async function fetchProfileByNickname(nickname: string): Promise<User | null> {
  const supabase = getSupabaseClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('id, nickname, password_hash, avatar, is_public, created_at')
    .ilike('nickname', nickname)
    .maybeSingle()

  if (error || !data) return null

  return {
    id: data.id,
    nickname: data.nickname,
    passwordHash: data.password_hash,
    avatar: data.avatar,
    isPublic: data.is_public,
    createdAt: data.created_at,
  }
}

export async function isNicknameTakenInSupabase(
  nickname: string,
  excludeUserId?: string
): Promise<boolean> {
  const supabase = getSupabaseClient()
  if (!supabase) return false

  let query = supabase.from('profiles').select('id').ilike('nickname', nickname)
  if (excludeUserId) query = query.neq('id', excludeUserId)

  const { data, error } = await query
  if (error) return false
  return (data?.length ?? 0) > 0
}

export async function upsertProfile(user: User): Promise<boolean> {
  const supabase = getSupabaseClient()
  if (!supabase) return false

  const { error } = await supabase.from('profiles').upsert({
    id: user.id,
    nickname: user.nickname,
    password_hash: user.passwordHash,
    avatar: user.avatar,
    is_public: user.isPublic,
    created_at: user.createdAt,
  })

  return !error
}

export async function updateProfileFields(
  userId: string,
  updates: Partial<Pick<User, 'nickname' | 'passwordHash' | 'avatar' | 'isPublic'>>
): Promise<boolean> {
  const supabase = getSupabaseClient()
  if (!supabase) return false

  const payload: Record<string, unknown> = {}
  if (updates.nickname !== undefined) payload.nickname = updates.nickname
  if (updates.passwordHash !== undefined) payload.password_hash = updates.passwordHash
  if (updates.avatar !== undefined) payload.avatar = updates.avatar
  if (updates.isPublic !== undefined) payload.is_public = updates.isPublic

  const { error } = await supabase.from('profiles').update(payload).eq('id', userId)
  return !error
}

export async function loadFromSupabase(userId: string): Promise<UserCloudData | null> {
  const supabase = getSupabaseClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('user_data')
    .select('trades, exchanges, wallets, settings')
    .eq('user_id', userId)
    .maybeSingle()

  if (error || !data) return null

  return {
    trades: (data.trades as DayData[]) ?? [],
    exchanges: (data.exchanges as ExchangeConnection[]) ?? [],
    wallets: (data.wallets as WalletConnection[]) ?? [],
    settings: (data.settings as AppSettings | null) ?? null,
  }
}

export async function syncToSupabase(userId: string, data: UserCloudData): Promise<boolean> {
  const supabase = getSupabaseClient()
  if (!supabase) return false

  const { error } = await supabase.from('user_data').upsert({
    user_id: userId,
    trades: data.trades,
    exchanges: data.exchanges,
    wallets: data.wallets,
    settings: data.settings,
    updated_at: new Date().toISOString(),
  })

  return !error
}
