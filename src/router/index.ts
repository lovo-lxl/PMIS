import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LoginView from '@/views/login/index.vue'
import AppLayout from '@/components/layout/AppLayout.vue'

/** 公共路由（无需权限，不用布局） */
export const publicRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { title: '登录', hidden: true },
  },
]

/** 业务路由扁平列表（登录后按权限过滤，作为 AppLayout.children 注册） */
export const businessRoutes: RouteRecordRaw[] = [
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/dashboard/index.vue'),
    meta: { title: '仪表盘', icon: 'Odometer' },
  },
  // 系统管理
  {
    path: '/system/permissions',
    name: 'SystemPermissions',
    component: () => import('@/views/system/permissions/index.vue'),
    meta: { title: '权限管理', permission: 'system:permissions:view' },
  },
  {
    path: '/system/staff',
    name: 'SystemStaff',
    component: () => import('@/views/system/staff/index.vue'),
    meta: { title: '人员管理', permission: 'system:staff:view' },
  },
  {
    path: '/system/project',
    name: 'SystemProject',
    component: () => import('@/views/system/project/index.vue'),
    meta: { title: '项目基本情况', permission: 'system:project:view' },
  },
  // 工作任务
  {
    path: '/task/plan',
    name: 'TaskPlan',
    component: () => import('@/views/task/plan/index.vue'),
    meta: { title: '工作计划', permission: 'task:plan:view' },
  },
  {
    path: '/task/assign',
    name: 'TaskAssign',
    component: () => import('@/views/task/assign/index.vue'),
    meta: { title: '任务分派', permission: 'task:assign:view' },
  },
  {
    path: '/task/check',
    name: 'TaskCheck',
    component: () => import('@/views/task/check/index.vue'),
    meta: { title: '工作检查', permission: 'task:check:view' },
  },
  // 其他模块占位
  {
    path: '/service',
    name: 'Service',
    component: () => import('@/views/service/index.vue'),
    meta: { title: '对客服务' },
  },
  {
    path: '/collaboration',
    name: 'Collaboration',
    component: () => import('@/views/collaboration/index.vue'),
    meta: { title: '协同办公' },
  },
  {
    path: '/inventory',
    name: 'Inventory',
    component: () => import('@/views/inventory/index.vue'),
    meta: { title: '库存管理' },
  },
  {
    path: '/billing',
    name: 'Billing',
    component: () => import('@/views/billing/index.vue'),
    meta: { title: '收费管理' },
  },
  {
    path: '/engineering/inspection',
    name: 'EngineeringInspection',
    component: () => import('@/views/engineering/inspection/index.vue'),
    meta: { title: '巡检记录' },
  },
  {
    path: '/engineering/repairs',
    name: 'EngineeringRepairs',
    component: () => import('@/views/engineering/repairs/index.vue'),
    meta: { title: '报修管理' },
  },
  {
    path: '/engineering/equipment',
    name: 'EngineeringEquipment',
    component: () => import('@/views/engineering/equipment/index.vue'),
    meta: { title: '设备档案' },
  },
  {
    path: '/engineering/meter',
    name: 'EngineeringMeter',
    component: () => import('@/views/engineering/meter/index.vue'),
    meta: { title: '水电抄表' },
  },
  {
    path: '/engineering/reminder',
    name: 'EngineeringReminder',
    component: () => import('@/views/engineering/reminder/index.vue'),
    meta: { title: '年检提醒' },
  },
  {
    path: '/engineering/daily',
    name: 'EngineeringDaily',
    component: () => import('@/views/engineering/daily/index.vue'),
    meta: { title: '工程日报' },
  },
  {
    path: '/customer/owners',
    name: 'CustomerOwners',
    component: () => import('@/views/customer/owners/index.vue'),
    meta: { title: '业主信息' },
  },
  {
    path: '/customer/household',
    name: 'CustomerHousehold',
    component: () => import('@/views/customer/household/index.vue'),
    meta: { title: '一户一档' },
  },
  {
    path: '/customer/vehicles',
    name: 'CustomerVehicles',
    component: () => import('@/views/customer/vehicles/index.vue'),
    meta: { title: '车辆信息' },
  },
  {
    path: '/customer/commercial',
    name: 'CustomerCommercial',
    component: () => import('@/views/customer/commercial/index.vue'),
    meta: { title: '商户管理' },
  },
  {
    path: '/security',
    redirect: '/security/patrol',
    meta: { title: '秩序管理', hidden: true },
  },
  {
    path: '/security/patrol',
    name: 'SecurityPatrol',
    component: () => import('@/views/security/patrol/index.vue'),
    meta: { title: '巡逻记录' },
  },
  {
    path: '/security/equipment',
    name: 'SecurityEquipment',
    component: () => import('@/views/security/equipment/index.vue'),
    meta: { title: '消控设备档案' },
  },
  {
    path: '/security/daily',
    name: 'SecurityDaily',
    component: () => import('@/views/security/daily/index.vue'),
    meta: { title: '秩序日报' },
  },
  {
    path: '/training',
    name: 'Training',
    component: () => import('@/views/training/index.vue'),
    meta: { title: '学习培训' },
  },
  {
    path: '/meeting',
    name: 'Meeting',
    component: () => import('@/views/meeting/index.vue'),
    meta: { title: '会议管理' },
  },
  // 错误页面
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/error/403.vue'),
    meta: { title: '无权限', hidden: true },
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '页面不存在', hidden: true },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes: publicRoutes,
  scrollBehavior: () => ({ top: 0 }),
})

// 是否已加载动态路由
let dynamicRoutesAdded = false

// 全局前置守卫：登录校验 + 权限校验
router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore()
  const token = authStore.token

  // 登录页面直接放行
  if (to.path === '/login') {
    if (token) {
      next('/dashboard')
      return
    }
    next()
    return
  }

  // 无 token → 跳转登录
  if (!token) {
    next(`/login?redirect=${to.path}`)
    return
  }

  // 未加载动态路由 → 加载布局 + 过滤后的业务路由
  if (!dynamicRoutesAdded) {
    // 确保有用户信息（页面刷新场景）
    if (!authStore.userInfo) {
      const stored = localStorage.getItem('userInfo')
      if (stored) {
        try {
          authStore.userInfo = JSON.parse(stored)
          authStore.menus = JSON.parse(localStorage.getItem('menus') || '[]')
          authStore.permissions = JSON.parse(localStorage.getItem('permissions') || '[]')
        } catch {
          // ignore
        }
      }
      if (!authStore.userInfo) {
        authStore.logout()
        next('/login')
        return
      }
    }

    // 按权限过滤业务路由，挂到 AppLayout 的 children 中
    const filteredChildren = filterRoutesByPermission(businessRoutes, authStore.permissions)
    router.addRoute({
      path: '/',
      component: AppLayout,
      redirect: '/dashboard',
      children: filteredChildren,
    })
    dynamicRoutesAdded = true

    // 重新触发导航
    next({ ...to, replace: true })
    return
  }

  // 权限校验（仅对有 permission 的路由）
  if (to.meta?.permission) {
    const hasPermission = authStore.hasPermission(to.meta.permission as string)
    if (!hasPermission) {
      next('/403')
      return
    }
  }

  next()
})

/**
 * 根据权限过滤路由
 */
function filterRoutesByPermission(
  routes: RouteRecordRaw[],
  permissions: string[],
): RouteRecordRaw[] {
  if (permissions.includes('*')) return routes
  return routes.filter((route) => {
    const perm = route.meta?.permission as string | undefined
    if (perm) return permissions.includes(perm)
    return true
  })
}

export default router
