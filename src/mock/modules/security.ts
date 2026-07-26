import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

/** 巡逻记录 */
const patrolList = Mock.mock({
  'list|40': [
    {
      'id|+1': 1,
      patrolNo: () =>
        `XR${Mock.Random.date('yyyyMMdd')}${String(Mock.Random.integer(1, 99)).padStart(3, '0')}`,
      area: () => Mock.Random.pick(['A栋', 'B栋', 'C栋', '设备层', '地下室', '园区']),
      patrolPerson: () => Mock.Random.pick(['张三', '李四', '王五', '赵六', '钱七']),
      patrolDate: () => Mock.Random.date('yyyy-MM-dd'),
      'status|0-2': 0,
      content: () => Mock.Random.csentence(10, 30),
      remark: () => Mock.Random.csentence(5, 15),
      createTime: () => Mock.Random.datetime(),
    },
  ],
}).list

Mock.mock(/\/api\/security\/patrols(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const area = url.searchParams.get('area') || ''
  const status = url.searchParams.get('status') || ''
  let filtered = [...patrolList]
  if (area) filtered = filtered.filter((i: Record<string, unknown>) => i.area === area)
  if (status !== '')
    filtered = filtered.filter((i: Record<string, unknown>) => i.status === Number(status))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/security/patrols', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const item = {
    id: patrolList.length + 1,
    patrolNo: `XR${Mock.Random.date('yyyyMMdd')}${String(Mock.Random.integer(1, 99)).padStart(3, '0')}`,
    ...body,
    status: 0,
    createTime: Mock.Random.datetime(),
  }
  patrolList.unshift(item)
  return mockSuccess(item, '新增成功')
})

Mock.mock('/api/security/patrol-report', 'post', () => {
  return mockSuccess(null, '问题上报成功')
})

/** 消控设备档案 */
const equipmentList = Mock.mock({
  'list|25': [
    {
      'id|+1': 1,
      name: () =>
        Mock.Random.pick([
          '消火栓A-1',
          '灭火器B-2',
          '烟感C-3',
          '喷淋D-4',
          '消防泵E-5',
          '排烟机F-6',
        ]),
      category: () => Mock.Random.pick(['消火栓', '灭火器', '烟感', '喷淋', '消防泵', '排烟']),
      location: () => Mock.Random.pick(['A栋1F', 'A栋2F', 'B栋1F', 'B栋2F', 'C栋1F', '地下室']),
      'status|0-1': 0,
      maintenanceDate: () => Mock.Random.date('yyyy-MM-dd'),
      expireDate: () => Mock.Random.date('yyyy-MM-dd'),
      remark: () => Mock.Random.csentence(5, 15),
    },
  ],
}).list

Mock.mock(/\/api\/security\/equipment(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const category = url.searchParams.get('category') || ''
  const status = url.searchParams.get('status') || ''
  let filtered = [...equipmentList]
  if (category) filtered = filtered.filter((i: Record<string, unknown>) => i.category === category)
  if (status !== '')
    filtered = filtered.filter((i: Record<string, unknown>) => i.status === Number(status))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/security/equipment', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const item = { id: equipmentList.length + 1, ...body }
  equipmentList.unshift(item)
  return mockSuccess(item, '新增成功')
})

Mock.mock('/api/security/equipment', 'put', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const idx = equipmentList.findIndex((i: Record<string, unknown>) => i.id === body.id)
  if (idx !== -1) equipmentList[idx] = { ...equipmentList[idx], ...body }
  return mockSuccess(null, '更新成功')
})

/** 秩序日报 */
const dailyList = Mock.mock({
  'list|30': [
    {
      'id|+1': 1,
      reportDate: () => Mock.Random.date('yyyy-MM-dd'),
      team: () => Mock.Random.pick(['早班', '中班', '晚班']),
      patrolCount: () => Mock.Random.integer(3, 10),
      rectificationCount: () => Mock.Random.integer(0, 5),
      handover: () => Mock.Random.csentence(10, 30),
      dutyPerson: () => Mock.Random.pick(['张三', '李四', '王五']),
      remark: () => Mock.Random.csentence(5, 15),
    },
  ],
}).list

Mock.mock(/\/api\/security\/dailies(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const startDate = url.searchParams.get('startDate') || ''
  const endDate = url.searchParams.get('endDate') || ''
  let filtered = [...dailyList]
  if (startDate)
    filtered = filtered.filter((i: Record<string, unknown>) => String(i.reportDate) >= startDate)
  if (endDate)
    filtered = filtered.filter((i: Record<string, unknown>) => String(i.reportDate) <= endDate)
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/security/dailies', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const item = { id: dailyList.length + 1, ...body }
  dailyList.unshift(item)
  return mockSuccess(item, '新增成功')
})
