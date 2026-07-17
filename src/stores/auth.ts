import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo, MenuItem, LoginRequest, LoginResult } from '@/types'
import { post } from '@/utils/request'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>('')
  const userInfo = ref<UserInfo | null>(null)
  const menus = ref<MenuItem[]>([])
  const permissions = ref<string[]>([])

  const isLoggedIn = computed(() => !!token.value)
  const role = computed(() => userInfo.value?.role ?? null)

  /** 登录 */
  async function login(loginData: LoginRequest) {
    const result = await post<LoginResult>('/auth/login', loginData)
    token.value = result.token
    userInfo.value = result.userInfo
    menus.value = result.menus
    permissions.value = result.permissions

    // 持久化到 localStorage
    localStorage.setItem('token', result.token)
    localStorage.setItem('userInfo', JSON.stringify(result.userInfo))
    localStorage.setItem('menus', JSON.stringify(result.menus))
    localStorage.setItem('permissions', JSON.stringify(result.permissions))
  }

  /** 退出登录 */
  function logout() {
    token.value = ''
    userInfo.value = null
    menus.value = []
    permissions.value = []
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('menus')
    localStorage.removeItem('permissions')
  }

  /** 检查是否有某权限 */
  function hasPermission(permission: string): boolean {
    if (permissions.value.includes('*')) return true
    return permissions.value.includes(permission)
  }

  return { token, userInfo, menus, permissions, isLoggedIn, role, login, logout, hasPermission }
})
