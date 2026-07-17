/**
 * 系统管理 Mock 模块
 * 权限管理 / 人员管理 / 项目基本情况
 */
import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

// ==================== 权限管理 ====================

// 权限树数据
const permissionTree = [
  {
    id: 1,
    label: '仪表盘',
    children: [{ id: 101, label: '查看仪表盘', permission: 'dashboard:view' }],
  },
  {
    id: 2,
    label: '系统管理',
    children: [
      { id: 201, label: '权限管理', permission: 'system:permissions:view' },
      { id: 202, label: '权限管理-新增', permission: 'system:permissions:add' },
      { id: 203, label: '权限管理-编辑', permission: 'system:permissions:edit' },
      { id: 204, label: '权限管理-删除', permission: 'system:permissions:delete' },
      { id: 205, label: '人员管理', permission: 'system:staff:view' },
      { id: 206, label: '人员管理-新增', permission: 'system:staff:add' },
      { id: 207, label: '人员管理-编辑', permission: 'system:staff:edit' },
      { id: 208, label: '项目基本情况', permission: 'system:project:view' },
    ],
  },
  {
    id: 3,
    label: '工作任务',
    children: [
      { id: 301, label: '工作计划', permission: 'task:plan:view' },
      { id: 302, label: '任务分派', permission: 'task:assign:view' },
      { id: 303, label: '工作检查', permission: 'task:check:view' },
    ],
  },
  {
    id: 4,
    label: '对客服务',
    children: [{ id: 401, label: '对客服务', permission: 'service:view' }],
  },
  {
    id: 5,
    label: '工程管理',
    children: [
      { id: 501, label: '巡检记录', permission: 'engineering:inspection:view' },
      { id: 502, label: '报修管理', permission: 'engineering:repairs:view' },
      { id: 503, label: '设备档案', permission: 'engineering:equipment:view' },
    ],
  },
]

// 角色列表
const roles = Mock.mock({
  'list|6': [
    {
      'id|+1': 1,
      name: Mock.Random.pick([
        '超级管理员',
        '项目负责人',
        '部门主管',
        '一线员工',
        '财务专员',
        '品质专员',
      ]),
      'code|+1': [
        'super_admin',
        'project_manager',
        'dept_manager',
        'employee',
        'finance',
        'quality',
      ],
      description: '@csentence(10, 30)',
      'userCount|1-20': 1,
      createTime: '@datetime',
    },
  ],
}).list

// 角色 CRUD
Mock.mock(/\/api\/roles(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  let filtered = roles
  if (keyword) {
    filtered = roles.filter((r: { name: string }) => r.name.includes(keyword))
  }
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/roles', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newRole = {
    id: roles.length + 1,
    ...body,
    userCount: 0,
    createTime: new Date().toISOString(),
  }
  roles.push(newRole)
  return mockSuccess(newRole, '创建成功')
})

Mock.mock(/\/api\/roles\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/roles\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = roles.findIndex((r: { id: number }) => r.id === id)
  if (idx > -1) Object.assign(roles[idx], body)
  return mockSuccess(roles[idx], '更新成功')
})

Mock.mock(/\/api\/roles\/\d+/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/roles\/(\d+)/)?.[1] || '0')
  const idx = roles.findIndex((r: { id: number }) => r.id === id)
  if (idx > -1) roles.splice(idx, 1)
  return mockSuccess(null, '删除成功')
})

Mock.mock(/\/api\/roles\/\d+\/permissions/, 'get', () => {
  return mockSuccess(permissionTree)
})

Mock.mock('/api/roles/permissions', 'get', () => {
  return mockSuccess(permissionTree)
})

// ==================== 人员管理 ====================

const departments = ['总经办', '工程部', '秩序部', '客服部', '环境部', '财务部']
const positions = ['经理', '主管', '工程师', '技术员', '专员', '文员', '保安', '保洁']

const staffList = Mock.mock({
  'list|35': [
    {
      'id|+1': 1,
      name: '@cname',
      'gender|0-1': 1,
      department: () => Mock.Random.pick(departments),
      position: () => Mock.Random.pick(positions),
      phone: /^1[3-9]\d{9}$/,
      email: '@email',
      role: () => Mock.Random.pick(['super_admin', 'project_manager', 'dept_manager', 'employee']),
      'status|0-1': 1,
      entryDate: '@date',
      idCard: /^\d{17}[\dX]$/,
      address: '@county(true)',
    },
  ],
}).list

Mock.mock(/\/api\/staff(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const department = url.searchParams.get('department') || ''
  const status = url.searchParams.get('status') || ''
  let filtered = staffList
  if (keyword) {
    filtered = filtered.filter(
      (s: { name: string; phone: string }) => s.name.includes(keyword) || s.phone.includes(keyword),
    )
  }
  if (department)
    filtered = filtered.filter((s: { department: string }) => s.department === department)
  if (status !== '')
    filtered = filtered.filter((s: { status: number }) => s.status === parseInt(status))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/staff', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newStaff = { id: staffList.length + 1, ...body, entryDate: new Date().toISOString() }
  staffList.unshift(newStaff)
  return mockSuccess(newStaff, '新增成功')
})

Mock.mock(/\/api\/staff\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/staff\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = staffList.findIndex((s: { id: number }) => s.id === id)
  if (idx > -1) Object.assign(staffList[idx], body)
  return mockSuccess(staffList[idx], '更新成功')
})

Mock.mock(/\/api\/staff\/\d+/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/staff\/(\d+)/)?.[1] || '0')
  const idx = staffList.findIndex((s: { id: number }) => s.id === id)
  if (idx > -1) staffList.splice(idx, 1)
  return mockSuccess(null, '删除成功')
})

Mock.mock(/\/api\/staff\/\d+\/status/, 'put', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/staff\/(\d+)\/status/)?.[1] || '0')
  const staff = staffList.find((s: { id: number }) => s.id === id) as { status: number } | undefined
  if (staff) {
    staff.status = staff.status === 1 ? 0 : 1
    return mockSuccess(staff, staff.status === 1 ? '已复职' : '已离职')
  }
  return mockSuccess(null, '操作成功')
})

// ==================== 项目基本情况 ====================

Mock.mock('/api/project/info', 'get', () => {
  return mockSuccess({
    id: 1,
    name: '阳光花园物业项目',
    address: 'XX市XX区XX路168号',
    location: {
      lat: 30.5928,
      lng: 114.3055,
    },
    surroundings: '紧邻地铁2号线，周边有万达广场、市第一人民医院、实验小学等配套设施。',
    basicInfo: {
      buildings: 12,
      floors: 33,
      households: 1580,
      area: '25.6万㎡',
      developer: 'XX房地产开发有限公司',
      maintainer: 'XX电梯维保公司 / XX消防维保公司',
      greenRate: '35%',
      parkingSpaces: 1200,
    },
    staffOverview: [
      { department: '总经办', planned: 5, current: 4 },
      { department: '工程部', planned: 15, current: 13 },
      { department: '秩序部', planned: 20, current: 18 },
      { department: '客服部', planned: 12, current: 10 },
      { department: '环境部', planned: 18, current: 16 },
      { department: '财务部', planned: 4, current: 4 },
    ],
    commercialInfo: {
      totalShops: 48,
      rentedShops: 40,
      vacancyRate: '16.7%',
      categoryDistribution: [
        { name: '餐饮', value: 18 },
        { name: '零售', value: 12 },
        { name: '服务', value: 10 },
        { name: '教育', value: 5 },
        { name: '其他', value: 3 },
      ],
    },
    createTime: '2024-01-01',
  })
})

Mock.mock('/api/project/equipment', 'get', () => {
  return mockSuccess([
    {
      category: '消防设施',
      items: ['消防泵2台', '消防栓186个', '灭火器520具', '烟感探测器1580个', '喷淋头3200个'],
      count: 5,
    },
    {
      category: '安防设施',
      items: ['监控摄像头320个', '门禁系统48套', '周界报警1套', '巡更系统1套'],
      count: 4,
    },
    { category: '电梯设备', items: ['乘客电梯24台', '货梯4台', '扶梯6台'], count: 3 },
    { category: '空调设备', items: ['中央空调主机4台', '冷却塔2台', '风机盘管860台'], count: 3 },
    {
      category: '变配电设备',
      items: ['变压器4台', '高压柜12面', '低压柜36面', '柴油发电机2台'],
      count: 4,
    },
    {
      category: '给排水设备',
      items: ['生活水泵6台', '消防水泵4台', '污水泵12台', '生活水池2座'],
      count: 4,
    },
    { category: '擦窗设备', items: ['擦窗机4台'], count: 1 },
  ])
})

export { permissionTree, roles, departments }
