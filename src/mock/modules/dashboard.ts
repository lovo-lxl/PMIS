/**
 * 仪表盘 Mock 模块
 */
import Mock from 'mockjs'
import { mockSuccess } from '../helpers'

// 统计卡片数据
Mock.mock('/api/dashboard/stats', 'get', () => {
  return mockSuccess({
    pendingApproval: Mock.Random.integer(3, 12),
    pendingInspection: Mock.Random.integer(5, 25),
    pendingRectification: Mock.Random.integer(2, 15),
    pendingOrders: Mock.Random.integer(1, 8),
    monthlyReportCount: Mock.Random.integer(1, 5),
    expiringEquipment: Mock.Random.integer(2, 10),
    todayBilling: Mock.Random.float(1000, 50000, 2, 2),
    monthBilling: Mock.Random.float(50000, 500000, 2, 2),
    billingTrend: Mock.Random.float(-5, 15, 2, 2),
    inspectionCompleteRate: Mock.Random.float(60, 98, 2, 2),
    repairTotal: Mock.Random.integer(20, 80),
    repairProcessing: Mock.Random.integer(3, 15),
    repairCompleted: Mock.Random.integer(15, 60),
  })
})

// 月度工作报告列表
Mock.mock('/api/dashboard/monthly-reports', 'get', () => {
  const list = Mock.mock({
    'list|3-6': [
      {
        'id|+1': 1,
        title: '@ctitle(10, 20)',
        department: Mock.Random.pick(['工程部', '秩序部', '客服部', '环境部']),
        'month|1-12': 1,
        year: 2026,
        status: Mock.Random.pick(['已提交', '审核中', '已通过']),
        createTime: '@datetime',
        summary: '@csentence(20, 40)',
      },
    ],
  }).list
  return mockSuccess(list)
})

// 年检临期设备提醒
Mock.mock('/api/dashboard/expiring-equipment', 'get', () => {
  const list = Mock.mock({
    'list|2-8': [
      {
        'id|+1': 1,
        name: Mock.Random.pick([
          '电梯A-1',
          '消防泵B-2',
          '变压器C-3',
          '空调主机D-4',
          '发电机E-5',
          '排烟风机F-6',
        ]),
        category: Mock.Random.pick(['电梯', '消防', '变配电', '空调', '发电机', '排水']),
        location: '@county(true)',
        'remainDays|1-30': 1,
        expireDate: '@date',
        status: '临期',
      },
    ],
  }).list
  return mockSuccess(list)
})

// 收费趋势数据（ECharts）
Mock.mock('/api/dashboard/billing-trend', 'get', () => {
  const months = [
    '1月',
    '2月',
    '3月',
    '4月',
    '5月',
    '6月',
    '7月',
    '8月',
    '9月',
    '10月',
    '11月',
    '12月',
  ]
  const current = months.map(() => Mock.Random.float(30000, 150000, 2, 2))
  const lastYear = months.map(() => Mock.Random.float(25000, 130000, 2, 2))
  return mockSuccess({ months, current, lastYear })
})

// 巡检完成率数据
Mock.mock('/api/dashboard/inspection-rate', 'get', () => {
  return mockSuccess({
    completed: Mock.Random.integer(60, 95),
    pending: Mock.Random.integer(5, 40),
    overdue: Mock.Random.integer(0, 10),
    byCategory: [
      { name: '消防设施', rate: Mock.Random.float(70, 100, 1, 1) },
      { name: '电梯设备', rate: Mock.Random.float(70, 100, 1, 1) },
      { name: '给排水', rate: Mock.Random.float(70, 100, 1, 1) },
      { name: '供配电', rate: Mock.Random.float(70, 100, 1, 1) },
      { name: '暖通空调', rate: Mock.Random.float(70, 100, 1, 1) },
    ],
  })
})

// 报修统计数据
Mock.mock('/api/dashboard/repair-stats', 'get', () => {
  return mockSuccess({
    total: Mock.Random.integer(30, 100),
    processing: Mock.Random.integer(5, 20),
    completed: Mock.Random.integer(20, 75),
    pending: Mock.Random.integer(1, 10),
    byCategory: [
      { name: '水电维修', value: Mock.Random.integer(10, 30) },
      { name: '门窗维修', value: Mock.Random.integer(5, 20) },
      { name: '空调维修', value: Mock.Random.integer(3, 15) },
      { name: '管道疏通', value: Mock.Random.integer(2, 10) },
      { name: '其他', value: Mock.Random.integer(5, 15) },
    ],
  })
})
