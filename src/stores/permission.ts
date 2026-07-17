import { defineStore } from 'pinia'
import { ref } from 'vue'

export const usePermissionStore = defineStore('permission', () => {
  /** 已加载的动态路由路径 */
  const loadedRoutes = ref<string[]>([])

  /** 记录已加载的路由 */
  function addLoadedRoute(path: string) {
    if (!loadedRoutes.value.includes(path)) {
      loadedRoutes.value.push(path)
    }
  }

  /** 重置路由记录 */
  function reset() {
    loadedRoutes.value = []
  }

  return { loadedRoutes, addLoadedRoute, reset }
})
