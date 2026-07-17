/**
 * 工作任务 Mock 模块
 * 工作计划 / 任务分派 / 工作检查
 */
import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

// ==================== 工作计划 ====================

const planList = Mock.mock({
  'list|12': [
    {
      'id|+1': 1,
      title: '@ctitle(8, 20)',
      department: () => Mock.Random.pick(['工程部', '秩序部', '客服部', '环境部']),
      'type|0-2': 0,
      'status|0-2': 0,
      startDate: '@date',
      endDate: '@date',
      creator: '@cname',
      createTime: '@datetime',
      content: '@cparagraph(1, 3)',
      'version|1-3': 1,
    },
  ],
}).list

Mock.mock(/\/api\/plans(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const department = url.searchParams.get('department') || ''
  const status = url.searchParams.get('status') || ''
  const type = url.searchParams.get('type') || ''
  let filtered = planList
  if (department)
    filtered = filtered.filter((p: { department: string }) => p.department === department)
  if (status !== '')
    filtered = filtered.filter((p: { status: number }) => p.status === parseInt(status))
  if (type !== '') filtered = filtered.filter((p: { type: number }) => p.type === parseInt(type))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/plans', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newPlan = {
    id: planList.length + 1,
    ...body,
    status: 0,
    version: 1,
    creator: '当前用户',
    createTime: new Date().toISOString(),
  }
  planList.unshift(newPlan)
  return mockSuccess(newPlan, '创建成功')
})

Mock.mock(/\/api\/plans\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/plans\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = planList.findIndex((p: { id: number }) => p.id === id)
  if (idx > -1) Object.assign(planList[idx], body)
  return mockSuccess(planList[idx], '更新成功')
})

Mock.mock(/\/api\/plans\/\d+\/dispatch/, 'put', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/plans\/(\d+)\/dispatch/)?.[1] || '0')
  const plan = planList.find((p: { id: number }) => p.id === id) as
    | { status: number; version: number }
    | undefined
  if (plan) {
    plan.status = 1
    plan.version += 1
    return mockSuccess(plan, '已下发')
  }
  return mockSuccess(null, '操作成功')
})

Mock.mock(/\/api\/plans\/\d+\/versions/, 'get', () => {
  const versions = Mock.mock({
    'list|2-4': [
      {
        'id|+1': 1,
        'version|+1': 1,
        changeDesc: '@csentence(10, 20)',
        operator: '@cname',
        createTime: '@datetime',
      },
    ],
  }).list
  return mockSuccess(versions)
})

// ==================== 任务分派 ====================

const taskList = Mock.mock({
  'list|20': [
    {
      'id|+1': 1,
      title: '@ctitle(5, 15)',
      planId: () => Mock.Random.integer(1, 12),
      planTitle: '@ctitle(8, 20)',
      department: () => Mock.Random.pick(['工程部', '秩序部', '客服部', '环境部']),
      assignee: '@cname',
      'status|0-3': 0,
      'priority|0-2': 0,
      deadline: '@date',
      isOverdue: false,
      address: '@county(true)',
      description: '@cparagraph(1, 2)',
      createTime: '@datetime',
      feedback: '',
      feedbackTime: '',
      feedbackImages: [],
    },
  ],
}).list

Mock.mock(/\/api\/tasks(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const status = url.searchParams.get('status') || ''
  let filtered = taskList
  if (status !== '')
    filtered = filtered.filter((t: { status: number }) => t.status === parseInt(status))
  // 逾期标记
  filtered = filtered.map((t: { deadline: string; status: number; isOverdue: boolean }) => ({
    ...t,
    isOverdue: t.status < 3 && new Date(t.deadline) < new Date(),
  }))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/tasks', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const newTask = {
    id: taskList.length + 1,
    ...body,
    status: 0,
    createTime: new Date().toISOString(),
    feedback: '',
    feedbackTime: '',
    feedbackImages: [],
  }
  taskList.unshift(newTask)
  return mockSuccess(newTask, '派发成功')
})

Mock.mock(/\/api\/tasks\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/tasks\/(\d+)/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const idx = taskList.findIndex((t: { id: number }) => t.id === id)
  if (idx > -1) Object.assign(taskList[idx], body)
  return mockSuccess(taskList[idx], '更新成功')
})

Mock.mock(/\/api\/tasks\/\d+\/accept/, 'put', (options: { url: string }) => {
  const id = parseInt(options.url.match(/\/api\/tasks\/(\d+)\/accept/)?.[1] || '0')
  const task = taskList.find((t: { id: number }) => t.id === id) as { status: number } | undefined
  if (task) {
    task.status = 1
    return mockSuccess(task, '已接单')
  }
  return mockSuccess(null, '操作成功')
})

Mock.mock(/\/api\/tasks\/\d+\/feedback/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/tasks\/(\d+)\/feedback/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const task = taskList.find((t: { id: number }) => t.id === id) as
    | Record<string, unknown>
    | undefined
  if (task) {
    task.status = 2
    task.feedback = body.feedback || ''
    task.feedbackTime = new Date().toISOString()
    task.feedbackImages = body.images || []
    return mockSuccess(task, '反馈成功')
  }
  return mockSuccess(null, '操作成功')
})

// ==================== 工作检查 ====================

const checkList = Mock.mock({
  'list|15': [
    {
      'id|+1': 1,
      taskId: () => Mock.Random.integer(1, 20),
      title: '@ctitle(5, 15)',
      department: () => Mock.Random.pick(['工程部', '秩序部', '客服部', '环境部']),
      assignee: '@cname',
      feedback: '@cparagraph(1, 2)',
      feedbackTime: '@datetime',
      'inspectStatus|0-2': 0,
      inspectComment: '',
      inspectTime: '',
      returnComment: '',
      returnTime: '',
    },
  ],
}).list

Mock.mock(/\/api\/checks(?:\?.*)?$/, 'get', (options: { url: string }) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const department = url.searchParams.get('department') || ''
  const inspectStatus = url.searchParams.get('inspectStatus') || ''
  let filtered = checkList
  if (department)
    filtered = filtered.filter((c: { department: string }) => c.department === department)
  if (inspectStatus !== '')
    filtered = filtered.filter(
      (c: { inspectStatus: number }) => c.inspectStatus === parseInt(inspectStatus),
    )
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock(/\/api\/checks\/\d+\/inspect/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/checks\/(\d+)\/inspect/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const check = checkList.find((c: { id: number }) => c.id === id)
  if (check) {
    check.inspectStatus = body.passed ? 1 : 2
    check.inspectComment = body.comment || ''
    check.inspectTime = new Date().toISOString()
    return mockSuccess(check, body.passed ? '已标记为合格' : '已标记为不合格')
  }
  return mockSuccess(null, '操作成功')
})

Mock.mock(/\/api\/checks\/\d+\/return/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.match(/\/api\/checks\/(\d+)\/return/)?.[1] || '0')
  const body = JSON.parse(options.body)
  const check = checkList.find((c: { id: number }) => c.id === id)
  if (check) {
    check.inspectStatus = 3
    check.returnComment = body.comment || ''
    check.returnTime = new Date().toISOString()
    return mockSuccess(check, '已退回整改')
  }
  return mockSuccess(null, '操作成功')
})

export { planList, taskList, checkList }
