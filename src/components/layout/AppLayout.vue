<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import AppSidebar from './Sidebar.vue'
import AppNavbar from './Navbar.vue'
import AppBreadcrumb from './Breadcrumb.vue'

const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

const sidebarCollapsed = computed(() => appStore.sidebarCollapsed)

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="app-layout">
    <!-- 侧边栏 -->
    <div class="app-sidebar" :class="{ collapsed: sidebarCollapsed }">
      <AppSidebar />
    </div>

    <!-- 右侧主区域 -->
    <div class="app-main">
      <!-- 顶栏 -->
      <AppNavbar @logout="handleLogout" />

      <!-- 面包屑 -->
      <AppBreadcrumb />

      <!-- 内容区域 -->
      <div class="app-content">
        <RouterView />
      </div>
    </div>
  </div>
</template>
