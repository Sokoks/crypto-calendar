import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const envPath = resolve(__dirname, '../.env')
const env = Object.fromEntries(
  readFileSync(envPath, 'utf8')
    .split('\n')
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const idx = line.indexOf('=')
      return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()]
    })
)

const url = env.VITE_SUPABASE_URL
const key = env.VITE_SUPABASE_ANON_KEY
const testUserId = 'healthcheck-test-user'
const testNickname = '__healthcheck_test__'

const supabase = createClient(url, key)

function ok(label, detail = '') {
  console.log(`✓ ${label}${detail ? `: ${detail}` : ''}`)
}

function fail(label, detail = '') {
  console.log(`✗ ${label}${detail ? `: ${detail}` : ''}`)
}

console.log('Supabase health check')
console.log('URL:', url)
console.log('Key:', key?.slice(0, 20) + '...')
console.log('---')

// 1. profiles table
const profilesProbe = await supabase.from('profiles').select('id').limit(1)
if (profilesProbe.error) {
  fail('profiles table', profilesProbe.error.message)
} else {
  ok('profiles table accessible', `${profilesProbe.data?.length ?? 0} row(s) in sample`)
}

// 2. user_data table
const userDataProbe = await supabase.from('user_data').select('user_id').limit(1)
if (userDataProbe.error) {
  fail('user_data table', userDataProbe.error.message)
} else {
  ok('user_data table accessible', `${userDataProbe.data?.length ?? 0} row(s) in sample`)
}

// 3. write profile
const { error: insertProfileError } = await supabase.from('profiles').upsert({
  id: testUserId,
  nickname: testNickname,
  password_hash: 'test-hash',
  avatar: '🧪',
  is_public: false,
})
if (insertProfileError) {
  fail('profiles insert/upsert', insertProfileError.message)
} else {
  ok('profiles insert/upsert')
}

// 4. read profile back
const { data: profile, error: readProfileError } = await supabase
  .from('profiles')
  .select('id, nickname, avatar')
  .eq('id', testUserId)
  .maybeSingle()
if (readProfileError || !profile) {
  fail('profiles read', readProfileError?.message ?? 'no row returned')
} else {
  ok('profiles read', `${profile.nickname} ${profile.avatar}`)
}

// 5. write user_data
const { error: upsertDataError } = await supabase.from('user_data').upsert({
  user_id: testUserId,
  trades: [{ date: '2026-06-07', entries: [] }],
  exchanges: [],
  wallets: [],
  settings: { language: 'ru' },
  updated_at: new Date().toISOString(),
})
if (upsertDataError) {
  fail('user_data upsert', upsertDataError.message)
} else {
  ok('user_data upsert')
}

// 6. read user_data back
const { data: userData, error: readDataError } = await supabase
  .from('user_data')
  .select('trades, settings')
  .eq('user_id', testUserId)
  .maybeSingle()
if (readDataError || !userData) {
  fail('user_data read', readDataError?.message ?? 'no row returned')
} else {
  ok('user_data read', `${userData.trades?.length ?? 0} trade day(s)`)
}

// 7. cleanup
await supabase.from('user_data').delete().eq('user_id', testUserId)
await supabase.from('profiles').delete().eq('id', testUserId)
ok('cleanup test rows')

// 8. count real users
const { count, error: countError } = await supabase
  .from('profiles')
  .select('*', { count: 'exact', head: true })
if (countError) {
  fail('profiles count', countError.message)
} else {
  ok('profiles in database', String(count ?? 0))
}

console.log('---')
console.log('Done')
