/**
 * 对客服务 + 协同办公 Mock 模块
 * 服务工单管理 / 通知公告
 */
import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

// ==================== 服务工单 ====================

const serviceOrderList = Mock.mock({
  'list|18': [
    {
      'id|+1': 1,
      'orderNo|+1': 'WO20240001',
      ownerName: '@cname',
      phone: /1[3-9]\d{9}/,
      content: '@cparagraph(1, 2)',
      'type|0-3': 0,
      'urgency|0-2': 0,
      'status|0-4': 0,
      department: '',
      assignee: '',
      createTime: '@datetime',
      completeTime: '',
      'rating|0-5': 0,
      comment: '',
    },
  ],
}).list

// 为现有的工单设置更真实的分布：前几条待派单，中间处理中，后面已完成
serviceOrderList.forEach((item: any, i: number) => {
  if (i < 4) {
    item.status = 0
  } else if (i < 8) {
    item.status = 1
  } else if (i < 12) {
    item.status = 2
    item.rating = Mock.Random.integer(3, 5)
    item.comment = Mock.Random.cparagraph(1)
  } else if (i < 16) {
    item.status = 3
    item.completeTime = Mock.Random.datetime()
    item.department = Mock.Random.pick(['工程部', '秩序部', '客服部', '环境部'])
    item.assignee = Mock.Random.cname()
  } else {
    item.status = 4
    item.completeTime = Mock.Random.datetime()
    item.department = Mock.Random.pick(['工程部', '秩序部', '客服部', '环境部'])
    item.assignee = Mock.Random.cname()
  }
  item.orderNo = `WO${String(20240000 + item.id).slice(0, 8)}`
})

// 派单
Mock.mock(
  /\/api\/service-orders\/\d+\/dispatch/,
  'put',
  (options: { url: string; body: string }) => {
    const id = parseInt(options.url.match(/\/api\/service-orders\/(\d+)\/dispatch/)?.[1] || '0')
    const body = JSON.parse(options.body)
    const order = serviceOrderList.find((o: { id: number }) => o.id === id)
    if (order) {
      order.status = 1
      order.department = body.department || ''
      order.assignee = body.assignee || ''
      return mockSuccess(order, '派单成功')
    }
    return mockSuccess(null, '操作成功')
  },
)

// 完成工单
Mock.mock(/\/api\/service-orders\/\d+\/complete/, 'put', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/service-orders\/(\d+)\/complete/)?.[1] || '0')
  const order = serviceOrderList.find((o: { id: number }) => o.id === id)
  if (order) {
    order.status = 2
    order.completeTime = new Date().toISOString()
    return mockSuccess(order, '已完成')
  }
  return mockSuccess(null, '操作成功')
})

// 工单详情
Mock.mock(/\/api\/service-orders\/\d+$/, 'get', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/service-orders\/(\d+)$/)?.[1] || '0')
  const order = serviceOrderList.find((o: { id: number }) => o.id === id)
  return mockSuccess(order || null)
})

// 工单列表
Mock.mock(/\/api\/service-orders(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const status = url.searchParams.get('status') || ''
  const type = url.searchParams.get('type') || ''
  let filtered = serviceOrderList
  if (keyword) {
    filtered = filtered.filter(
      (o: { orderNo: string; ownerName: string }) =>
        o.orderNo.includes(keyword) || o.ownerName.includes(keyword),
    )
  }
  if (status !== '')
    filtered = filtered.filter((o: { status: number }) => o.status === parseInt(status))
  if (type !== '') filtered = filtered.filter((o: { type: number }) => o.type === parseInt(type))
  return mockPageResult(filtered, page, pageSize)
})

// ==================== 通知公告 ====================

const announcementList = Mock.mock({
  'list|15': [
    {
      'id|+1': 1,
      title: '@ctitle(8, 25)',
      'type|0-3': 0,
      department: () =>
        Mock.Random.pick(['综合部', '工程部', '秩序部', '客服部', '环境部', '人事部']),
      'status|0-1': 0,
      content: '@cparagraph(2, 5)',
      createTime: '@datetime',
      publishTime: '',
    },
  ],
}).list

// 为部分公告设置发布时间
announcementList.forEach((item: { status: number; publishTime: string }, i: number) => {
  if (i % 3 !== 0) {
    item.status = 1
    item.publishTime = Mock.Random.datetime()
  }
})

// 新增公告
Mock.mock('/api/announcements', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const now = new Date().toISOString()
  const newItem = {
    id: announcementList.length + 1,
    ...body,
    createTime: now,
    publishTime: body.status === 1 ? now : '',
  }
  announcementList.unshift(newItem)
  return mockSuccess(newItem, '创建成功')
})

// 编辑公告
Mock.mock(/\/api\/announcements\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/announcements\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = announcementList.findIndex((a: { id: number }) => a.id === id)
  if (idx > -1) {
    const item = announcementList[idx]
    Object.assign(item, body)
    if (body.status === 1 && !item.publishTime) {
      item.publishTime = new Date().toISOString()
    }
    return mockSuccess(item, '更新成功')
  }
  return mockSuccess(null, '更新成功')
})

// 删除公告
Mock.mock(/\/api\/announcements\/\d+/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/announcements\/(\d+)/)?.[1] || '0')
  const idx = announcementList.findIndex((a: { id: number }) => a.id === id)
  if (idx > -1) announcementList.splice(idx, 1)
  return mockSuccess(null, '删除成功')
})

// 公告列表
Mock.mock(/\/api\/announcements(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const status = url.searchParams.get('status') || ''
  const type = url.searchParams.get('type') || ''
  let filtered = announcementList
  if (status !== '')
    filtered = filtered.filter((a: { status: number }) => a.status === parseInt(status))
  if (type !== '') filtered = filtered.filter((a: { type: number }) => a.type === parseInt(type))
  return mockPageResult(filtered, page, pageSize)
})

export { serviceOrderList, announcementList }
