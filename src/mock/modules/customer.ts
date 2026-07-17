/**
 * 客服管理 Mock 模块
 * 业主信息 / 一户一档 / 车辆信息 / 商户管理
 */
import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

// ==================== 业主信息 ====================

const ownerList = Mock.mock({
  'list|20': [
    {
      'id|+1': 1,
      name: '@cname',
      'gender|0-1': 0,
      phone: /1[3-9]\d{9}/,
      roomNo: () =>
        Mock.Random.pick([
          'A1-101',
          'A1-102',
          'A1-201',
          'A1-202',
          'B2-301',
          'B2-302',
          'B2-401',
          'B2-402',
          'C3-501',
          'C3-502',
          'C3-601',
          'C3-602',
        ]),
      'area|60-200': 1,
      moveInDate: '@date("yyyy-MM-dd")',
      'ownerType|0-2': 0,
      'status|0-1': 0,
      idCard: () => Mock.Random.id(),
      workUnit: '@county(true)@ctitle(4, 8)有限公司',
      createTime: '@datetime',
    },
  ],
}).list

Mock.mock(/\/api\/customer\/owners(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const room = url.searchParams.get('room') || ''
  const ownerType = url.searchParams.get('ownerType') || ''
  let filtered = ownerList
  if (keyword) {
    filtered = filtered.filter(
      (o: { name: string; phone: string }) => o.name.includes(keyword) || o.phone.includes(keyword),
    )
  }
  if (room) filtered = filtered.filter((o: { roomNo: string }) => o.roomNo.includes(room))
  if (ownerType !== '')
    filtered = filtered.filter((o: { ownerType: number }) => o.ownerType === parseInt(ownerType))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/customer/owners', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newItem = {
    id: ownerList.length + 1,
    ...body,
    status: 0,
    createTime: new Date().toISOString(),
  }
  ownerList.unshift(newItem)
  return mockSuccess(newItem, '新增成功')
})

Mock.mock(/\/api\/customer\/owners\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/customer\/owners\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = ownerList.findIndex((o: { id: number }) => o.id === id)
  if (idx > -1) Object.assign(ownerList[idx], body)
  return mockSuccess(ownerList[idx], '更新成功')
})

Mock.mock(/\/api\/customer\/owners\/\d+/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/customer\/owners\/(\d+)/)?.[1] || '0')
  const idx = ownerList.findIndex((o: { id: number }) => o.id === id)
  if (idx > -1) ownerList.splice(idx, 1)
  return mockSuccess(null, '删除成功')
})

Mock.mock(/\/api\/customer\/owners\/\d+$/, 'get', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/customer\/owners\/(\d+)/)?.[1] || '0')
  const item = ownerList.find((o: { id: number }) => o.id === id)
  return mockSuccess(item)
})

// ==================== 一户一档 ====================

const householdList = Mock.mock({
  'list|20': [
    {
      'id|+1': 1,
      roomNo: () =>
        Mock.Random.pick([
          'A1-101',
          'A1-102',
          'A1-201',
          'A1-202',
          'B2-301',
          'B2-302',
          'B2-401',
          'B2-402',
          'C3-501',
          'C3-502',
          'C3-601',
          'C3-602',
        ]),
      building: () => Mock.Random.pick(['A1栋', 'A2栋', 'B1栋', 'B2栋', 'C1栋', 'C3栋']),
      unit: () => String(Mock.Random.integer(1, 4)) + '单元',
      'floor|1-18': 1,
      layout: () => Mock.Random.pick(['1室1厅', '2室1厅', '2室2厅', '3室1厅', '3室2厅', '4室2厅']),
      'area|50-200': 1,
      ownerName: '@cname',
      ownerPhone: /1[3-9]\d{9}/,
      'status|0-2': 0,
      memberCount: () => Mock.Random.integer(1, 6),
      moveInDate: '@date("yyyy-MM-dd")',
      createTime: '@datetime',
      members: () =>
        Mock.mock({
          'list|1-4': [
            {
              name: '@cname',
              relation: () => Mock.Random.pick(['本人', '配偶', '子女', '父母']),
              phone: /1[3-9]\d{9}/,
              idCard: () => Mock.Random.id(),
            },
          ],
        }).list,
      payments: () =>
        Mock.mock({
          'list|2-5': [
            {
              period: () => `2025-${String(Mock.Random.integer(1, 12)).padStart(2, '0')}`,
              amount: () => Mock.Random.float(200, 800, 2, 2),
              'status|0-1': 0,
              payDate: '@date("yyyy-MM-dd")',
            },
          ],
        }).list,
    },
  ],
}).list

Mock.mock(/\/api\/customer\/households(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const building = url.searchParams.get('building') || ''
  const status = url.searchParams.get('status') || ''
  let filtered = householdList
  if (keyword) filtered = filtered.filter((h: { roomNo: string }) => h.roomNo.includes(keyword))
  if (building) filtered = filtered.filter((h: { building: string }) => h.building === building)
  if (status !== '')
    filtered = filtered.filter((h: { status: number }) => h.status === parseInt(status))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/customer/households', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newItem = {
    id: householdList.length + 1,
    ...body,
    members: [],
    payments: [],
    createTime: new Date().toISOString(),
  }
  householdList.unshift(newItem)
  return mockSuccess(newItem, '新增成功')
})

Mock.mock(/\/api\/customer\/households\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/customer\/households\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = householdList.findIndex((h: { id: number }) => h.id === id)
  if (idx > -1) Object.assign(householdList[idx], body)
  return mockSuccess(householdList[idx], '更新成功')
})

Mock.mock(/\/api\/customer\/households\/\d+/, 'get', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/customer\/households\/(\d+)/)?.[1] || '0')
  const item = householdList.find((h: { id: number }) => h.id === id)
  return mockSuccess(item)
})

// ==================== 车辆信息 ====================

const vehicleList = Mock.mock({
  'list|18': [
    {
      'id|+1': 1,
      plateNo: () =>
        Mock.Random.pick([
          '京A·88888',
          '京B·12345',
          '沪A·66666',
          '粤B·88888',
          '苏A·12345',
          '浙C·56789',
          '川A·33333',
          '鄂A·99999',
        ]),
      ownerName: '@cname',
      roomNo: () =>
        Mock.Random.pick([
          'A1-101',
          'A1-102',
          'A1-201',
          'A1-202',
          'B2-301',
          'B2-302',
          'B2-401',
          'B2-402',
        ]),
      brand: () =>
        Mock.Random.pick(['大众', '丰田', '本田', '宝马', '奔驰', '奥迪', '比亚迪', '特斯拉']),
      color: () => Mock.Random.pick(['白色', '黑色', '银色', '红色', '蓝色', '灰色']),
      'vehicleType|0-4': 0,
      parkNo: () => String(Mock.Random.integer(1, 200)) + '号车位',
      'rentStatus|0-2': 0,
      expireDate: '@date("yyyy-MM-dd")',
      createTime: '@datetime',
    },
  ],
}).list

Mock.mock(/\/api\/customer\/vehicles(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const type = url.searchParams.get('type') || ''
  let filtered = vehicleList
  if (keyword) {
    filtered = filtered.filter(
      (v: { plateNo: string; ownerName: string }) =>
        v.plateNo.includes(keyword) || v.ownerName.includes(keyword),
    )
  }
  if (type !== '')
    filtered = filtered.filter((v: { vehicleType: number }) => v.vehicleType === parseInt(type))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/customer/vehicles', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newItem = {
    id: vehicleList.length + 1,
    ...body,
    createTime: new Date().toISOString(),
  }
  vehicleList.unshift(newItem)
  return mockSuccess(newItem, '新增成功')
})

Mock.mock(/\/api\/customer\/vehicles\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/customer\/vehicles\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = vehicleList.findIndex((v: { id: number }) => v.id === id)
  if (idx > -1) Object.assign(vehicleList[idx], body)
  return mockSuccess(vehicleList[idx], '更新成功')
})

Mock.mock(/\/api\/customer\/vehicles\/\d+/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/customer\/vehicles\/(\d+)/)?.[1] || '0')
  const idx = vehicleList.findIndex((v: { id: number }) => v.id === id)
  if (idx > -1) vehicleList.splice(idx, 1)
  return mockSuccess(null, '删除成功')
})

// ==================== 商户管理 ====================

const commercialList = Mock.mock({
  'list|18': [
    {
      'id|+1': 1,
      shopNo: () => `SP-${String(Mock.Random.integer(1, 99)).padStart(3, '0')}`,
      shopName: () =>
        Mock.Random.pick([
          '龙湖便利店',
          '悦来茶楼',
          '美宜佳超市',
          '老上海馄饨铺',
          '书香门第书店',
          '菲菲美发沙龙',
          '阳光健身房',
          '贝贝乐早教中心',
          '速剪理发店',
          '优客咖啡',
          '老百姓大药房',
          '鲜果时光',
        ]),
      merchantName: '@cname',
      contact: '@cname',
      phone: /1[3-9]\d{9}/,
      category: () => Mock.Random.pick(['餐饮', '零售', '服务', '教育', '其他']),
      'area|30-300': 1,
      'rent|2000-50000': 1,
      'status|0-2': 0,
      contractEnd: () => Mock.Random.date('2026-06-01', '2028-12-31').toISOString().slice(0, 10),
      createTime: '@datetime',
    },
  ],
}).list

Mock.mock(/\/api\/customer\/commercials(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const category = url.searchParams.get('category') || ''
  const status = url.searchParams.get('status') || ''
  let filtered = commercialList
  if (keyword) {
    filtered = filtered.filter(
      (c: { shopName: string; merchantName: string }) =>
        c.shopName.includes(keyword) || c.merchantName.includes(keyword),
    )
  }
  if (category) filtered = filtered.filter((c: { category: string }) => c.category === category)
  if (status !== '')
    filtered = filtered.filter((c: { status: number }) => c.status === parseInt(status))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/customer/commercials', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newItem = {
    id: commercialList.length + 1,
    ...body,
    createTime: new Date().toISOString(),
  }
  commercialList.unshift(newItem)
  return mockSuccess(newItem, '新增成功')
})

Mock.mock(/\/api\/customer\/commercials\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/customer\/commercials\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = commercialList.findIndex((c: { id: number }) => c.id === id)
  if (idx > -1) Object.assign(commercialList[idx], body)
  return mockSuccess(commercialList[idx], '更新成功')
})

Mock.mock(/\/api\/customer\/commercials\/\d+/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/customer\/commercials\/(\d+)/)?.[1] || '0')
  const idx = commercialList.findIndex((c: { id: number }) => c.id === id)
  if (idx > -1) commercialList.splice(idx, 1)
  return mockSuccess(null, '删除成功')
})

Mock.mock(/\/api\/customer\/commercials\/\d+$/, 'get', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/customer\/commercials\/(\d+)/)?.[1] || '0')
  const item = commercialList.find((c: { id: number }) => c.id === id)
  return mockSuccess(item)
})
