/**
 * 工程管理 Mock 模块
 * 巡检记录 / 报修管理 / 设备档案 / 水电抄表 / 年检提醒 / 工程日报
 */
import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

// ==================== 巡检记录 ====================

const areas = ['A栋', 'B栋', 'C栋', '设备层', '地下室', '园区']

const inspectionList = Mock.mock({
  'list|15': [
    {
      'id|+1': 1,
      inspectionNo: () => 'XJ' + Mock.Random.string('number', 6),
      area: () => Mock.Random.pick(areas),
      inspector: '@cname',
      inspectionDate: '@date',
      'status|0-2': 0,
      content: '@cparagraph(1, 2)',
      remark: '@csentence(5, 15)',
      createTime: '@datetime',
    },
  ],
}).list

Mock.mock(/\/api\/engineering\/inspections(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const area = url.searchParams.get('area') || ''
  const status = url.searchParams.get('status') || ''
  let filtered = inspectionList
  if (area) filtered = filtered.filter((p: { area: string }) => p.area === area)
  if (status !== '')
    filtered = filtered.filter((p: { status: number }) => p.status === parseInt(status))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/engineering/inspections', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newItem = {
    id: inspectionList.length + 1,
    inspectionNo: 'XJ' + String(Date.now()).slice(-6),
    ...body,
    status: 0,
    createTime: new Date().toISOString(),
  }
  inspectionList.unshift(newItem)
  return mockSuccess(newItem, '新增成功')
})

Mock.mock(/\/api\/engineering\/inspections\/\d+/, 'get', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/engineering\/inspections\/(\d+)/)?.[1] || '0')
  const item = inspectionList.find((p: { id: number }) => p.id === id)
  return mockSuccess(item || null)
})

// ==================== 报修管理 ====================

const repairList = Mock.mock({
  'list|18': [
    {
      'id|+1': 1,
      repairNo: () => 'BX' + Mock.Random.string('number', 6),
      ownerName: '@cname',
      phone: /^1[3-9]\d{9}$/,
      'category|0-4': 0,
      content: '@cparagraph(1, 2)',
      'status|0-3': 0,
      assignee: '',
      createTime: '@datetime',
      completeTime: '',
    },
  ],
}).list

Mock.mock(/\/api\/engineering\/repairs(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const category = url.searchParams.get('category') || ''
  const status = url.searchParams.get('status') || ''
  let filtered = repairList
  if (keyword)
    filtered = filtered.filter(
      (p: { repairNo: string; ownerName: string }) =>
        p.repairNo.includes(keyword) || p.ownerName.includes(keyword),
    )
  if (category !== '')
    filtered = filtered.filter((p: { category: number }) => p.category === parseInt(category))
  if (status !== '')
    filtered = filtered.filter((p: { status: number }) => p.status === parseInt(status))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock(
  /\/api\/engineering\/repairs\/\d+\/dispatch/,
  'put',
  (options: { url: string; body: string }) => {
    const id = parseInt(
      options.url.match(/\/api\/engineering\/repairs\/(\d+)\/dispatch/)?.[1] || '0',
    )
    const body = JSON.parse(options.body)
    const item = repairList.find((p: { id: number }) => p.id === id)
    if (item) {
      item.status = 1
      item.assignee = body.assignee || ''
      return mockSuccess(item, '派单成功')
    }
    return mockSuccess(null, '操作成功')
  },
)

Mock.mock(/\/api\/engineering\/repairs\/\d+\/complete/, 'put', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/engineering\/repairs\/(\d+)\/complete/)?.[1] || '0')
  const item = repairList.find((p: { id: number }) => p.id === id)
  if (item) {
    item.status = 2
    item.completeTime = new Date().toISOString()
    return mockSuccess(item, '已完成')
  }
  return mockSuccess(null, '操作成功')
})

Mock.mock(/\/api\/engineering\/repairs\/\d+/, 'get', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/engineering\/repairs\/(\d+)/)?.[1] || '0')
  const item = repairList.find((p: { id: number }) => p.id === id)
  return mockSuccess(item || null)
})

// ==================== 设备档案 ====================

const equipCategories = ['电梯', '消防', '变配电', '空调', '给排水', '安防']

const equipmentList = Mock.mock({
  'list|14': [
    {
      'id|+1': 1,
      equipNo: () => 'SB' + Mock.Random.string('number', 6),
      name: '@ctitle(3, 8)',
      category: () => Mock.Random.pick(equipCategories),
      location: '@county(true)',
      brand: () => Mock.Random.pick(['三菱', '日立', '西门子', 'ABB', '格力', '海尔']),
      model: () => Mock.Random.string('upper', 2, 4) + '-' + Mock.Random.string('number', 4),
      installDate: '@date',
      lastMaintainDate: '@date',
      'status|0-2': 0,
      createTime: '@datetime',
    },
  ],
}).list

Mock.mock(/\/api\/engineering\/equipment(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const category = url.searchParams.get('category') || ''
  const status = url.searchParams.get('status') || ''
  let filtered = equipmentList
  if (keyword)
    filtered = filtered.filter(
      (p: { name: string; equipNo: string }) =>
        p.name.includes(keyword) || p.equipNo.includes(keyword),
    )
  if (category) filtered = filtered.filter((p: { category: string }) => p.category === category)
  if (status !== '')
    filtered = filtered.filter((p: { status: number }) => p.status === parseInt(status))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/engineering/equipment', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newItem = {
    id: equipmentList.length + 1,
    equipNo: 'SB' + String(Date.now()).slice(-6),
    ...body,
    createTime: new Date().toISOString(),
  }
  equipmentList.unshift(newItem)
  return mockSuccess(newItem, '新增成功')
})

Mock.mock(/\/api\/engineering\/equipment\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/engineering\/equipment\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = equipmentList.findIndex((p: { id: number }) => p.id === id)
  if (idx > -1) Object.assign(equipmentList[idx], body)
  return mockSuccess(equipmentList[idx], '更新成功')
})

Mock.mock(/\/api\/engineering\/equipment\/\d+/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/engineering\/equipment\/(\d+)/)?.[1] || '0')
  const idx = equipmentList.findIndex((p: { id: number }) => p.id === id)
  if (idx > -1) equipmentList.splice(idx, 1)
  return mockSuccess(null, '删除成功')
})

// ==================== 水电抄表 ====================

const meterList = Mock.mock({
  'list|16': [
    {
      'id|+1': 1,
      roomNo: () => Mock.Random.pick(['A-101', 'A-102', 'A-201', 'B-101', 'B-202', 'C-301']),
      ownerName: '@cname',
      'meterType|0-1': 0,
      meterNo: () => 'M' + Mock.Random.string('number', 8),
      'lastReading|100-500': 100,
      'currentReading|500-800': 500,
      'unitPrice|0-10': 5.0,
      readingDate: '@date',
      reader: '@cname',
      'status|0-1': 0,
      createTime: '@datetime',
    },
  ],
}).list

// 计算 usage 和 amount
meterList.forEach(
  (item: {
    lastReading: number
    currentReading: number
    usage: number
    unitPrice: number
    amount: number
  }) => {
    item.usage = item.currentReading - item.lastReading
    item.amount = parseFloat((item.usage * item.unitPrice).toFixed(2))
  },
)

Mock.mock(/\/api\/engineering\/meters(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const roomNo = url.searchParams.get('roomNo') || ''
  const meterType = url.searchParams.get('meterType') || ''
  let filtered = meterList
  if (roomNo) filtered = filtered.filter((p: { roomNo: string }) => p.roomNo.includes(roomNo))
  if (meterType !== '')
    filtered = filtered.filter((p: { meterType: number }) => p.meterType === parseInt(meterType))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/engineering/meters', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const usage = Math.max(0, (body.currentReading || 0) - (body.lastReading || 0))
  const newItem = {
    id: meterList.length + 1,
    ...body,
    usage,
    amount: parseFloat((usage * (body.unitPrice || 0)).toFixed(2)),
    status: 0,
    createTime: new Date().toISOString(),
  }
  meterList.unshift(newItem)
  return mockSuccess(newItem, '新增成功')
})

Mock.mock(/\/api\/engineering\/meters\/\d+\/confirm/, 'put', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/engineering\/meters\/(\d+)\/confirm/)?.[1] || '0')
  const item = meterList.find((p: { id: number }) => p.id === id)
  if (item) {
    item.status = 1
    return mockSuccess(item, '已确认')
  }
  return mockSuccess(null, '操作成功')
})

// ==================== 年检提醒 ====================

const reminderCategories = ['电梯', '消防', '变配电', '空调', '给排水', '安防']

function genRemainDays() {
  // 生成有意义的剩余天数：-10~60 天
  return Mock.Random.integer(-10, 60)
}

const reminderList = Mock.mock({
  'list|12': [
    {
      'id|+1': 1,
      equipName: '@ctitle(3, 8)',
      equipNo: () => 'SB' + Mock.Random.string('number', 6),
      category: () => Mock.Random.pick(reminderCategories),
      lastDate: '@date',
      nextDate: '@date',
      remainDays: () => genRemainDays(),
      department: () => Mock.Random.pick(['工程部', '秩序部']),
      'status|0-2': 0,
      createTime: '@datetime',
    },
  ],
}).list

// 根据 remainDays 修正 status
reminderList.forEach((item: { remainDays: number; status: number }) => {
  if (item.remainDays <= 0) item.status = 2
  else if (item.remainDays <= 30) item.status = 1
  else item.status = 0
})

Mock.mock(/\/api\/engineering\/reminders(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const category = url.searchParams.get('category') || ''
  const status = url.searchParams.get('status') || ''
  let filtered = reminderList
  if (keyword)
    filtered = filtered.filter((p: { equipName: string }) => p.equipName.includes(keyword))
  if (category) filtered = filtered.filter((p: { category: string }) => p.category === category)
  if (status !== '')
    filtered = filtered.filter((p: { status: number }) => p.status === parseInt(status))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/engineering/reminders', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const now = new Date()
  const next = new Date(body.nextDate)
  const diffDays = Math.ceil((next.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  const newItem = {
    id: reminderList.length + 1,
    ...body,
    remainDays: diffDays,
    status: diffDays <= 0 ? 2 : diffDays <= 30 ? 1 : 0,
    createTime: now.toISOString(),
  }
  reminderList.unshift(newItem)
  return mockSuccess(newItem, '新增成功')
})

Mock.mock(/\/api\/engineering\/reminders\/\d+\/complete/, 'put', (options: { url: string }) => {
  const id = parseInt(
    options.url.match(/\/api\/engineering\/reminders\/(\d+)\/complete/)?.[1] || '0',
  )
  const item = reminderList.find((p: { id: number }) => p.id === id)
  if (item) {
    item.lastDate = new Date().toISOString().slice(0, 10)
    // 下次年检 +1 年
    const nextYear = new Date()
    nextYear.setFullYear(nextYear.getFullYear() + 1)
    item.nextDate = nextYear.toISOString().slice(0, 10)
    item.remainDays = 365
    item.status = 0
    return mockSuccess(item, '已标记年检')
  }
  return mockSuccess(null, '操作成功')
})

// ==================== 工程日报 ====================

const dailyDepts = ['工程部', '秩序部', '客服部', '环境部']

const dailyList = Mock.mock({
  'list|15': [
    {
      'id|+1': 1,
      title: '@ctitle(6, 16)',
      author: '@cname',
      department: () => Mock.Random.pick(dailyDepts),
      date: '@date',
      content: '@cparagraph(2, 4)',
      plan: '@cparagraph(1, 2)',
      remark: '@csentence(5, 15)',
      'status|0-1': 0,
      createTime: '@datetime',
    },
  ],
}).list

Mock.mock(/\/api\/engineering\/dailies(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const department = url.searchParams.get('department') || ''
  let filtered = dailyList
  if (keyword) filtered = filtered.filter((p: { title: string }) => p.title.includes(keyword))
  if (department)
    filtered = filtered.filter((p: { department: string }) => p.department === department)
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/engineering/dailies', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newItem = {
    id: dailyList.length + 1,
    ...body,
    author: '当前用户',
    department: '工程部',
    status: 0,
    createTime: new Date().toISOString(),
  }
  dailyList.unshift(newItem)
  return mockSuccess(newItem, '新增成功')
})

Mock.mock(/\/api\/engineering\/dailies\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/engineering\/dailies\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = dailyList.findIndex((p: { id: number }) => p.id === id)
  if (idx > -1) Object.assign(dailyList[idx], body)
  return mockSuccess(dailyList[idx], '更新成功')
})

Mock.mock(/\/api\/engineering\/dailies\/\d+\/submit/, 'put', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/engineering\/dailies\/(\d+)\/submit/)?.[1] || '0')
  const item = dailyList.find((p: { id: number }) => p.id === id)
  if (item) {
    item.status = 1
    return mockSuccess(item, '已提交')
  }
  return mockSuccess(null, '操作成功')
})

export { inspectionList, repairList, equipmentList, meterList, reminderList, dailyList }
