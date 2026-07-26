import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

const files = Mock.mock({
  'list|10': [
    {
      'id|+1': 1,
      fileName: () =>
        Mock.Random.pick([
          '消防安全制度.pdf',
          '物业管理制度汇编.docx',
          '岗位职责说明.pdf',
          '应急预案手册.pdf',
          '设备操作规范.docx',
        ]),
      category: () => Mock.Random.pick(['安全', '制度', '技术', '管理']),
      publishTime: () => Mock.Random.date('yyyy-MM-dd'),
      downloadUrl: '#',
    },
  ],
}).list

const notices = Mock.mock({
  'list|8': [
    {
      'id|+1': 1,
      title: () => Mock.Random.ctitle(10, 20),
      trainDate: () => Mock.Random.date('yyyy-MM-dd'),
      status: () => Mock.Random.pick(['未开始', '进行中', '已完成']),
      lecturer: () => Mock.Random.cname(),
    },
  ],
}).list

const records = Mock.mock({
  'list|15': [
    {
      'id|+1': 1,
      topic: () => Mock.Random.ctitle(10, 20),
      lecturer: () => Mock.Random.cname(),
      participants: () => Mock.Random.integer(5, 30),
      trainDate: () => Mock.Random.date('yyyy-MM-dd'),
      remark: () => Mock.Random.csentence(5, 15),
    },
  ],
}).list

Mock.mock('/api/training/files', 'get', () => mockSuccess(files))

Mock.mock('/api/training/notices', 'get', () => mockSuccess(notices))

Mock.mock(/\/api\/training\/records(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  return mockPageResult(records, page, pageSize)
})

Mock.mock('/api/training/records', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const item = { id: records.length + 1, ...body }
  records.unshift(item)
  return mockSuccess(item, '新增成功')
})
