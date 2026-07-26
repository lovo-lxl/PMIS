import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

const meetingList = Mock.mock({
  'list|20': [
    {
      'id|+1': 1,
      title: () => Mock.Random.ctitle(10, 25),
      meetingDate: () => Mock.Random.date('yyyy-MM-dd'),
      location: () => Mock.Random.pick(['会议室A', '会议室B', '多功能厅', '接待室']),
      host: () => Mock.Random.cname(),
      attendees: () =>
        `${Mock.Random.cname()}、${Mock.Random.cname()}、${Mock.Random.cname()}等${Mock.Random.integer(5, 15)}人`,
      agenda: () => Mock.Random.csentence(20, 50),
      summary: () => Mock.Random.csentence(30, 80),
      'status|0-1': 0,
      createTime: () => Mock.Random.datetime(),
    },
  ],
}).list

Mock.mock(/\/api\/meetings(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const startDate = url.searchParams.get('startDate') || ''
  const endDate = url.searchParams.get('endDate') || ''
  const status = url.searchParams.get('status') || ''
  let filtered = [...meetingList]
  if (startDate)
    filtered = filtered.filter((i: Record<string, unknown>) => String(i.meetingDate) >= startDate)
  if (endDate)
    filtered = filtered.filter((i: Record<string, unknown>) => String(i.meetingDate) <= endDate)
  if (status !== '')
    filtered = filtered.filter((i: Record<string, unknown>) => i.status === Number(status))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/meetings', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const item = { id: meetingList.length + 1, ...body, createTime: Mock.Random.datetime() }
  meetingList.unshift(item)
  return mockSuccess(item, '新增成功')
})

Mock.mock('/api/meeting/summary', 'put', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const item = meetingList.find((i: Record<string, unknown>) => i.id === body.id)
  if (item) item.summary = body.summary
  return mockSuccess(null, '保存成功')
})
