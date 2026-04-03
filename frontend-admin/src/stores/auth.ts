import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { LoginForm, SessionUser, UserRecord } from '@/types'
import { getRoles, getUsers } from '@/utils/mock-data'

function resolveRoleCode(user: UserRecord | SessionUser | null): string {
  if (!user) return 'USER'
  const roles = getRoles()
  const role = roles.find(item => item.id === user.roleId)
  if (role) return role.code || 'USER'
  if (user.roleId === 1) return 'SUPER_ADMIN'
  return 'USER'
}

function buildSessionUser(user: UserRecord): SessionUser {
  return {
    id: user.id ?? 0,
    username: user.username,
    nickname: user.nickname,
    avatar: 'https://picsum.photos/80/80',
    roleId: user.roleId,
    roleName: user.roleName,
    roleCode: resolveRoleCode(user),
    departmentName: user.departmentName,
    status: user.status
  }
}

function getUserPassword(user: UserRecord | undefined): string | undefined {
  if (user?.password) return user.password
  return user?.username === 'admin' ? 'admin123' : '123456'
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<SessionUser | null>(JSON.parse(localStorage.getItem('userInfo') || 'null') as SessionUser | null)

  const isLoggedIn = computed<boolean>(() => !!token.value)
  const username = computed<string>(() => userInfo.value?.username || '')
  const hasSystemAccess = computed<boolean>(() => userInfo.value?.roleCode === 'SUPER_ADMIN')

  function persistSession(info: SessionUser): void {
    token.value = `mock-jwt-token-${Date.now()}`
    userInfo.value = info
    localStorage.setItem('token', token.value)
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  function login(form: LoginForm): Promise<SessionUser> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = getUsers()
        const user = users.find(item => item.username === String(form.username).trim())
        if (!user) {
          reject(new Error('用户名或密码错误'))
          return
        }
        if (user.status !== 1) {
          reject(new Error('当前账号已被禁用，无法登录'))
          return
        }
        const password = getUserPassword(user)
        if (form.password !== password) {
          reject(new Error('用户名或密码错误'))
          return
        }

        const info = buildSessionUser(user)
        persistSession(info)
        resolve(info)
      }, 600)
    })
  }

  function syncCurrentUser(): boolean {
    if (!userInfo.value?.id) return true
    const users = getUsers()
    const latest = users.find(item => item.id === userInfo.value?.id)
    if (!latest || latest.status !== 1) {
      logout()
      return false
    }
    const info = buildSessionUser(latest)
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
    return true
  }

  function logout(): void {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  return { token, userInfo, isLoggedIn, username, hasSystemAccess, login, syncCurrentUser, logout }
})
