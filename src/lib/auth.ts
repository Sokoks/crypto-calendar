import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import type { User } from '@/types'
import {
  getAppData,
  saveAppData,
  setCurrentUserId,
  getCurrentUserId,
  isNicknameTaken,
  findUserByNickname,
} from './storage'
import {
  fetchProfileByNickname,
  isNicknameTakenInSupabase,
  isSupabaseEnabled,
  upsertProfile,
  updateProfileFields,
} from './supabase'

async function isNicknameUnavailable(nickname: string, excludeUserId?: string): Promise<boolean> {
  if (isNicknameTaken(nickname, excludeUserId)) return true
  if (isSupabaseEnabled) return isNicknameTakenInSupabase(nickname, excludeUserId)
  return false
}

export async function registerUser(
  nickname: string,
  password: string
): Promise<{ success: boolean; error?: string; user?: User }> {
  if (nickname.length < 3) {
    return { success: false, error: 'nicknameTooShort' }
  }
  if (password.length < 8) {
    return { success: false, error: 'passwordTooShort' }
  }
  if (await isNicknameUnavailable(nickname)) {
    return { success: false, error: 'nicknameTaken' }
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user: User = {
    id: uuidv4(),
    nickname,
    passwordHash,
    avatar: '🚀',
    isPublic: true,
    createdAt: new Date().toISOString(),
  }

  const data = getAppData()
  data.users.push(user)
  saveAppData(data)
  setCurrentUserId(user.id)

  if (isSupabaseEnabled) {
    await upsertProfile(user)
  }

  return { success: true, user }
}

export async function loginUser(
  nickname: string,
  password: string
): Promise<{ success: boolean; error?: string; user?: User }> {
  let user = findUserByNickname(nickname)

  if (!user && isSupabaseEnabled) {
    const remoteUser = await fetchProfileByNickname(nickname)
    if (remoteUser) {
      const data = getAppData()
      const existingIdx = data.users.findIndex((u) => u.id === remoteUser.id)
      if (existingIdx >= 0) data.users[existingIdx] = remoteUser
      else data.users.push(remoteUser)
      saveAppData(data)
      user = remoteUser
    }
  }

  if (!user) {
    return { success: false, error: 'invalidCredentials' }
  }

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) {
    return { success: false, error: 'invalidCredentials' }
  }

  setCurrentUserId(user.id)
  return { success: true, user }
}

export function logoutUser() {
  setCurrentUserId(null)
}

export function getCurrentUser(): User | null {
  const id = getCurrentUserId()
  if (!id) return null
  const data = getAppData()
  return data.users.find((u) => u.id === id) || null
}

export async function changePassword(
  userId: string,
  oldPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  if (newPassword.length < 8) {
    return { success: false, error: 'passwordTooShort' }
  }

  const data = getAppData()
  const user = data.users.find((u) => u.id === userId)
  if (!user) return { success: false, error: 'userNotFound' }

  const valid = await bcrypt.compare(oldPassword, user.passwordHash)
  if (!valid) return { success: false, error: 'wrongPassword' }

  user.passwordHash = await bcrypt.hash(newPassword, 10)
  saveAppData(data)
  if (isSupabaseEnabled) {
    await updateProfileFields(userId, { passwordHash: user.passwordHash })
  }
  return { success: true }
}

export async function changeNickname(
  userId: string,
  newNickname: string
): Promise<{ success: boolean; error?: string }> {
  if (newNickname.length < 3) {
    return { success: false, error: 'nicknameTooShort' }
  }
  if (await isNicknameUnavailable(newNickname, userId)) {
    return { success: false, error: 'nicknameTaken' }
  }

  const data = getAppData()
  const user = data.users.find((u) => u.id === userId)
  if (!user) return { success: false, error: 'userNotFound' }

  user.nickname = newNickname
  saveAppData(data)
  if (isSupabaseEnabled) {
    await updateProfileFields(userId, { nickname: newNickname })
  }
  return { success: true }
}

export function updateUserProfile(
  userId: string,
  updates: Partial<Pick<User, 'avatar' | 'isPublic'>>
) {
  const data = getAppData()
  const user = data.users.find((u) => u.id === userId)
  if (!user) return
  Object.assign(user, updates)
  saveAppData(data)
  if (isSupabaseEnabled) {
    void updateProfileFields(userId, updates)
  }
}

export async function checkNicknameAvailable(
  nickname: string
): Promise<boolean> {
  await new Promise((r) => setTimeout(r, 300))
  return !(await isNicknameUnavailable(nickname))
}
