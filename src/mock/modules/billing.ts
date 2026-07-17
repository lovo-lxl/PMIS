/**
 * 收费管理 Mock 模块
 */
import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

const feeTypeNames = ['物业费', '水费', '电费', '停车费', '其他']
const rooms = ['A-101', 'A-102', 'A-201', 'A-202', 'B-101', 'B-102', 'B-201', 'B-202',
  'C-101', 'C-102', 'C-201', 'C-202', 'A-301', 'A-302', 'B-301', 'B-302',
  'C-301', 'C-302', 'A-401', 'B-401']

/** 生成初始收费记录 */
const recordList: BillingRecord[] = Mock.mock({
  'list|20': [
    {
      'id|+1': 1,
      ownerName: '@cname',
      roomNo: () => Mock.Random.pick(rooms),
      'feeType|0-4': 0,
      period: () => {
        const m = Mock.Random.integer(1, 6)
        return `2026-${String(m).padStart(2, '0')}`
      },
      receivable: () => Mock.Random.integer(300, 5000),
      received: () => {
        const r = Mock.Random.integer(0, 5000)
        return r
      },
      'status|0-2': 0,
      payDate: () => {
        const d = Mock.Random.integer(1, 28)
        return `2026-${String(Mock.Random.integer(1, 6)).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      },
      createTime: '@datetime',
    },
  ],
}).list

/** 修正状态与实收金额逻辑 */
;(recordList as any[]).forEach((r) => {
  if (r.received >= r.receivable) {
    r.status = 0
    r.received = r.receivable
  } else if (r.received > 0) {
    r.status = 1
  } else {
    r.status = 2
    r.payDate = ''
  }
})

interface BillingRecord {
  id: number
  ownerName: string
  roomNo: string
  feeType: number
  period: string
  receivable: number
  received: number
  status: number
  payDate: string
  createTime: string
}

// ==================== 统计 ====================

Mock.mock('/api/billing/stats', 'get', () => {
  const currentMonth = '2026-07'
  const monthRecords = recordList.filter((r: BillingRecord) => r.period === currentMonth)
  const monthReceivable = monthRecords.reduce((s: number, r: BillingRecord) => s + r.receivable, 0)
  const monthReceived = monthRecords.reduce((s: number, r: BillingRecord) => s + r.received, 0)
  const debtTotal = recordList
    .filter((r: BillingRecord) => r.status !== 0)
    .reduce((s: number, r: BillingRecord) => s + (r.receivable - r.received), 0)
  const rate = monthReceivable > 0
    ? parseFloat(((monthReceived / monthReceivable) * 100).toFixed(1))
    : 100
  return mockSuccess({ monthReceivable, monthReceived, debtTotal, rate })
})

// ==================== 收费记录列表 ====================

Mock.mock(/\/api\/billing\/records(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const type = url.searchParams.get('type') || ''
  const status = url.searchParams.get('status') || ''
  let filtered: BillingRecord[] = recordList
  if (keyword) {
    filtered = filtered.filter(
      (r: BillingRecord) => r.ownerName.includes(keyword) || r.roomNo.includes(keyword),
    )
  }
  if (type !== '') filtered = filtered.filter((r: BillingRecord) => r.feeType === parseInt(type))
  if (status !== '') filtered = filtered.filter((r: BillingRecord) => r.status === parseInt(status))
  return mockPageResult(filtered, page, pageSize)
})

// ==================== 新增 ====================

Mock.mock('/api/billing/records', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newRecord: BillingRecord = {
    id: recordList.length + 1,
    ...body,
    status: body.received >= body.receivable ? 0 : body.received > 0 ? 1 : 2,
    payDate: body.received > 0 ? new Date().toISOString().slice(0, 10) : '',
    createTime: new Date().toISOString(),
  }
  if (newRecord.received >= newRecord.receivable) newRecord.status = 0
  recordList.unshift(newRecord)
  return mockSuccess(newRecord, '新增成功')
})

// ==================== 编辑 ====================

Mock.mock(/\/api\/billing\/records\/\d+$/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/billing\/records\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = recordList.findIndex((r: BillingRecord) => r.id === id)
  if (idx > -1) {
    Object.assign(recordList[idx], body)
    const r = recordList[idx] as any
    r.status = r.received >= r.receivable ? 0 : r.received > 0 ? 1 : 2
    r.payDate = r.received > 0 ? r.payDate || new Date().toISOString().slice(0, 10) : ''
  }
  return mockSuccess(recordList[idx], '更新成功')
})

// ==================== 删除 ====================

Mock.mock(/\/api\/billing\/records\/\d+$/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/billing\/records\/(\d+)/)?.[1] || '0')
  const idx = recordList.findIndex((r: BillingRecord) => r.id === id)
  if (idx > -1) recordList.splice(idx, 1)
  return mockSuccess(null, '删除成功')
})

// ==================== 催缴 ====================

Mock.mock(/\/api\/billing\/records\/\d+\/remind/, 'post', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/billing\/records\/(\d+)\/remind/)?.[1] || '0')
  const record = recordList.find((r: BillingRecord) => r.id === id)
  if (record) {
    return mockSuccess(record, `催缴通知已发送至「${record.ownerName}」`)
  }
  return mockSuccess(null, '催缴通知已发送')
})

export { recordList }
