/**
 * 库存管理 Mock 模块
 */
import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

const categoryList = ['保洁', '维修', '办公', '安防', '消防']
const unitList = ['个', '箱', '瓶', '套', '把', '桶', '根', '卷', '包', '盒']

/** 生成初始库存数据 */
const itemList: InventoryItem[] = Mock.mock({
  'list|22': [
    {
      'id|+1': 1,
      name: () =>
        Mock.Random.pick([
          '洁厕灵',
          '扫把',
          '垃圾桶',
          '螺丝刀',
          '电钻',
          'A4纸',
          '墨盒',
          '灭火器',
          '消防栓',
          '监控摄像头',
          '对讲机',
          '手套',
          '口罩',
          '消毒液',
          '拖把',
          '水桶',
          '扳手',
          '钳子',
          '胶带',
          '灯泡',
          '水管',
          '电线',
        ]),
      'itemNo|+1': 10001,
      category: () => Mock.Random.pick(categoryList),
      spec: () => Mock.Random.pick(['标准', '大号', '小号', '加厚', '普通', '3米', '5米']),
      unit: () => Mock.Random.pick(unitList),
      quantity: () => Mock.Random.integer(0, 200),
      price: () => parseFloat((Math.random() * 500 + 1).toFixed(2)),
      warningThreshold: () => Mock.Random.integer(5, 50),
      createTime: '@datetime',
    },
  ],
}).list

/** 补充计算字段并修正状态 */
;(itemList as any[]).forEach((item) => {
  item.totalPrice = parseFloat((item.quantity * item.price).toFixed(2))
  if (item.quantity === 0) {
    item.status = 2
  } else if (item.quantity <= item.warningThreshold) {
    item.status = 1
  } else {
    item.status = 0
  }
})

interface InventoryItem {
  id: number
  name: string
  itemNo: string
  category: string
  spec: string
  unit: string
  quantity: number
  price: number
  totalPrice: number
  warningThreshold: number
  status: number
  createTime: string
}

// ==================== 统计 ====================

Mock.mock('/api/inventory/stats', 'get', () => {
  const totalItems = itemList.length
  const totalValue = parseFloat(
    itemList.reduce((sum: number, i: InventoryItem) => sum + i.totalPrice, 0).toFixed(2),
  )
  const lowStockCount = itemList.filter((i: InventoryItem) => i.status !== 0).length
  return mockSuccess({ totalItems, totalValue, lowStockCount })
})

// ==================== 物资列表 ====================

Mock.mock(/\/api\/inventory\/items(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const category = url.searchParams.get('category') || ''
  const status = url.searchParams.get('status') || ''
  let filtered: InventoryItem[] = itemList
  if (keyword) {
    filtered = filtered.filter(
      (i: InventoryItem) => i.name.includes(keyword) || i.itemNo.includes(keyword),
    )
  }
  if (category) filtered = filtered.filter((i: InventoryItem) => i.category === category)
  if (status !== '') filtered = filtered.filter((i: InventoryItem) => i.status === parseInt(status))
  return mockPageResult(filtered, page, pageSize)
})

// ==================== 新增 ====================

Mock.mock('/api/inventory/items', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newItem: InventoryItem = {
    id: itemList.length + 1,
    ...body,
    quantity: 0,
    totalPrice: 0,
    status: 2,
    itemNo: `MT${String(Date.now()).slice(-5)}`,
    createTime: new Date().toISOString(),
  }
  itemList.unshift(newItem)
  return mockSuccess(newItem, '新增成功')
})

// ==================== 编辑 ====================

Mock.mock(/\/api\/inventory\/items\/\d+$/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/inventory\/items\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = itemList.findIndex((i: InventoryItem) => i.id === id)
  if (idx > -1) {
    Object.assign(itemList[idx], body)
    const item = itemList[idx] as any
    item.totalPrice = parseFloat((item.quantity * item.price).toFixed(2))
    if (item.quantity === 0) item.status = 2
    else if (item.quantity <= item.warningThreshold) item.status = 1
    else item.status = 0
  }
  return mockSuccess(itemList[idx], '更新成功')
})

// ==================== 删除 ====================

Mock.mock(/\/api\/inventory\/items\/\d+$/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/inventory\/items\/(\d+)/)?.[1] || '0')
  const idx = itemList.findIndex((i: InventoryItem) => i.id === id)
  if (idx > -1) itemList.splice(idx, 1)
  return mockSuccess(null, '删除成功')
})

// ==================== 入库 ====================

Mock.mock(
  /\/api\/inventory\/items\/\d+\/stock-in/,
  'put',
  (options: { url: string; body: string }) => {
    const id = parseInt(options.url.match(/\/api\/inventory\/items\/(\d+)\/stock-in/)?.[1] || '0')
    const body = JSON.parse(options.body)
    const item = itemList.find((i: InventoryItem) => i.id === id) as any
    if (item) {
      item.quantity += body.quantity
      item.totalPrice = parseFloat((item.quantity * item.price).toFixed(2))
      if (item.quantity === 0) item.status = 2
      else if (item.quantity <= item.warningThreshold) item.status = 1
      else item.status = 0
      return mockSuccess(item, '入库成功')
    }
    return mockSuccess(null, '操作成功')
  },
)

// ==================== 出库 ====================

Mock.mock(
  /\/api\/inventory\/items\/\d+\/stock-out/,
  'put',
  (options: { url: string; body: string }) => {
    const id = parseInt(options.url.match(/\/api\/inventory\/items\/(\d+)\/stock-out/)?.[1] || '0')
    const body = JSON.parse(options.body)
    const item = itemList.find((i: InventoryItem) => i.id === id) as any
    if (item) {
      const qty = Math.min(body.quantity, item.quantity)
      item.quantity -= qty
      item.totalPrice = parseFloat((item.quantity * item.price).toFixed(2))
      if (item.quantity === 0) item.status = 2
      else if (item.quantity <= item.warningThreshold) item.status = 1
      else item.status = 0
      return mockSuccess(item, '出库成功')
    }
    return mockSuccess(null, '操作成功')
  },
)

export { itemList }
