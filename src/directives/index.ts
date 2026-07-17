import type { App, Directive } from 'vue'
import { useAuthStore } from '@/stores/auth'

/**
 * v-permission 自定义指令
 * 用法：<el-button v-permission="'system:staff:add'">新增人员</el-button>
 * 用法：<el-button v-permission="['system:staff:add', 'system:staff:edit']">操作</el-button>
 */
const permissionDirective: Directive<HTMLElement, string | string[]> = {
  mounted(el, binding) {
    const authStore = useAuthStore()
    const { value } = binding

    // 超级管理员有 * 权限，不拦截
    if (authStore.permissions.includes('*')) return

    if (!value) {
      el.style.display = 'none'
      return
    }

    const requiredPermissions = Array.isArray(value) ? value : [value]
    const hasPermission = requiredPermissions.some((perm) => authStore.hasPermission(perm))

    if (!hasPermission) {
      el.style.display = 'none'
    }
  },
}

export function setupDirectives(app: App) {
  app.directive('permission', permissionDirective)
}
