import Mock from 'mockjs'
import { mockSuccess } from '../helpers'
import type { LoginResult, MenuItem, UserInfo, RoleType } from '@/types'

// 角色预设菜单
const roleMenus: Record<RoleType, MenuItem[]> = {
  super_admin: [
    { path: '/dashboard', title: '仪表盘', icon: 'Odometer' },
    {
      path: '/system',
      title: '系统管理',
      icon: 'Setting',
      children: [
        { path: '/system/permissions', title: '权限管理', permission: 'system:permissions:view' },
        { path: '/system/staff', title: '人员管理', permission: 'system:staff:view' },
        { path: '/system/project', title: '项目基本情况', permission: 'system:project:view' },
      ],
    },
    {
      path: '/task',
      title: '工作任务',
      icon: 'List',
      children: [
        { path: '/task/plan', title: '工作计划', permission: 'task:plan:view' },
        { path: '/task/assign', title: '任务分派', permission: 'task:assign:view' },
        { path: '/task/check', title: '工作检查', permission: 'task:check:view' },
      ],
    },
    { path: '/service', title: '对客服务', icon: 'Service' },
    { path: '/collaboration', title: '协同办公', icon: 'Connection' },
    {
      path: '/inventory',
      title: '库存管理',
      icon: 'Box',
      children: [],
    },
    { path: '/billing', title: '收费管理', icon: 'Money' },
    {
      path: '/engineering',
      title: '工程管理',
      icon: 'Tools',
      children: [
        { path: '/engineering/inspection', title: '巡检记录' },
        { path: '/engineering/repairs', title: '报修管理' },
        { path: '/engineering/equipment', title: '设备档案' },
        { path: '/engineering/meter', title: '水电抄表' },
        { path: '/engineering/reminder', title: '年检提醒' },
        { path: '/engineering/daily', title: '工程日报' },
      ],
    },
    {
      path: '/customer',
      title: '客服管理',
      icon: 'User',
      children: [
        { path: '/customer/owners', title: '业主信息' },
        { path: '/customer/household', title: '一户一档' },
        { path: '/customer/vehicles', title: '车辆信息' },
        { path: '/customer/commercial', title: '商户管理' },
      ],
    },
    {
      path: '/security',
      title: '秩序管理',
      icon: 'Monitor',
      children: [
        { path: '/security/patrol', title: '巡逻记录' },
        { path: '/security/equipment', title: '消控设备档案' },
        { path: '/security/daily', title: '秩序日报' },
      ],
    },
    { path: '/training', title: '学习培训', icon: 'Reading' },
    { path: '/meeting', title: '会议管理', icon: 'Calendar' },
  ],
  project_manager: [
    { path: '/dashboard', title: '仪表盘', icon: 'Odometer' },
    {
      path: '/system',
      title: '系统管理',
      icon: 'Setting',
      children: [
        { path: '/system/staff', title: '人员管理', permission: 'system:staff:view' },
        { path: '/system/project', title: '项目基本情况', permission: 'system:project:view' },
      ],
    },
    {
      path: '/task',
      title: '工作任务',
      icon: 'List',
      children: [
        { path: '/task/plan', title: '工作计划', permission: 'task:plan:view' },
        { path: '/task/assign', title: '任务分派', permission: 'task:assign:view' },
        { path: '/task/check', title: '工作检查', permission: 'task:check:view' },
      ],
    },
    { path: '/service', title: '对客服务', icon: 'Service' },
    { path: '/collaboration', title: '协同办公', icon: 'Connection' },
    {
      path: '/inventory',
      title: '库存管理',
      icon: 'Box',
      children: [],
    },
    { path: '/billing', title: '收费管理', icon: 'Money' },
    {
      path: '/engineering',
      title: '工程管理',
      icon: 'Tools',
      children: [
        { path: '/engineering/inspection', title: '巡检记录' },
        { path: '/engineering/repairs', title: '报修管理' },
        { path: '/engineering/equipment', title: '设备档案' },
        { path: '/engineering/meter', title: '水电抄表' },
        { path: '/engineering/reminder', title: '年检提醒' },
        { path: '/engineering/daily', title: '工程日报' },
      ],
    },
    {
      path: '/customer',
      title: '客服管理',
      icon: 'User',
      children: [
        { path: '/customer/owners', title: '业主信息' },
        { path: '/customer/household', title: '一户一档' },
        { path: '/customer/vehicles', title: '车辆信息' },
        { path: '/customer/commercial', title: '商户管理' },
      ],
    },
    {
      path: '/security',
      title: '秩序管理',
      icon: 'Monitor',
      children: [
        { path: '/security/patrol', title: '巡逻记录' },
        { path: '/security/equipment', title: '消控设备档案' },
        { path: '/security/daily', title: '秩序日报' },
      ],
    },
    { path: '/training', title: '学习培训', icon: 'Reading' },
    { path: '/meeting', title: '会议管理', icon: 'Calendar' },
  ],
  dept_manager: [
    { path: '/dashboard', title: '仪表盘', icon: 'Odometer' },
    {
      path: '/task',
      title: '工作任务',
      icon: 'List',
      children: [
        { path: '/task/plan', title: '工作计划', permission: 'task:plan:view' },
        { path: '/task/assign', title: '任务分派', permission: 'task:assign:view' },
        { path: '/task/check', title: '工作检查', permission: 'task:check:view' },
      ],
    },
    { path: '/service', title: '对客服务', icon: 'Service' },
    { path: '/collaboration', title: '协同办公', icon: 'Connection' },
    {
      path: '/inventory',
      title: '库存管理',
      icon: 'Box',
      children: [],
    },
    {
      path: '/engineering',
      title: '工程管理',
      icon: 'Tools',
      children: [
        { path: '/engineering/inspection', title: '巡检记录' },
        { path: '/engineering/repairs', title: '报修管理' },
        { path: '/engineering/equipment', title: '设备档案' },
        { path: '/engineering/daily', title: '工程日报' },
      ],
    },
    {
      path: '/customer',
      title: '客服管理',
      icon: 'User',
      children: [
        { path: '/customer/owners', title: '业主信息' },
        { path: '/customer/household', title: '一户一档' },
        { path: '/customer/vehicles', title: '车辆信息' },
        { path: '/customer/commercial', title: '商户管理' },
      ],
    },
    {
      path: '/security',
      title: '秩序管理',
      icon: 'Monitor',
      children: [
        { path: '/security/patrol', title: '巡逻记录' },
        { path: '/security/equipment', title: '消控设备档案' },
        { path: '/security/daily', title: '秩序日报' },
      ],
    },
    { path: '/training', title: '学习培训', icon: 'Reading' },
  ],
  employee: [
    { path: '/dashboard', title: '仪表盘', icon: 'Odometer' },
    {
      path: '/task',
      title: '工作任务',
      icon: 'List',
      children: [
        { path: '/task/assign', title: '任务分派', permission: 'task:assign:view' },
        { path: '/task/check', title: '工作检查', permission: 'task:check:view' },
      ],
    },
    { path: '/service', title: '对客服务', icon: 'Service' },
    {
      path: '/engineering',
      title: '工程管理',
      icon: 'Tools',
      children: [
        { path: '/engineering/inspection', title: '巡检记录' },
        { path: '/engineering/repairs', title: '报修管理' },
        { path: '/engineering/daily', title: '工程日报' },
      ],
    },
    {
      path: '/security',
      title: '秩序管理',
      icon: 'Monitor',
      children: [
        { path: '/security/patrol', title: '巡逻记录' },
        { path: '/security/equipment', title: '消控设备档案' },
        { path: '/security/daily', title: '秩序日报' },
      ],
    },
    { path: '/training', title: '学习培训', icon: 'Reading' },
    { path: '/meeting', title: '会议管理', icon: 'Calendar' },
  ],
}

// 角色预设数据
const roleUsers: Record<string, { userInfo: UserInfo; permissions: string[] }> = {
  admin: {
    userInfo: {
      id: 1,
      username: 'admin',
      realName: '超级管理员',
      role: 'super_admin',
      roleName: '超级管理员',
      department: '总经办',
      phone: '13800000001',
    },
    permissions: ['*'],
  },
  manager: {
    userInfo: {
      id: 2,
      username: 'manager',
      realName: '张经理',
      role: 'project_manager',
      roleName: '项目负责人',
      department: '项目管理部',
      phone: '13800000002',
    },
    permissions: ['*'],
  },
  dept: {
    userInfo: {
      id: 3,
      username: 'dept',
      realName: '李主管',
      role: 'dept_manager',
      roleName: '部门主管',
      department: '工程部',
      phone: '13800000003',
    },
    permissions: ['*'],
  },
  employee: {
    userInfo: {
      id: 4,
      username: 'employee',
      realName: '王员工',
      role: 'employee',
      roleName: '一线员工',
      department: '工程部',
      phone: '13800000004',
    },
    permissions: ['*'],
  },
}

// Mock 登录接口
Mock.mock('/api/auth/login', 'post', (options: { body: string }) => {
  const { username, password } = JSON.parse(options.body)
  const user = roleUsers[username]

  if (!user || password !== '123456') {
    return {
      code: 401,
      message: '用户名或密码错误',
      data: null,
    }
  }

  const result: LoginResult = {
    token: `mock_token_${username}_${Date.now()}`,
    userInfo: user.userInfo,
    menus: roleMenus[user.userInfo.role],
    permissions: user.permissions,
  }

  return mockSuccess(result, '登录成功')
})

// Mock 获取用户信息接口
Mock.mock('/api/auth/userinfo', 'get', () => {
  // 简单处理：从 header 中取 token（mock 无法真实获取，返回默认）
  const adminUser = roleUsers['admin']
  return mockSuccess({
    userInfo: adminUser.userInfo,
    menus: roleMenus[adminUser.userInfo.role],
    permissions: adminUser.permissions,
  })
})

// Mock 修改密码
Mock.mock('/api/auth/change-password', 'post', () => {
  return mockSuccess(null, '密码修改成功')
})

export { roleMenus, roleUsers }
