import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  /** 侧边栏是否折叠 */
  const sidebarCollapsed = ref(false)

  /** 全局 loading */
  const globalLoading = ref(false)

  /** 消息通知数量 */
  const notificationCount = ref(3)

  /** 切换侧边栏 */
  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  return { sidebarCollapsed, globalLoading, notificationCount, toggleSidebar }
})
